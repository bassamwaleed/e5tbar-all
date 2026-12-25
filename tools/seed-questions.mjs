// رفع الأسئلة لمجموعة questions في فايربيز (Admin SDK)
// محليًا على المحاكي:
//   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 GCLOUD_PROJECT=demo-basmagia node tools/seed-questions.mjs data/questions.y1_law.json y1_law
// على المشروع الحقيقي (بعد موافقة بسام):
//   FIREBASE_SERVICE_ACCOUNT="$(cat service-account.json)" node tools/seed-questions.mjs data/questions.y1_law.json y1_law
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { db } = require("../lib/store.js");

const [dataPath, subject] = process.argv.slice(2);
if (!dataPath || !subject) {
  console.error("usage: node tools/seed-questions.mjs <questions.json> <subject-key>");
  process.exit(1);
}

const data = JSON.parse(readFileSync(dataPath, "utf8"));
const store = db();
let written = 0;

for (const mode of Object.keys(data)) {
  for (const q of data[mode]) {
    const id = `${subject}_${mode}_${q.order}`;
    await store.collection("questions").doc(id).set({
      subject,
      mode,
      order: q.order,
      text: q.text,
      options: q.options,
      answer: q.answer,
      updatedAt: Date.now()
    });
    written++;
  }
}

console.log(`اترفع ${written} سؤال لمجموعة questions (${subject})`);
process.exit(0);
