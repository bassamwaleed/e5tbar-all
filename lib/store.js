// مصدر الأسئلة للسيرفر
// 1) لو فيه FIREBASE_SERVICE_ACCOUNT (مفتاح خدمة على فيرسل) → فايربيز (الأفضل: الأسئلة مش في الريبو)
// 2) غير كده → ملف بيانات محلي جوه الدالة نفسها (api/_data) — الإجابات مش في صفحة الطالب
const path = require("path");
const fs = require("fs");

let cached = null;

function loadLocal(subject) {
  const file = path.join(__dirname, "..", "api", "_data", `questions.${subject}.json`);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

async function getQuestions(subject) {
  if (cached && cached[subject]) return cached[subject];

  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const admin = require("firebase-admin");
    if (!admin.apps.length) {
      const creds = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
      admin.initializeApp({ credential: admin.credential.cert(creds), projectId: creds.project_id });
    }
    const snap = await admin.firestore().collection("questions").where("subject", "==", subject).get();
    const out = {};
    snap.forEach((d) => {
      const q = d.data();
      if (!q || !q.mode) return;
      (out[q.mode] = out[q.mode] || []).push({ order: q.order, text: q.text, options: q.options, answer: q.answer });
    });
    cached = cached || {};
    cached[subject] = out;
    return out;
  }

  const local = loadLocal(subject);
  cached = cached || {};
  cached[subject] = local;
  return local;
}

module.exports = { getQuestions };
