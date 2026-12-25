// POST /api/grade  { token, subject, mode, id, choice }
// بيصحح إجابة واحدة على السيرفر. الإجابة الصح مش موجودة في الصفحة.
const { getQuestions } = require("../lib/store");
const { verify } = require("../lib/token");

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch (e) { return {}; }
  }
  return req.body;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { error: "الطريقة غير مسموحة" });

  const body = readBody(req);
  const payload = verify(body.token);
  if (!payload) return send(res, 401, { error: "جلسة الاختبار انتهت، حدّث الصفحة وابدأ من جديد" });
  if (payload.sub !== body.subject || payload.mode !== body.mode) {
    return send(res, 403, { error: "التوكن مش مطابق للاختبار الحالي" });
  }

  const id = Number(body.id);
  const choice = Number(body.choice);
  if (!Number.isInteger(id) || !Number.isInteger(choice) || choice < 0) {
    return send(res, 400, { error: "طلب غير صالح" });
  }

  try {
    const bank = await getQuestions(payload.sub);
    const q = ((bank && bank[payload.mode]) || []).find((x) => Number(x.order) === id);
    if (!q) return send(res, 404, { error: "السؤال مش موجود" });
    if (choice >= (q.options || []).length) return send(res, 400, { error: "اختيار غير صالح" });
    return send(res, 200, { id, correct: choice === Number(q.answer), answer: Number(q.answer) });
  } catch (err) {
    return send(res, 500, { error: "تعذر تصحيح الإجابة، جرّب تاني" });
  }
};
