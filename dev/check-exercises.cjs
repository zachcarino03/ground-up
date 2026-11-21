// Dev-only: proves every exercise's checks work.
// For each exercise with a solution in dev/solutions.cjs:
//   - the solution must pass all checks
//   - the starter code alone must NOT pass
// Run with the course server running:  node dev/check-exercises.cjs
// Needs Playwright (not a course dependency).
const { chromium } = require("playwright");
const SOL = require("./solutions.cjs");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.goto(process.env.URL || "http://localhost:3000/");
  await p.waitForTimeout(1500);
  const report = await p.evaluate(async SOL => {
    const out = { checked: 0, missing: [], bad: [] };
    for (const l of LESSONS) {
      for (const ex of exercisesOf(l)) {
        if (ex.main || ex.key.includes("#w")) continue; // warm-ups and challenges are checked elsewhere
        const sol = SOL[ex.key];
        if (sol === undefined) { out.missing.push(ex.key); continue; }
        const pass = async code => {
          if (l.type === "sql") {
            const { db, res, error } = await runSql(l, code);
            if (error) return "SQL error: " + error.message;
            for (const t of ex.tests) { const r = new Function("res", "db", "code", t.fn)(res, db, code); if (r !== true) return t.desc + ": " + r; }
            return true;
          }
          if (l.type === "web") {
            const f = document.createElement("iframe");
            f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms");
            document.body.appendChild(f);
            await loadFrame(f, code);
            await new Promise(r => setTimeout(r, ex.wait || l.wait || 300));
            const AF = Object.getPrototypeOf(async function () {}).constructor;
            const errsIn = (f.contentWindow.__errors || []).slice();
            let res = true;
            if (errsIn.length) res = "page error: " + errsIn[0];
            else for (const t of ex.tests) {
              let r; try { r = await new AF("doc", "win", "logs", "code", t.fn)(f.contentDocument, f.contentWindow, f.contentWindow.__logs || [], code); } catch (e) { r = e.message; }
              if (r !== true) { res = t.desc + ": " + r; break; }
            }
            f.remove();
            return res;
          }
          const r = await runCode(code, ex);
          if (r.error) return r.error.name + ": " + r.error.message;
          const bad = r.results.findIndex(x => !x.ok);
          return bad < 0 ? true : ex.tests[bad].desc + ": " + r.results[bad].msg;
        };
        out.checked++;
        const s = await pass(sol);
        if (s !== true) out.bad.push(ex.key + " SOLUTION FAILS -> " + s);
        const st = await pass(ex.starter || "");
        if (st === true) out.bad.push(ex.key + " STARTER ALREADY PASSES");
      }
    }
    return out;
  }, SOL);
  console.log("checked:", report.checked);
  if (report.missing.length) console.log("no solution yet:", report.missing.length, report.missing.slice(0, 12).join(", "));
  console.log(report.bad.length ? "PROBLEMS:\n  " + report.bad.join("\n  ") : "all good");
  console.log("page errors:", errs);
  await b.close();
  process.exit(report.bad.length || errs.length ? 1 : 0);
})();
