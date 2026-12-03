// End-to-end check of auth, RLS and Storage against the real Supabase project.
//
// Signs in as two test users created in the dashboard (A and B) and checks,
// through the real Auth / Data API / Storage services, that each user only
// reaches their own data. Everything it creates is deleted at the end.
//
// Run (passwords are typed in the terminal, never saved or printed):
//   node --env-file=.env.local scripts/e2e-supabase.mjs

import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error("Missing env. Run with: node --env-file=.env.local scripts/e2e-supabase.mjs");
  process.exit(1);
}

// Input -------------------------------------------------------------------------

async function askVisible(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}

// Reads a line without echoing it.
function askHidden(question) {
  return new Promise((resolve) => {
    process.stdout.write(question);
    const { stdin } = process;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (ch === "\u0003") process.exit(130); // Ctrl+C
        if (ch === "\u007f" || ch === "\b") value = value.slice(0, -1);
        else value += ch;
      }
    };
    stdin.on("data", onData);
  });
}

// Helpers -----------------------------------------------------------------------

const newClient = () =>
  createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

// Tomorrow in Turkey time, as YYYY-MM-DD (same rule the app will use).
function turkeyDate(offsetDays) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

// Smallest valid JPEG (1x1 px).
const tinyJpeg = Buffer.from(
  "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
  "base64",
);

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
}
const errText = (e) => (e ? `${e.status ?? e.code ?? ""} ${e.message}`.trim() : "no error");

// Main --------------------------------------------------------------------------

const emailA = await askVisible("Kullanıcı A e-posta: ");
const passA = await askHidden("Kullanıcı A şifre (görünmez): ");
const emailB = await askVisible("Kullanıcı B e-posta: ");
const passB = await askHidden("Kullanıcı B şifre (görünmez): ");
console.log("");

const anon = newClient();
const a = newClient();
const b = newClient();

const qid = randomUUID();
let userA;
let userB;
let pathA;

try {
  // Sign in ----------------------------------------------------------------------
  const signA = await a.auth.signInWithPassword({ email: emailA, password: passA });
  const signB = await b.auth.signInWithPassword({ email: emailB, password: passB });
  check("A giriş yapar", !signA.error, errText(signA.error));
  check("B giriş yapar", !signB.error, errText(signB.error));
  if (signA.error || signB.error) throw new Error("Giriş başarısız, test durduruldu.");
  userA = signA.data.user.id;
  userB = signB.data.user.id;
  pathA = `${userA}/${qid}.jpg`;

  // Profiles (created by the sign-up trigger via the real Auth service) -------------
  const profA = await a.from("profiles").select("id, exam_id, display_name");
  check(
    "Trigger A'nın profilini oluşturdu (yks, isim boş)",
    !profA.error && profA.data.length === 1 && profA.data[0].id === userA &&
      profA.data[0].exam_id === "yks" && profA.data[0].display_name === null,
    profA.error ? errText(profA.error) : JSON.stringify(profA.data.map((p) => ({ exam: p.exam_id, name: p.display_name }))),
  );
  const profB = await b.from("profiles").select("id");
  check("Trigger B'nin profilini oluşturdu", !profB.error && profB.data.length === 1 && profB.data[0].id === userB);

  const profAll = await a.from("profiles").select("id").eq("id", userB);
  check("A, B'nin profilini göremez", !profAll.error && profAll.data.length === 0, `${profAll.data?.length ?? "?"} satır`);

  const nameUpd = await a.from("profiles").update({ display_name: "Test A" }).eq("id", userA).select("display_name");
  check("A kendi ismini değiştirir", !nameUpd.error && nameUpd.data[0]?.display_name === "Test A", errText(nameUpd.error));
  await a.from("profiles").update({ display_name: null }).eq("id", userA);

  const anonProf = await anon.from("profiles").select("id");
  check("Ziyaretçi profilleri okuyamaz", !!anonProf.error, errText(anonProf.error));

  // Reference data ----------------------------------------------------------------
  const topics = await a.from("topics").select("id", { count: "exact", head: true });
  check("Giriş yapmış kullanıcı 313 konuyu görür", !topics.error && topics.count === 313, `${topics.count}`);

  // Storage: upload -----------------------------------------------------------------
  const up = await a.storage.from("questions").upload(pathA, tinyJpeg, { contentType: "image/jpeg" });
  check("A kendi klasörüne JPEG yükler", !up.error, errText(up.error));

  const upsert = await a.storage.from("questions").upload(pathA, tinyJpeg, { contentType: "image/jpeg", upsert: true });
  check("A aynı dosyanın üzerine yazar (upsert)", !upsert.error, errText(upsert.error));

  const png = await a.storage.from("questions").upload(`${userA}/${randomUUID()}.jpg`, tinyJpeg, { contentType: "image/png" });
  check("PNG türü reddedilir", !!png.error, errText(png.error));

  const big = await a.storage
    .from("questions")
    .upload(`${userA}/${randomUUID()}.jpg`, Buffer.alloc(5 * 1024 * 1024 + 1), { contentType: "image/jpeg" });
  check("5 MB üstü dosya reddedilir", !!big.error, errText(big.error));

  const badName = await a.storage.from("questions").upload(`${userA}/foto.jpg`, tinyJpeg, { contentType: "image/jpeg" });
  check("Kural dışı dosya adı reddedilir", !!badName.error, errText(badName.error));

  const intoA = await b.storage.from("questions").upload(`${userA}/${randomUUID()}.jpg`, tinyJpeg, { contentType: "image/jpeg" });
  check("B, A'nın klasörüne yükleyemez", !!intoA.error, errText(intoA.error));

  const anonUp = await anon.storage.from("questions").upload(`${userA}/${randomUUID()}.jpg`, tinyJpeg, { contentType: "image/jpeg" });
  check("Ziyaretçi yükleyemez", !!anonUp.error, errText(anonUp.error));

  // Storage: read ----------------------------------------------------------------------
  const signed = await a.storage.from("questions").createSignedUrl(pathA, 60);
  let fetched = null;
  if (!signed.error) {
    const res = await fetch(signed.data.signedUrl);
    fetched = { status: res.status, bytes: (await res.arrayBuffer()).byteLength };
  }
  check(
    "A signed URL ile kendi görselini indirir",
    !signed.error && fetched?.status === 200 && fetched.bytes === tinyJpeg.length,
    signed.error ? errText(signed.error) : `HTTP ${fetched.status}, ${fetched.bytes} bayt`,
  );

  const signedB = await b.storage.from("questions").createSignedUrl(pathA, 60);
  check("B, A'nın görseline signed URL alamaz", !!signedB.error, errText(signedB.error));

  const listB = await b.storage.from("questions").list(userA);
  check("B, A'nın klasörünü listeleyemez", !listB.error && listB.data.length === 0, `${listB.data?.length ?? "?"} dosya`);

  // Questions ------------------------------------------------------------------------
  const ins = await a.from("questions").insert({
    id: qid,
    topic_id: "tyt-matematik-oran-ve-oranti",
    image_path: pathA,
    mistake_type: "islem_hatasi",
    next_review_at: turkeyDate(1),
  }).select("user_id, status, review_count, note");
  check(
    "A soru ekler (varsayılanlar doğru)",
    !ins.error && ins.data[0]?.user_id === userA && ins.data[0].status === "learning" &&
      ins.data[0].review_count === 0 && ins.data[0].note === null,
    errText(ins.error),
  );

  const qB = await b.from("questions").select("id").eq("id", qid);
  check("B, A'nın sorusunu göremez", !qB.error && qB.data.length === 0, `${qB.data?.length ?? "?"} satır`);

  const updB = await b.from("questions").update({ note: "x" }).eq("id", qid).select("id");
  check("B, A'nın sorusunu değiştiremez", !updB.error && updB.data.length === 0, `${updB.data?.length ?? "?"} satır`);

  const imgUpd = await a.from("questions").update({ image_path: `${userA}/${randomUUID()}.jpg` }).eq("id", qid);
  check("A, image_path'i değiştiremez", !!imgUpd.error, errText(imgUpd.error));

  const learned = await a.from("questions").update({ status: "learned", next_review_at: null }).eq("id", qid).select("status");
  check("A 'Öğrendim' der", !learned.error && learned.data[0]?.status === "learned", errText(learned.error));

  const anonQ = await anon.from("questions").select("id");
  check("Ziyaretçi soruları okuyamaz", !!anonQ.error, errText(anonQ.error));
} catch (e) {
  console.log(`\nDURDU: ${e.message}`);
} finally {
  // Cleanup: remove everything A may have created, even after a failure.
  if (userA) {
    const delQ = await a.from("questions").delete().eq("id", qid);
    const left = await a.storage.from("questions").list(userA);
    const files = (left.data ?? []).map((f) => `${userA}/${f.name}`);
    const delF = files.length ? await a.storage.from("questions").remove(files) : { error: null };
    const after = await a.storage.from("questions").list(userA);
    console.log(
      `\nTemizlik: soru silme ${delQ.error ? "HATA " + errText(delQ.error) : "tamam"}, ` +
        `dosya silme ${delF.error ? "HATA " + errText(delF.error) : "tamam"} ` +
        `(${files.length} dosya, kalan ${after.data?.length ?? "?"})`,
    );
  }
  await Promise.all([a.auth.signOut(), b.auth.signOut()]);

  const failed = results.filter((r) => !r.ok);
  console.log(`\nSonuç: ${results.length - failed.length}/${results.length} geçti.`);
  process.exitCode = failed.length ? 1 : 0;
}
