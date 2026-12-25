// توكن موقّع للاختبار: بيربط الأسئلة اللي الطالب شافها بالتصحيح اللي بيطلبه
const crypto = require("crypto");

const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;   // ساعتين

// لو QUESTION_TOKEN_SECRET متظبط على فيرسل بنستخدمه، وإلا سر ثابت داخل الدالة
function secret() {
  const s = process.env.QUESTION_TOKEN_SECRET;
  if (s && s.length >= 16) return s;
  return "e5tbar-question-token-v1-do-not-share";
}

function b64url(input) {
  return Buffer.from(input).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(str) {
  return Buffer.from(String(str).replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

function sign(payload) {
  const body = b64url(JSON.stringify(payload));
  const mac = b64url(crypto.createHmac("sha256", secret()).update(body).digest());
  return body + "." + mac;
}

function verify(token) {
  if (typeof token !== "string" || token.indexOf(".") === -1) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const body = parts[0];
  const mac = parts[1];
  const expected = b64url(crypto.createHmac("sha256", secret()).update(body).digest());
  if (mac.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
  let payload;
  try {
    payload = JSON.parse(fromB64url(body).toString("utf8"));
  } catch (e) {
    return null;
  }
  if (!payload || typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
  return payload;
}

function newToken(subject, mode) {
  const now = Date.now();
  return sign({ sub: subject, mode, iat: now, exp: now + TOKEN_TTL_MS, nonce: crypto.randomBytes(8).toString("hex") });
}

module.exports = { sign, verify, newToken };
