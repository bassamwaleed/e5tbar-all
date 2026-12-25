// استخراج بنك أسئلة مادة من نسخة قديمة من صفحتها (اللي فيها الإجابات)
// الاستخدام: node tools/extract-questions.mjs <git-rev> <year1/law.html> <data/questions.y1_law.json>
// الناتج فيه الإجابات الصح — بيتحفظ في data/ وده مستبعد من الجيت (gitignored).
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const [rev, page, outPath] = process.argv.slice(2);
if (!rev || !page || !outPath) {
  console.error("usage: node tools/extract-questions.mjs <git-rev> <page.html> <out.json>");
  process.exit(1);
}

const html = execFileSync("git", ["show", `${rev}:${page}`], { encoding: "utf8" });
const start = html.indexOf("const banks = {");
if (start === -1) {
  console.error("مفيش banks في النسخة دي");
  process.exit(1);
}
const objStart = html.indexOf("{", start);
let depth = 0;
let objEnd = -1;
for (let i = objStart; i < html.length; i++) {
  const ch = html[i];
  if (ch === "{") depth++;
  else if (ch === "}") {
    depth--;
    if (depth === 0) { objEnd = i + 1; break; }
  }
}
if (objEnd === -1) {
  console.error("مش قادر أحدد نهاية banks");
  process.exit(1);
}

const literal = html.slice(objStart, objEnd);
const banks = new Function("return (" + literal + ")")();

const payload = {};
for (const mode of Object.keys(banks)) {
  payload[mode] = banks[mode].map((q, i) => ({
    order: i + 1,
    text: q.t,
    options: q.o,
    answer: q.a
  }));
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(payload, null, 1), "utf8");
const counts = Object.keys(payload).map((m) => `${m}: ${payload[m].length}`).join(", ");
console.log(`اتحفظ ${outPath} (${counts})`);
