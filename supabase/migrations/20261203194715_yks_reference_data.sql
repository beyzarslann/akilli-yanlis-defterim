-- YKS reference data: exams, subjects (TYT + AYT) and topics.
-- Generated from the topic list Beyza approved on 2026-12-03 (2027 YKS, current
-- curriculum). Ids are derived from names once and then frozen: to fix a typo
-- later, change `name` in a new migration and keep the id.
--
-- LGS and KPSS exist as exams only; their subjects and topics come later.

insert into public.exams (id, name) values
  ('yks', 'YKS'),
  ('lgs', 'LGS'),
  ('kpss', 'KPSS');

insert into public.subjects (id, exam_id, name, section, sort_order) values
  ('tyt-turkce', 'yks', 'Türkçe', 'TYT', 1),
  ('tyt-matematik', 'yks', 'Matematik', 'TYT', 2),
  ('tyt-geometri', 'yks', 'Geometri', 'TYT', 3),
  ('tyt-fizik', 'yks', 'Fizik', 'TYT', 4),
  ('tyt-kimya', 'yks', 'Kimya', 'TYT', 5),
  ('tyt-biyoloji', 'yks', 'Biyoloji', 'TYT', 6),
  ('tyt-tarih', 'yks', 'Tarih', 'TYT', 7),
  ('tyt-cografya', 'yks', 'Coğrafya', 'TYT', 8),
  ('tyt-felsefe', 'yks', 'Felsefe', 'TYT', 9),
  ('tyt-din', 'yks', 'Din Kültürü ve Ahlak Bilgisi', 'TYT', 10),
  ('ayt-matematik', 'yks', 'Matematik', 'AYT', 11),
  ('ayt-geometri', 'yks', 'Geometri', 'AYT', 12),
  ('ayt-fizik', 'yks', 'Fizik', 'AYT', 13),
  ('ayt-kimya', 'yks', 'Kimya', 'AYT', 14),
  ('ayt-biyoloji', 'yks', 'Biyoloji', 'AYT', 15),
  ('ayt-edebiyat', 'yks', 'Türk Dili ve Edebiyatı', 'AYT', 16),
  ('ayt-tarih', 'yks', 'Tarih', 'AYT', 17),
  ('ayt-cografya', 'yks', 'Coğrafya', 'AYT', 18),
  ('ayt-felsefe-grubu', 'yks', 'Felsefe Grubu', 'AYT', 19),
  ('ayt-din', 'yks', 'Din Kültürü ve Ahlak Bilgisi', 'AYT', 20);

-- TYT Türkçe (18)
insert into public.topics (id, subject_id, name, sort_order) values
  ('tyt-turkce-sozcukte-anlam', 'tyt-turkce', 'Sözcükte Anlam', 1),
  ('tyt-turkce-cumlede-anlam', 'tyt-turkce', 'Cümlede Anlam', 2),
  ('tyt-turkce-paragraf', 'tyt-turkce', 'Paragraf', 3),
  ('tyt-turkce-ses-bilgisi', 'tyt-turkce', 'Ses Bilgisi', 4),
  ('tyt-turkce-yazim-kurallari', 'tyt-turkce', 'Yazım Kuralları', 5),
  ('tyt-turkce-noktalama-isaretleri', 'tyt-turkce', 'Noktalama İşaretleri', 6),
  ('tyt-turkce-sozcukte-yapi-kok-ve-ekler', 'tyt-turkce', 'Sözcükte Yapı (Kök ve Ekler)', 7),
  ('tyt-turkce-isimler', 'tyt-turkce', 'İsimler', 8),
  ('tyt-turkce-sifatlar', 'tyt-turkce', 'Sıfatlar', 9),
  ('tyt-turkce-zamirler', 'tyt-turkce', 'Zamirler', 10),
  ('tyt-turkce-zarflar', 'tyt-turkce', 'Zarflar', 11),
  ('tyt-turkce-edat-baglac-ve-unlem', 'tyt-turkce', 'Edat, Bağlaç ve Ünlem', 12),
  ('tyt-turkce-fiiller-kip-kisi-ek-fiil', 'tyt-turkce', 'Fiiller (Kip, Kişi, Ek Fiil)', 13),
  ('tyt-turkce-fiilimsiler', 'tyt-turkce', 'Fiilimsiler', 14),
  ('tyt-turkce-fiilde-cati', 'tyt-turkce', 'Fiilde Çatı', 15),
  ('tyt-turkce-cumlenin-ogeleri', 'tyt-turkce', 'Cümlenin Ögeleri', 16),
  ('tyt-turkce-cumle-turleri', 'tyt-turkce', 'Cümle Türleri', 17),
  ('tyt-turkce-anlatim-bozukluklari', 'tyt-turkce', 'Anlatım Bozuklukları', 18);

-- TYT Matematik (29)
insert into public.topics (id, subject_id, name, sort_order) values
  ('tyt-matematik-temel-kavramlar', 'tyt-matematik', 'Temel Kavramlar', 1),
  ('tyt-matematik-sayi-basamaklari', 'tyt-matematik', 'Sayı Basamakları', 2),
  ('tyt-matematik-bolme-ve-bolunebilme', 'tyt-matematik', 'Bölme ve Bölünebilme', 3),
  ('tyt-matematik-ebob-ve-ekok', 'tyt-matematik', 'EBOB ve EKOK', 4),
  ('tyt-matematik-rasyonel-sayilar', 'tyt-matematik', 'Rasyonel Sayılar', 5),
  ('tyt-matematik-basit-esitsizlikler', 'tyt-matematik', 'Basit Eşitsizlikler', 6),
  ('tyt-matematik-mutlak-deger', 'tyt-matematik', 'Mutlak Değer', 7),
  ('tyt-matematik-uslu-sayilar', 'tyt-matematik', 'Üslü Sayılar', 8),
  ('tyt-matematik-koklu-sayilar', 'tyt-matematik', 'Köklü Sayılar', 9),
  ('tyt-matematik-carpanlara-ayirma', 'tyt-matematik', 'Çarpanlara Ayırma', 10),
  ('tyt-matematik-oran-ve-oranti', 'tyt-matematik', 'Oran ve Orantı', 11),
  ('tyt-matematik-birinci-dereceden-denklemler', 'tyt-matematik', 'Birinci Dereceden Denklemler', 12),
  ('tyt-matematik-sayi-problemleri', 'tyt-matematik', 'Sayı Problemleri', 13),
  ('tyt-matematik-kesir-problemleri', 'tyt-matematik', 'Kesir Problemleri', 14),
  ('tyt-matematik-yas-problemleri', 'tyt-matematik', 'Yaş Problemleri', 15),
  ('tyt-matematik-hareket-problemleri', 'tyt-matematik', 'Hareket Problemleri', 16),
  ('tyt-matematik-isci-ve-havuz-problemleri', 'tyt-matematik', 'İşçi ve Havuz Problemleri', 17),
  ('tyt-matematik-yuzde-kar-ve-zarar-problemleri', 'tyt-matematik', 'Yüzde, Kâr ve Zarar Problemleri', 18),
  ('tyt-matematik-karisim-problemleri', 'tyt-matematik', 'Karışım Problemleri', 19),
  ('tyt-matematik-grafik-ve-tablo-problemleri', 'tyt-matematik', 'Grafik ve Tablo Problemleri', 20),
  ('tyt-matematik-rutin-olmayan-problemler', 'tyt-matematik', 'Rutin Olmayan Problemler', 21),
  ('tyt-matematik-kumeler', 'tyt-matematik', 'Kümeler', 22),
  ('tyt-matematik-mantik', 'tyt-matematik', 'Mantık', 23),
  ('tyt-matematik-fonksiyonlar', 'tyt-matematik', 'Fonksiyonlar', 24),
  ('tyt-matematik-polinomlar', 'tyt-matematik', 'Polinomlar', 25),
  ('tyt-matematik-ikinci-dereceden-denklemler', 'tyt-matematik', 'İkinci Dereceden Denklemler', 26),
  ('tyt-matematik-permutasyon-ve-kombinasyon', 'tyt-matematik', 'Permütasyon ve Kombinasyon', 27),
  ('tyt-matematik-olasilik', 'tyt-matematik', 'Olasılık', 28),
  ('tyt-matematik-veri-ve-istatistik', 'tyt-matematik', 'Veri ve İstatistik', 29);

-- TYT Geometri (18)
insert into public.topics (id, subject_id, name, sort_order) values
  ('tyt-geometri-dogruda-ve-ucgende-acilar', 'tyt-geometri', 'Doğruda ve Üçgende Açılar', 1),
  ('tyt-geometri-dik-ucgen-ve-pisagor', 'tyt-geometri', 'Dik Üçgen ve Pisagor', 2),
  ('tyt-geometri-ikizkenar-ve-eskenar-ucgen', 'tyt-geometri', 'İkizkenar ve Eşkenar Üçgen', 3),
  ('tyt-geometri-aciortay-ve-kenarortay', 'tyt-geometri', 'Açıortay ve Kenarortay', 4),
  ('tyt-geometri-ucgende-alan', 'tyt-geometri', 'Üçgende Alan', 5),
  ('tyt-geometri-ucgende-benzerlik', 'tyt-geometri', 'Üçgende Benzerlik', 6),
  ('tyt-geometri-ucgende-aci-kenar-bagintilari', 'tyt-geometri', 'Üçgende Açı-Kenar Bağıntıları', 7),
  ('tyt-geometri-cokgenler', 'tyt-geometri', 'Çokgenler', 8),
  ('tyt-geometri-dortgenler', 'tyt-geometri', 'Dörtgenler', 9),
  ('tyt-geometri-yamuk', 'tyt-geometri', 'Yamuk', 10),
  ('tyt-geometri-paralelkenar', 'tyt-geometri', 'Paralelkenar', 11),
  ('tyt-geometri-eskenar-dortgen-ve-deltoid', 'tyt-geometri', 'Eşkenar Dörtgen ve Deltoid', 12),
  ('tyt-geometri-dikdortgen-ve-kare', 'tyt-geometri', 'Dikdörtgen ve Kare', 13),
  ('tyt-geometri-cemberde-aci-ve-uzunluk', 'tyt-geometri', 'Çemberde Açı ve Uzunluk', 14),
  ('tyt-geometri-dairede-alan-ve-cevre', 'tyt-geometri', 'Dairede Alan ve Çevre', 15),
  ('tyt-geometri-noktanin-analitigi', 'tyt-geometri', 'Noktanın Analitiği', 16),
  ('tyt-geometri-dogrunun-analitigi', 'tyt-geometri', 'Doğrunun Analitiği', 17),
  ('tyt-geometri-kati-cisimler', 'tyt-geometri', 'Katı Cisimler', 18);

-- TYT Fizik (12)
insert into public.topics (id, subject_id, name, sort_order) values
  ('tyt-fizik-fizik-bilimine-giris', 'tyt-fizik', 'Fizik Bilimine Giriş', 1),
  ('tyt-fizik-madde-ve-ozellikleri', 'tyt-fizik', 'Madde ve Özellikleri', 2),
  ('tyt-fizik-hareket-ve-kuvvet', 'tyt-fizik', 'Hareket ve Kuvvet', 3),
  ('tyt-fizik-is-guc-ve-enerji', 'tyt-fizik', 'İş, Güç ve Enerji', 4),
  ('tyt-fizik-isi-sicaklik-ve-genlesme', 'tyt-fizik', 'Isı, Sıcaklık ve Genleşme', 5),
  ('tyt-fizik-elektrostatik', 'tyt-fizik', 'Elektrostatik', 6),
  ('tyt-fizik-elektrik-akimi-ve-devreler', 'tyt-fizik', 'Elektrik Akımı ve Devreler', 7),
  ('tyt-fizik-manyetizma', 'tyt-fizik', 'Manyetizma', 8),
  ('tyt-fizik-basinc', 'tyt-fizik', 'Basınç', 9),
  ('tyt-fizik-kaldirma-kuvveti', 'tyt-fizik', 'Kaldırma Kuvveti', 10),
  ('tyt-fizik-dalgalar', 'tyt-fizik', 'Dalgalar', 11),
  ('tyt-fizik-optik', 'tyt-fizik', 'Optik', 12);

-- TYT Kimya (9)
insert into public.topics (id, subject_id, name, sort_order) values
  ('tyt-kimya-kimya-bilimi', 'tyt-kimya', 'Kimya Bilimi', 1),
  ('tyt-kimya-atom-ve-periyodik-sistem', 'tyt-kimya', 'Atom ve Periyodik Sistem', 2),
  ('tyt-kimya-kimyasal-turler-arasi-etkilesimler', 'tyt-kimya', 'Kimyasal Türler Arası Etkileşimler', 3),
  ('tyt-kimya-maddenin-halleri', 'tyt-kimya', 'Maddenin Halleri', 4),
  ('tyt-kimya-doga-ve-kimya', 'tyt-kimya', 'Doğa ve Kimya', 5),
  ('tyt-kimya-kimyanin-temel-kanunlari-ve-hesaplamalar', 'tyt-kimya', 'Kimyanın Temel Kanunları ve Hesaplamalar', 6),
  ('tyt-kimya-karisimlar', 'tyt-kimya', 'Karışımlar', 7),
  ('tyt-kimya-asitler-bazlar-ve-tuzlar', 'tyt-kimya', 'Asitler, Bazlar ve Tuzlar', 8),
  ('tyt-kimya-kimya-her-yerde', 'tyt-kimya', 'Kimya Her Yerde', 9);

-- TYT Biyoloji (11)
insert into public.topics (id, subject_id, name, sort_order) values
  ('tyt-biyoloji-canlilarin-ortak-ozellikleri', 'tyt-biyoloji', 'Canlıların Ortak Özellikleri', 1),
  ('tyt-biyoloji-canlilarin-temel-bilesenleri', 'tyt-biyoloji', 'Canlıların Temel Bileşenleri', 2),
  ('tyt-biyoloji-hucre-ve-organeller', 'tyt-biyoloji', 'Hücre ve Organeller', 3),
  ('tyt-biyoloji-hucre-zarindan-madde-gecisi', 'tyt-biyoloji', 'Hücre Zarından Madde Geçişi', 4),
  ('tyt-biyoloji-canlilarin-siniflandirilmasi', 'tyt-biyoloji', 'Canlıların Sınıflandırılması', 5),
  ('tyt-biyoloji-mitoz-ve-eseysiz-ureme', 'tyt-biyoloji', 'Mitoz ve Eşeysiz Üreme', 6),
  ('tyt-biyoloji-mayoz-ve-eseyli-ureme', 'tyt-biyoloji', 'Mayoz ve Eşeyli Üreme', 7),
  ('tyt-biyoloji-kalitim', 'tyt-biyoloji', 'Kalıtım', 8),
  ('tyt-biyoloji-ekosistem-ekolojisi', 'tyt-biyoloji', 'Ekosistem Ekolojisi', 9),
  ('tyt-biyoloji-madde-donguleri-ve-enerji-akisi', 'tyt-biyoloji', 'Madde Döngüleri ve Enerji Akışı', 10),
  ('tyt-biyoloji-guncel-cevre-sorunlari', 'tyt-biyoloji', 'Güncel Çevre Sorunları', 11);

-- TYT Tarih (16)
insert into public.topics (id, subject_id, name, sort_order) values
  ('tyt-tarih-tarih-ve-zaman', 'tyt-tarih', 'Tarih ve Zaman', 1),
  ('tyt-tarih-insanligin-ilk-donemleri', 'tyt-tarih', 'İnsanlığın İlk Dönemleri', 2),
  ('tyt-tarih-orta-cagda-dunya', 'tyt-tarih', 'Orta Çağ''da Dünya', 3),
  ('tyt-tarih-ilk-ve-orta-caglarda-turk-dunyasi', 'tyt-tarih', 'İlk ve Orta Çağlarda Türk Dünyası', 4),
  ('tyt-tarih-islam-medeniyetinin-dogusu', 'tyt-tarih', 'İslam Medeniyetinin Doğuşu', 5),
  ('tyt-tarih-ilk-turk-islam-devletleri', 'tyt-tarih', 'İlk Türk-İslam Devletleri', 6),
  ('tyt-tarih-selcuklu-turkiyesi', 'tyt-tarih', 'Selçuklu Türkiyesi', 7),
  ('tyt-tarih-beylikten-devlete-osmanli-1302-1453', 'tyt-tarih', 'Beylikten Devlete Osmanlı (1302–1453)', 8),
  ('tyt-tarih-dunya-gucu-osmanli-1453-1595', 'tyt-tarih', 'Dünya Gücü Osmanlı (1453–1595)', 9),
  ('tyt-tarih-osmanli-kultur-ve-medeniyeti', 'tyt-tarih', 'Osmanlı Kültür ve Medeniyeti', 10),
  ('tyt-tarih-degisen-dunya-dengeleri-ve-osmanli-1595-1774', 'tyt-tarih', 'Değişen Dünya Dengeleri ve Osmanlı (1595–1774)', 11),
  ('tyt-tarih-denge-stratejisi-donemi-1774-1914', 'tyt-tarih', 'Denge Stratejisi Dönemi (1774–1914)', 12),
  ('tyt-tarih-20-yuzyil-baslarinda-osmanli-ve-i-dunya-savasi', 'tyt-tarih', '20. Yüzyıl Başlarında Osmanlı ve I. Dünya Savaşı', 13),
  ('tyt-tarih-milli-mucadele', 'tyt-tarih', 'Milli Mücadele', 14),
  ('tyt-tarih-ataturkculuk-ve-turk-inkilabi', 'tyt-tarih', 'Atatürkçülük ve Türk İnkılabı', 15),
  ('tyt-tarih-ataturk-donemi-dis-politika', 'tyt-tarih', 'Atatürk Dönemi Dış Politika', 16);

-- TYT Coğrafya (15)
insert into public.topics (id, subject_id, name, sort_order) values
  ('tyt-cografya-doga-ve-insan', 'tyt-cografya', 'Doğa ve İnsan', 1),
  ('tyt-cografya-dunyanin-sekli-ve-hareketleri', 'tyt-cografya', 'Dünya''nın Şekli ve Hareketleri', 2),
  ('tyt-cografya-cografi-konum', 'tyt-cografya', 'Coğrafi Konum', 3),
  ('tyt-cografya-harita-bilgisi', 'tyt-cografya', 'Harita Bilgisi', 4),
  ('tyt-cografya-atmosfer-ve-iklim', 'tyt-cografya', 'Atmosfer ve İklim', 5),
  ('tyt-cografya-yerin-yapisi-ve-ic-kuvvetler', 'tyt-cografya', 'Yerin Yapısı ve İç Kuvvetler', 6),
  ('tyt-cografya-dis-kuvvetler', 'tyt-cografya', 'Dış Kuvvetler', 7),
  ('tyt-cografya-su-toprak-ve-bitki-ortusu', 'tyt-cografya', 'Su, Toprak ve Bitki Örtüsü', 8),
  ('tyt-cografya-nufus', 'tyt-cografya', 'Nüfus', 9),
  ('tyt-cografya-goc', 'tyt-cografya', 'Göç', 10),
  ('tyt-cografya-yerlesme', 'tyt-cografya', 'Yerleşme', 11),
  ('tyt-cografya-ekonomik-faaliyetler', 'tyt-cografya', 'Ekonomik Faaliyetler', 12),
  ('tyt-cografya-bolgeler-ve-ulasim', 'tyt-cografya', 'Bölgeler ve Ulaşım', 13),
  ('tyt-cografya-dogal-afetler', 'tyt-cografya', 'Doğal Afetler', 14),
  ('tyt-cografya-cevre-ve-toplum', 'tyt-cografya', 'Çevre ve Toplum', 15);

-- TYT Felsefe (9)
insert into public.topics (id, subject_id, name, sort_order) values
  ('tyt-felsefe-felsefeyi-tanima', 'tyt-felsefe', 'Felsefeyi Tanıma', 1),
  ('tyt-felsefe-felsefe-ile-dusunme-akil-yurutme', 'tyt-felsefe', 'Felsefe ile Düşünme (Akıl Yürütme)', 2),
  ('tyt-felsefe-varlik-felsefesi', 'tyt-felsefe', 'Varlık Felsefesi', 3),
  ('tyt-felsefe-bilgi-felsefesi', 'tyt-felsefe', 'Bilgi Felsefesi', 4),
  ('tyt-felsefe-bilim-felsefesi', 'tyt-felsefe', 'Bilim Felsefesi', 5),
  ('tyt-felsefe-ahlak-felsefesi', 'tyt-felsefe', 'Ahlak Felsefesi', 6),
  ('tyt-felsefe-din-felsefesi', 'tyt-felsefe', 'Din Felsefesi', 7),
  ('tyt-felsefe-siyaset-felsefesi', 'tyt-felsefe', 'Siyaset Felsefesi', 8),
  ('tyt-felsefe-sanat-felsefesi', 'tyt-felsefe', 'Sanat Felsefesi', 9);

-- TYT Din Kültürü ve Ahlak Bilgisi (10)
insert into public.topics (id, subject_id, name, sort_order) values
  ('tyt-din-bilgi-ve-inanc', 'tyt-din', 'Bilgi ve İnanç', 1),
  ('tyt-din-din-ve-islam', 'tyt-din', 'Din ve İslam', 2),
  ('tyt-din-islam-ve-ibadet', 'tyt-din', 'İslam ve İbadet', 3),
  ('tyt-din-genclik-ve-degerler', 'tyt-din', 'Gençlik ve Değerler', 4),
  ('tyt-din-gonul-cografyamiz-anadoluda-islam', 'tyt-din', 'Gönül Coğrafyamız (Anadolu''da İslam)', 5),
  ('tyt-din-allah-insan-iliskisi', 'tyt-din', 'Allah İnsan İlişkisi', 6),
  ('tyt-din-hz-muhammed', 'tyt-din', 'Hz. Muhammed', 7),
  ('tyt-din-vahiy-ve-akil-kuran-yorumlari', 'tyt-din', 'Vahiy ve Akıl (Kur''an Yorumları)', 8),
  ('tyt-din-islam-dusuncesinde-yorumlar', 'tyt-din', 'İslam Düşüncesinde Yorumlar', 9),
  ('tyt-din-din-kultur-ve-medeniyet', 'tyt-din', 'Din, Kültür ve Medeniyet', 10);

-- AYT Matematik (15)
insert into public.topics (id, subject_id, name, sort_order) values
  ('ayt-matematik-fonksiyonlar', 'ayt-matematik', 'Fonksiyonlar', 1),
  ('ayt-matematik-polinomlar', 'ayt-matematik', 'Polinomlar', 2),
  ('ayt-matematik-ikinci-dereceden-denklemler-ve-esitsizlikler', 'ayt-matematik', 'İkinci Dereceden Denklemler ve Eşitsizlikler', 3),
  ('ayt-matematik-karmasik-sayilar', 'ayt-matematik', 'Karmaşık Sayılar', 4),
  ('ayt-matematik-parabol', 'ayt-matematik', 'Parabol', 5),
  ('ayt-matematik-permutasyon-kombinasyon-ve-binom', 'ayt-matematik', 'Permütasyon, Kombinasyon ve Binom', 6),
  ('ayt-matematik-olasilik', 'ayt-matematik', 'Olasılık', 7),
  ('ayt-matematik-ustel-fonksiyonlar-ve-logaritma', 'ayt-matematik', 'Üstel Fonksiyonlar ve Logaritma', 8),
  ('ayt-matematik-diziler', 'ayt-matematik', 'Diziler', 9),
  ('ayt-matematik-trigonometri', 'ayt-matematik', 'Trigonometri', 10),
  ('ayt-matematik-limit-ve-sureklilik', 'ayt-matematik', 'Limit ve Süreklilik', 11),
  ('ayt-matematik-turev', 'ayt-matematik', 'Türev', 12),
  ('ayt-matematik-turevin-uygulamalari', 'ayt-matematik', 'Türevin Uygulamaları', 13),
  ('ayt-matematik-integral', 'ayt-matematik', 'İntegral', 14),
  ('ayt-matematik-belirli-integral-ve-alan', 'ayt-matematik', 'Belirli İntegral ve Alan', 15);

-- AYT Geometri (14)
insert into public.topics (id, subject_id, name, sort_order) values
  ('ayt-geometri-dogruda-ve-ucgende-acilar', 'ayt-geometri', 'Doğruda ve Üçgende Açılar', 1),
  ('ayt-geometri-ozel-ucgenler', 'ayt-geometri', 'Özel Üçgenler', 2),
  ('ayt-geometri-ucgende-alan', 'ayt-geometri', 'Üçgende Alan', 3),
  ('ayt-geometri-ucgende-benzerlik', 'ayt-geometri', 'Üçgende Benzerlik', 4),
  ('ayt-geometri-cokgenler', 'ayt-geometri', 'Çokgenler', 5),
  ('ayt-geometri-dortgenler', 'ayt-geometri', 'Dörtgenler', 6),
  ('ayt-geometri-cemberde-acilar', 'ayt-geometri', 'Çemberde Açılar', 7),
  ('ayt-geometri-cemberde-uzunluk', 'ayt-geometri', 'Çemberde Uzunluk', 8),
  ('ayt-geometri-dairede-alan-ve-cevre', 'ayt-geometri', 'Dairede Alan ve Çevre', 9),
  ('ayt-geometri-noktanin-analitigi', 'ayt-geometri', 'Noktanın Analitiği', 10),
  ('ayt-geometri-dogrunun-analitigi', 'ayt-geometri', 'Doğrunun Analitiği', 11),
  ('ayt-geometri-cemberin-analitigi', 'ayt-geometri', 'Çemberin Analitiği', 12),
  ('ayt-geometri-donusum-geometrisi', 'ayt-geometri', 'Dönüşüm Geometrisi', 13),
  ('ayt-geometri-kati-cisimler', 'ayt-geometri', 'Katı Cisimler', 14);

-- AYT Fizik (23)
insert into public.topics (id, subject_id, name, sort_order) values
  ('ayt-fizik-vektorler', 'ayt-fizik', 'Vektörler', 1),
  ('ayt-fizik-bagil-hareket', 'ayt-fizik', 'Bağıl Hareket', 2),
  ('ayt-fizik-newtonun-hareket-yasalari', 'ayt-fizik', 'Newton''un Hareket Yasaları', 3),
  ('ayt-fizik-bir-boyutta-sabit-ivmeli-hareket', 'ayt-fizik', 'Bir Boyutta Sabit İvmeli Hareket', 4),
  ('ayt-fizik-atislar', 'ayt-fizik', 'Atışlar', 5),
  ('ayt-fizik-enerji-ve-hareket', 'ayt-fizik', 'Enerji ve Hareket', 6),
  ('ayt-fizik-itme-ve-cizgisel-momentum', 'ayt-fizik', 'İtme ve Çizgisel Momentum', 7),
  ('ayt-fizik-tork-ve-denge', 'ayt-fizik', 'Tork ve Denge', 8),
  ('ayt-fizik-kutle-merkezi', 'ayt-fizik', 'Kütle Merkezi', 9),
  ('ayt-fizik-basit-makineler', 'ayt-fizik', 'Basit Makineler', 10),
  ('ayt-fizik-elektriksel-kuvvet-ve-alan', 'ayt-fizik', 'Elektriksel Kuvvet ve Alan', 11),
  ('ayt-fizik-elektriksel-potansiyel', 'ayt-fizik', 'Elektriksel Potansiyel', 12),
  ('ayt-fizik-duzgun-elektrik-alan-ve-siga', 'ayt-fizik', 'Düzgün Elektrik Alan ve Sığa', 13),
  ('ayt-fizik-manyetizma-ve-elektromanyetik-induklenme', 'ayt-fizik', 'Manyetizma ve Elektromanyetik İndüklenme', 14),
  ('ayt-fizik-alternatif-akim-ve-transformatorler', 'ayt-fizik', 'Alternatif Akım ve Transformatörler', 15),
  ('ayt-fizik-cembersel-hareket', 'ayt-fizik', 'Çembersel Hareket', 16),
  ('ayt-fizik-donme-ve-acisal-momentum', 'ayt-fizik', 'Dönme ve Açısal Momentum', 17),
  ('ayt-fizik-kutle-cekimi-ve-kepler-yasalari', 'ayt-fizik', 'Kütle Çekimi ve Kepler Yasaları', 18),
  ('ayt-fizik-basit-harmonik-hareket', 'ayt-fizik', 'Basit Harmonik Hareket', 19),
  ('ayt-fizik-dalga-mekanigi', 'ayt-fizik', 'Dalga Mekaniği', 20),
  ('ayt-fizik-atom-fizigi-ve-radyoaktivite', 'ayt-fizik', 'Atom Fiziği ve Radyoaktivite', 21),
  ('ayt-fizik-modern-fizik', 'ayt-fizik', 'Modern Fizik', 22),
  ('ayt-fizik-modern-fizigin-uygulamalari', 'ayt-fizik', 'Modern Fiziğin Uygulamaları', 23);

-- AYT Kimya (12)
insert into public.topics (id, subject_id, name, sort_order) values
  ('ayt-kimya-modern-atom-teorisi', 'ayt-kimya', 'Modern Atom Teorisi', 1),
  ('ayt-kimya-gazlar', 'ayt-kimya', 'Gazlar', 2),
  ('ayt-kimya-sivi-cozeltiler-ve-cozunurluk', 'ayt-kimya', 'Sıvı Çözeltiler ve Çözünürlük', 3),
  ('ayt-kimya-kimyasal-tepkimelerde-enerji', 'ayt-kimya', 'Kimyasal Tepkimelerde Enerji', 4),
  ('ayt-kimya-kimyasal-tepkimelerde-hiz', 'ayt-kimya', 'Kimyasal Tepkimelerde Hız', 5),
  ('ayt-kimya-kimyasal-tepkimelerde-denge', 'ayt-kimya', 'Kimyasal Tepkimelerde Denge', 6),
  ('ayt-kimya-asit-baz-dengesi', 'ayt-kimya', 'Asit-Baz Dengesi', 7),
  ('ayt-kimya-cozunurluk-dengesi', 'ayt-kimya', 'Çözünürlük Dengesi', 8),
  ('ayt-kimya-kimya-ve-elektrik', 'ayt-kimya', 'Kimya ve Elektrik', 9),
  ('ayt-kimya-karbon-kimyasina-giris', 'ayt-kimya', 'Karbon Kimyasına Giriş', 10),
  ('ayt-kimya-organik-bilesikler', 'ayt-kimya', 'Organik Bileşikler', 11),
  ('ayt-kimya-enerji-kaynaklari-ve-bilimsel-gelismeler', 'ayt-kimya', 'Enerji Kaynakları ve Bilimsel Gelişmeler', 12);

-- AYT Biyoloji (18)
insert into public.topics (id, subject_id, name, sort_order) values
  ('ayt-biyoloji-sinir-sistemi', 'ayt-biyoloji', 'Sinir Sistemi', 1),
  ('ayt-biyoloji-endokrin-sistem', 'ayt-biyoloji', 'Endokrin Sistem', 2),
  ('ayt-biyoloji-duyu-organlari', 'ayt-biyoloji', 'Duyu Organları', 3),
  ('ayt-biyoloji-destek-ve-hareket-sistemi', 'ayt-biyoloji', 'Destek ve Hareket Sistemi', 4),
  ('ayt-biyoloji-sindirim-sistemi', 'ayt-biyoloji', 'Sindirim Sistemi', 5),
  ('ayt-biyoloji-dolasim-sistemi', 'ayt-biyoloji', 'Dolaşım Sistemi', 6),
  ('ayt-biyoloji-bagisiklik-sistemi', 'ayt-biyoloji', 'Bağışıklık Sistemi', 7),
  ('ayt-biyoloji-solunum-sistemi', 'ayt-biyoloji', 'Solunum Sistemi', 8),
  ('ayt-biyoloji-uriner-sistem', 'ayt-biyoloji', 'Üriner Sistem', 9),
  ('ayt-biyoloji-ureme-sistemi-ve-embriyonik-gelisim', 'ayt-biyoloji', 'Üreme Sistemi ve Embriyonik Gelişim', 10),
  ('ayt-biyoloji-komunite-ve-populasyon-ekolojisi', 'ayt-biyoloji', 'Komünite ve Popülasyon Ekolojisi', 11),
  ('ayt-biyoloji-nukleik-asitler-ve-genetik-sifre', 'ayt-biyoloji', 'Nükleik Asitler ve Genetik Şifre', 12),
  ('ayt-biyoloji-protein-sentezi', 'ayt-biyoloji', 'Protein Sentezi', 13),
  ('ayt-biyoloji-canlilik-ve-enerji', 'ayt-biyoloji', 'Canlılık ve Enerji', 14),
  ('ayt-biyoloji-fotosentez-ve-kemosentez', 'ayt-biyoloji', 'Fotosentez ve Kemosentez', 15),
  ('ayt-biyoloji-hucresel-solunum', 'ayt-biyoloji', 'Hücresel Solunum', 16),
  ('ayt-biyoloji-bitki-biyolojisi', 'ayt-biyoloji', 'Bitki Biyolojisi', 17),
  ('ayt-biyoloji-canlilar-ve-cevre', 'ayt-biyoloji', 'Canlılar ve Çevre', 18);

-- AYT Türk Dili ve Edebiyatı (18)
insert into public.topics (id, subject_id, name, sort_order) values
  ('ayt-edebiyat-guzel-sanatlar-ve-edebiyat', 'ayt-edebiyat', 'Güzel Sanatlar ve Edebiyat', 1),
  ('ayt-edebiyat-metin-turleri', 'ayt-edebiyat', 'Metin Türleri', 2),
  ('ayt-edebiyat-siir-bilgisi-nazim-birimi-olcu-kafiye', 'ayt-edebiyat', 'Şiir Bilgisi (Nazım Birimi, Ölçü, Kafiye)', 3),
  ('ayt-edebiyat-soz-sanatlari', 'ayt-edebiyat', 'Söz Sanatları', 4),
  ('ayt-edebiyat-islamiyet-oncesi-turk-edebiyati', 'ayt-edebiyat', 'İslamiyet Öncesi Türk Edebiyatı', 5),
  ('ayt-edebiyat-gecis-donemi-turk-edebiyati', 'ayt-edebiyat', 'Geçiş Dönemi Türk Edebiyatı', 6),
  ('ayt-edebiyat-halk-edebiyati', 'ayt-edebiyat', 'Halk Edebiyatı', 7),
  ('ayt-edebiyat-divan-edebiyati', 'ayt-edebiyat', 'Divan Edebiyatı', 8),
  ('ayt-edebiyat-tanzimat-edebiyati', 'ayt-edebiyat', 'Tanzimat Edebiyatı', 9),
  ('ayt-edebiyat-servetifunun-edebiyati', 'ayt-edebiyat', 'Servetifünun Edebiyatı', 10),
  ('ayt-edebiyat-fecriati-edebiyati', 'ayt-edebiyat', 'Fecriati Edebiyatı', 11),
  ('ayt-edebiyat-milli-edebiyat', 'ayt-edebiyat', 'Milli Edebiyat', 12),
  ('ayt-edebiyat-cumhuriyet-donemi-siiri', 'ayt-edebiyat', 'Cumhuriyet Dönemi Şiiri', 13),
  ('ayt-edebiyat-cumhuriyet-donemi-roman-ve-hikaye', 'ayt-edebiyat', 'Cumhuriyet Dönemi Roman ve Hikâye', 14),
  ('ayt-edebiyat-tiyatro', 'ayt-edebiyat', 'Tiyatro', 15),
  ('ayt-edebiyat-ogretici-metinler', 'ayt-edebiyat', 'Öğretici Metinler', 16),
  ('ayt-edebiyat-edebi-akimlar', 'ayt-edebiyat', 'Edebi Akımlar', 17),
  ('ayt-edebiyat-dunya-edebiyati', 'ayt-edebiyat', 'Dünya Edebiyatı', 18);

-- AYT Tarih (22)
insert into public.topics (id, subject_id, name, sort_order) values
  ('ayt-tarih-ilk-cag-uygarliklari', 'ayt-tarih', 'İlk Çağ Uygarlıkları', 1),
  ('ayt-tarih-ilk-ve-orta-caglarda-turk-dunyasi', 'ayt-tarih', 'İlk ve Orta Çağlarda Türk Dünyası', 2),
  ('ayt-tarih-islam-medeniyetinin-dogusu', 'ayt-tarih', 'İslam Medeniyetinin Doğuşu', 3),
  ('ayt-tarih-ilk-turk-islam-devletleri', 'ayt-tarih', 'İlk Türk-İslam Devletleri', 4),
  ('ayt-tarih-selcuklu-turkiyesi', 'ayt-tarih', 'Selçuklu Türkiyesi', 5),
  ('ayt-tarih-beylikten-devlete-osmanli-1302-1453', 'ayt-tarih', 'Beylikten Devlete Osmanlı (1302–1453)', 6),
  ('ayt-tarih-dunya-gucu-osmanli-1453-1595', 'ayt-tarih', 'Dünya Gücü Osmanlı (1453–1595)', 7),
  ('ayt-tarih-osmanli-kultur-ve-medeniyeti', 'ayt-tarih', 'Osmanlı Kültür ve Medeniyeti', 8),
  ('ayt-tarih-degisen-dunya-dengeleri-ve-osmanli-1595-1774', 'ayt-tarih', 'Değişen Dünya Dengeleri ve Osmanlı (1595–1774)', 9),
  ('ayt-tarih-degisim-caginda-avrupa-ve-osmanli', 'ayt-tarih', 'Değişim Çağında Avrupa ve Osmanlı', 10),
  ('ayt-tarih-denge-stratejisi-donemi-1774-1914', 'ayt-tarih', 'Denge Stratejisi Dönemi (1774–1914)', 11),
  ('ayt-tarih-devrimler-caginda-devlet-ve-toplum', 'ayt-tarih', 'Devrimler Çağında Devlet ve Toplum', 12),
  ('ayt-tarih-sermaye-ve-emek', 'ayt-tarih', 'Sermaye ve Emek', 13),
  ('ayt-tarih-19-ve-20-yuzyilda-gundelik-hayat', 'ayt-tarih', '19. ve 20. Yüzyılda Gündelik Hayat', 14),
  ('ayt-tarih-20-yuzyil-baslarinda-osmanli-ve-i-dunya-savasi', 'ayt-tarih', '20. Yüzyıl Başlarında Osmanlı ve I. Dünya Savaşı', 15),
  ('ayt-tarih-milli-mucadele', 'ayt-tarih', 'Milli Mücadele', 16),
  ('ayt-tarih-ataturkculuk-ve-turk-inkilabi', 'ayt-tarih', 'Atatürkçülük ve Türk İnkılabı', 17),
  ('ayt-tarih-iki-savas-arasi-donemde-turkiye-ve-dunya', 'ayt-tarih', 'İki Savaş Arası Dönemde Türkiye ve Dünya', 18),
  ('ayt-tarih-ii-dunya-savasi-surecinde-turkiye-ve-dunya', 'ayt-tarih', 'II. Dünya Savaşı Sürecinde Türkiye ve Dünya', 19),
  ('ayt-tarih-soguk-savas-donemi', 'ayt-tarih', 'Soğuk Savaş Dönemi', 20),
  ('ayt-tarih-yumusama-donemi-ve-sonrasi', 'ayt-tarih', 'Yumuşama Dönemi ve Sonrası', 21),
  ('ayt-tarih-21-yuzyilin-esiginde-turkiye-ve-dunya', 'ayt-tarih', '21. Yüzyılın Eşiğinde Türkiye ve Dünya', 22);

-- AYT Coğrafya (15)
insert into public.topics (id, subject_id, name, sort_order) values
  ('ayt-cografya-ekosistem-ve-biyocesitlilik', 'ayt-cografya', 'Ekosistem ve Biyoçeşitlilik', 1),
  ('ayt-cografya-madde-donguleri-ve-enerji-akisi', 'ayt-cografya', 'Madde Döngüleri ve Enerji Akışı', 2),
  ('ayt-cografya-turkiyenin-yer-sekilleri', 'ayt-cografya', 'Türkiye''nin Yer Şekilleri', 3),
  ('ayt-cografya-turkiyenin-iklimi-ve-bitki-ortusu', 'ayt-cografya', 'Türkiye''nin İklimi ve Bitki Örtüsü', 4),
  ('ayt-cografya-nufus-politikalari', 'ayt-cografya', 'Nüfus Politikaları', 5),
  ('ayt-cografya-turkiyede-nufus-ve-yerlesme', 'ayt-cografya', 'Türkiye''de Nüfus ve Yerleşme', 6),
  ('ayt-cografya-sehirler-ve-fonksiyonlari', 'ayt-cografya', 'Şehirler ve Fonksiyonları', 7),
  ('ayt-cografya-ekonomik-faaliyetler-ve-dogal-kaynaklar', 'ayt-cografya', 'Ekonomik Faaliyetler ve Doğal Kaynaklar', 8),
  ('ayt-cografya-turkiyede-tarim-ve-hayvancilik', 'ayt-cografya', 'Türkiye''de Tarım ve Hayvancılık', 9),
  ('ayt-cografya-turkiyede-madenler-enerji-ve-sanayi', 'ayt-cografya', 'Türkiye''de Madenler, Enerji ve Sanayi', 10),
  ('ayt-cografya-turkiyede-ulasim-ticaret-ve-turizm', 'ayt-cografya', 'Türkiye''de Ulaşım, Ticaret ve Turizm', 11),
  ('ayt-cografya-bolgesel-kalkinma-projeleri', 'ayt-cografya', 'Bölgesel Kalkınma Projeleri', 12),
  ('ayt-cografya-kuresel-ticaret-ve-ulkeler', 'ayt-cografya', 'Küresel Ticaret ve Ülkeler', 13),
  ('ayt-cografya-kultur-bolgeleri-ve-jeopolitik', 'ayt-cografya', 'Kültür Bölgeleri ve Jeopolitik', 14),
  ('ayt-cografya-cevre-sorunlari-ve-surdurulebilirlik', 'ayt-cografya', 'Çevre Sorunları ve Sürdürülebilirlik', 15);

-- AYT Felsefe Grubu (19)
insert into public.topics (id, subject_id, name, sort_order) values
  ('ayt-felsefe-grubu-felsefe-mo-6-yy-ms-2-yy', 'ayt-felsefe-grubu', 'Felsefe: MÖ 6. yy – MS 2. yy', 1),
  ('ayt-felsefe-grubu-felsefe-ms-2-15-yy', 'ayt-felsefe-grubu', 'Felsefe: MS 2. – 15. yy', 2),
  ('ayt-felsefe-grubu-felsefe-15-17-yy', 'ayt-felsefe-grubu', 'Felsefe: 15. – 17. yy', 3),
  ('ayt-felsefe-grubu-felsefe-18-19-yy', 'ayt-felsefe-grubu', 'Felsefe: 18. – 19. yy', 4),
  ('ayt-felsefe-grubu-felsefe-20-yy', 'ayt-felsefe-grubu', 'Felsefe: 20. yy', 5),
  ('ayt-felsefe-grubu-psikoloji-psikoloji-bilimini-tanima', 'ayt-felsefe-grubu', 'Psikoloji: Psikoloji Bilimini Tanıma', 6),
  ('ayt-felsefe-grubu-psikoloji-duyum-algi-ve-bilinc', 'ayt-felsefe-grubu', 'Psikoloji: Duyum, Algı ve Bilinç', 7),
  ('ayt-felsefe-grubu-psikoloji-ogrenme-bellek-ve-dusunme', 'ayt-felsefe-grubu', 'Psikoloji: Öğrenme, Bellek ve Düşünme', 8),
  ('ayt-felsefe-grubu-psikoloji-ruh-sagliginin-temelleri', 'ayt-felsefe-grubu', 'Psikoloji: Ruh Sağlığının Temelleri', 9),
  ('ayt-felsefe-grubu-sosyoloji-sosyolojiye-giris', 'ayt-felsefe-grubu', 'Sosyoloji: Sosyolojiye Giriş', 10),
  ('ayt-felsefe-grubu-sosyoloji-birey-ve-toplum', 'ayt-felsefe-grubu', 'Sosyoloji: Birey ve Toplum', 11),
  ('ayt-felsefe-grubu-sosyoloji-toplumsal-yapi', 'ayt-felsefe-grubu', 'Sosyoloji: Toplumsal Yapı', 12),
  ('ayt-felsefe-grubu-sosyoloji-toplumsal-degisme-ve-gelisme', 'ayt-felsefe-grubu', 'Sosyoloji: Toplumsal Değişme ve Gelişme', 13),
  ('ayt-felsefe-grubu-sosyoloji-toplum-ve-kultur', 'ayt-felsefe-grubu', 'Sosyoloji: Toplum ve Kültür', 14),
  ('ayt-felsefe-grubu-sosyoloji-toplumsal-kurumlar', 'ayt-felsefe-grubu', 'Sosyoloji: Toplumsal Kurumlar', 15),
  ('ayt-felsefe-grubu-mantik-mantiga-giris', 'ayt-felsefe-grubu', 'Mantık: Mantığa Giriş', 16),
  ('ayt-felsefe-grubu-mantik-klasik-mantik', 'ayt-felsefe-grubu', 'Mantık: Klasik Mantık', 17),
  ('ayt-felsefe-grubu-mantik-mantik-ve-dil', 'ayt-felsefe-grubu', 'Mantık: Mantık ve Dil', 18),
  ('ayt-felsefe-grubu-mantik-sembolik-mantik', 'ayt-felsefe-grubu', 'Mantık: Sembolik Mantık', 19);

-- AYT Din Kültürü ve Ahlak Bilgisi (10)
insert into public.topics (id, subject_id, name, sort_order) values
  ('ayt-din-dunya-ve-ahiret', 'ayt-din', 'Dünya ve Ahiret', 1),
  ('ayt-din-kurana-gore-hz-muhammed', 'ayt-din', 'Kur''an''a Göre Hz. Muhammed', 2),
  ('ayt-din-kuranda-bazi-kavramlar', 'ayt-din', 'Kur''an''da Bazı Kavramlar', 3),
  ('ayt-din-inancla-ilgili-meseleler', 'ayt-din', 'İnançla İlgili Meseleler', 4),
  ('ayt-din-yahudilik-ve-hristiyanlik', 'ayt-din', 'Yahudilik ve Hristiyanlık', 5),
  ('ayt-din-hint-ve-cin-dinleri', 'ayt-din', 'Hint ve Çin Dinleri', 6),
  ('ayt-din-islam-ve-bilim', 'ayt-din', 'İslam ve Bilim', 7),
  ('ayt-din-anadoluda-islam', 'ayt-din', 'Anadolu''da İslam', 8),
  ('ayt-din-islam-dusuncesinde-tasavvufi-yorumlar', 'ayt-din', 'İslam Düşüncesinde Tasavvufi Yorumlar', 9),
  ('ayt-din-guncel-dini-meseleler', 'ayt-din', 'Güncel Dini Meseleler', 10);
