# Akıllı Yanlış Defterim

Sınava (YKS, LGS, KPSS) hazırlanan öğrenciler için akıllı yanlış defteri web uygulaması. Öğrenci çözemediği sorunun fotoğrafını yükler. Yapay zekâ dersi ve konuyu tespit eder, soruyu deftere o konunun altına yerleştirir ve adım adım çözüm verir. Uygulama yanlışları analiz eder, tekrar zamanı gelen soruları hatırlatır ve öğrenciye neye çalışması gerektiğini söyler.

Kişisel / CV projesi. Önce web (desktop + mobil uyumlu), en sonda PWA desteği eklenecek.

## Teknoloji

- **Next.js** (App Router) + **TypeScript** (strict)
- **Tailwind CSS**
- **Supabase**: Auth, Postgres, Storage (soru görselleri)
- **Zustand**: Sadece gerçekten global olan client state için (tema vb.). Sunucu verisi için gereksiz store açma.
- **Framer Motion**: Sade geçişler için, abartı animasyon yok.
- **AI**: Görsel analizi yapabilen (vision) bir LLM API'si. Google Gemini ücretsiz katmanı (`@google/genai`) ile başlandı, model `GEMINI_MODEL` ile değiştirilebilir. AI çağrıları tek bir modülde (`lib/ai/`) toplanmalı ki sağlayıcı kolayca değiştirilebilsin.

## MVP kapsamı

1. **Kayıt / giriş**: Kayıtta kullanıcı hazırlandığı sınavı seçer (ilk etapta içerik sadece YKS).
2. **Soru ekle**: Fotoğraf yükle → AI ders + konu tespiti → kullanıcı kontrol eder ve gerekirse düzeltir → hata türünü seçer → isteğe bağlı not yazar → kaydeder.
   - Telefon fotoğrafları HEIC/PNG olabilir. Görsel yüklenmeden önce client tarafında JPEG'e çevrilir ve sıkıştırılır (bucket sadece JPEG, en fazla 5 MB kabul eder).
3. **AI çözüm**: Adım adım çözüm, doğru şık ve "muhtemel hatan" açıklaması. Her zaman "AI çözümü hatalı olabilir" uyarısı ve "Çözüm yanlış" butonu gösterilir.
4. **Defterim**: Ders → konu → sorular. Durum filtresi (Tümü / Öğreniliyor / Öğrendim), konu arama.
5. **Soru detay**: Görsel, not, çözüm, sonraki tekrar tarihi, "Öğrendim" butonu.
6. **Tekrar**: Bugün tekrar edilecek sorular (aralıklı tekrar).
7. **Ana sayfa / analiz**: Toplam soru, bugünkü tekrar sayısı, öğrenilen soru sayısı, en zayıf konular, hata türü dağılımı, kısa tavsiye.
8. **Soru silme**: Yanlış kaydedilen soru, onay alınarak fotoğrafıyla birlikte silinir. Defterim bittikten sonra eklenir.

Sonraya kalanlar: detaylı AI tavsiyeleri, grafikli analiz sayfası, benzer soru üretme, LGS/KPSS içeriği, 3D ders ikonları, PWA.

**Yayına almadan önce yapılacaklar:**
- [ ] E-posta doğrulamayı aç: Supabase panelinde "Confirm email" geliştirme sırasında kapalı. Yayından önce açılır, `app/auth/confirm/route.ts` eklenir ve e-posta şablonu bu route'a yönlendirilir.
- [ ] Gemini gizlilik kararı: Ücretsiz katmanda Google, gönderilen içeriği ürünlerini geliştirmek için kullanabilir. Gerçek öğrencilere açmadan önce ya ücretli katmana geçilir ya da bu, kayıt ve soru ekleme ekranlarında açıkça belirtilir.

## Veri modeli

`exams`, `subjects` ve `topics` sabit veridir ve migration ile yüklenir (`seed.sql` kullanılmaz). AI konuyu **serbest metin olarak üretmez**, sadece bu listeden seçer.

```
exams      id, name                                -- id: 'yks' | 'lgs' | 'kpss'
subjects   id, exam_id, name, section, sort_order  -- section: 'TYT' | 'AYT' | null
topics     id, subject_id, name, sort_order
profiles   id (= auth.users.id), exam_id, display_name, created_at
questions  id, user_id, topic_id, image_path, note,
           mistake_type,      -- 'konu_eksikligi' | 'islem_hatasi' | 'dikkatsizlik' | 'sure_yetmedi'
           ai_solution jsonb, -- { steps: [{title, body}], answer, likely_mistake }
           ai_confidence,
           status,            -- 'learning' | 'learned'
           review_count,      -- art arda doğru sayısı (0-5), yanlışta 0
           next_review_at,    -- date (Türkiye günü), learned ise null
           solution_reported_at, -- "Çözüm yanlış" bildirimi, yoksa null
           created_at
```

- Sabit tabloların id'leri okunabilir metindir (ör. `tyt-matematik`, `tyt-matematik-problemler`). Her ortamda aynıdır, sonradan değiştirilmez.
- `sort_order` müfredat sırasını tutar.
- `next_review_at` için ilk değeri veritabanı değil `lib/review.ts` verir.
- Her tabloda **RLS açık**. Kullanıcı sadece kendi `profiles` ve `questions` satırlarını görür. Sabit tablolar herkese salt okunur.
- Görseller Storage'da `questions/{user_id}/{question_id}.jpg` yolunda tutulur, private bucket ve signed URL kullanılır.

## AI akışı

1. Görsel → API route (server-side, API anahtarı asla client'a gitmez).
2. Prompt'a kullanıcının sınavına ait ders/konu listesi verilir.
3. Model **structured JSON** döner: `{ is_question, topic_id, confidence, solution: { steps, answer, likely_mistake } }`. `subject_id` modelden istenmez, `topic_id`'den bulunur.
4. Çıktı Zod ile doğrulanır. Geçersizse kullanıcı ders/konuyu elle seçer.

## Aralıklı tekrar

Tekrar aralıkları: 1 → 3 → 7 → 14 → 30 gün. Tekrarda doğru çözerse bir sonraki aralığa geçer, yanlış çözerse başa döner. 30 günlük tekrarı da doğru çözen ya da "Öğrendim" diyen soru `learned` olur. Bu mantık tek bir saf fonksiyonda (`lib/review.ts`) durur ve test edilir.

## Tasarım

Referans tasarım: https://claude.ai/artifact/4RJXKh9tHXA1kC5ZLrjwhR (Ana Sayfa, Soru Ekle, Defterim, Soru Detay). Arayüz buna sadık kalmalı.

- **His:** Sade, minimal, kart tabanlı. Üstüne hafif defter dokunuşları: çizgili kağıt arka planı, kenar boşluğu çizgisi, deftere yapıştırılmış gibi hafif eğik soru görseli, az sayıda el yazısı not.
- **Tema:** Koyu (varsayılan) ve açık; kullanıcı seçer. Renkler CSS değişkenleri olarak tanımlanır, Tailwind bunlara bağlanır.

| Token | Koyu | Açık | Kullanım |
|---|---|---|---|
| `--bg` | `#0A1324` | `#E8EDF6` | Sayfa arka planı |
| `--sf` | `#101C33` | `#FFFFFF` | Kart / yüzey |
| `--sf2` | `#16264A` | `#F2F5FB` | İkincil yüzey, chip |
| `--ln` | `#24375E` | `#D3DCEA` | Kenarlık |
| `--tx` | `#E7EDF8` | `#0E1A33` | Metin |
| `--mu` | `#97A8C8` | `#4C5B76` | İkincil metin |
| `--ac` | `#5B95FF` | `#1D4ED8` | Ana vurgu (mavi) |
| `--ac2` | `#F0A35E` | `#B45309` | İkincil vurgu (turuncu): uyarı, el yazısı not |
| `--rule` | `rgba(120,155,220,.08)` | `rgba(29,78,216,.07)` | Defter çizgileri |
| `--mg` | `rgba(240,163,94,.35)` | `rgba(180,83,9,.28)` | Defter kenar çizgisi |

- **Fontlar** (`next/font/google`): Başlıklar için **Space Grotesk**, gövde metni için **Inter**, el yazısı notlar için **Caveat** (sadece süs; önemli bilgi asla Caveat ile yazılmaz).
- **Köşe yuvarlaklığı:** Kart 16px, buton/input 10–12px, chip tam yuvarlak.
- **Erişilebilirlik:** Tıklanabilir alanlar en az 44px. Gerçek `<button>`, `<a>`, `<label>` kullanılır. Metin kontrastı en az 4.5:1.
- Emoji ikon kullanılmaz; ikonlar için `lucide-react`.

## Klasör yapısı (öneri)

```
app/
  (auth)/giris, (auth)/kayit
  (app)/layout.tsx          -- sidebar + tema
  (app)/page.tsx            -- ana sayfa
  (app)/soru-ekle/
  (app)/defterim/
  (app)/soru/[id]/
  (app)/tekrar/
  api/analyze/route.ts      -- AI çağrısı
components/ui/              -- buton, kart, chip vb.
components/<özellik>/
lib/supabase/  lib/ai/  lib/review.ts
supabase/migrations/        -- şema, RLS ve sabit veriler
```

## Çalışma kuralları

- Küçük adımlarla ilerle: her seferinde tek bir özellik.
- Kodu değiştirmeden önce ne yapacağını kısaca anlat. Değişiklikleri tam dosya yerine **diff (ESKİ / YENİ)** olarak göster. Kodu genelde Beyza kendisi uygular.
- Yeni paket eklemeden önce sor.
- Arayüz metinleri Türkçe, kod (değişken, fonksiyon, dosya adları) İngilizce. URL'ler Türkçe slug.
- Gizli anahtarlar sadece `.env.local` dosyasında durur, commit edilmez. `.env.example` güncel tutulur.
