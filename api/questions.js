// GET /api/questions?subject=y1_law&mode=mcq
// بيرجع الأسئلة بدون الإجابة الصح + توكن موقّع للتصحيح
const { getQuestions } = require("../lib/store");
const { newToken } = require("../lib/token");

const SUBJECTS = { y1_law: "مبادئ القانون" };
const MODES = ["mcq", "tf"];

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

module.exports = async (req, res) => {
  if (req.method !== "GET") return send(res, 405, { error: "الطريقة غير مسموحة" });

  const subject = String((req.query && req.query.subject) || "");
  const mode = String((req.query && req.query.mode) || "mcq");

  if (!SUBJECTS[subject]) return send(res, 404, { error: "المادة دي لسه مش متاحة على السيرفر" });
  if (MODES.indexOf(mode) === -1) return send(res, 400, { error: "نوع الأسئلة غير معروف" });

  try {
    const bank = await getQuestions(subject);
    const list = (bank && bank[mode]) || [];
    if (!list.length) return send(res, 404, { error: "مفيش أسئلة متاحة دلوقتي" });
    const questions = list
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((q) => ({ id: q.order, t: q.text, o: q.options }));
    return send(res, 200, { subject, mode, questions, token: newToken(subject, mode) });
  } catch (err) {
    return send(res, 500, { error: "تعذر تحميل الأسئلة، جرّب تاني" });
  }
};
