import fs from "fs";
import { execSync } from "child_process";

const tmp = process.env.TEMP || "/tmp";
execSync(`curl.exe -sS "http://127.0.0.1:3000/login/admin?error=1" -o "${tmp}/se-login.html"`);
execSync(`curl.exe -sS "http://127.0.0.1:3000/login" -o "${tmp}/se-choice.html"`);
execSync(`curl.exe -sS "http://127.0.0.1:3000/login/worker?error=1" -o "${tmp}/se-worker.html"`);

const a = fs.readFileSync(`${tmp}/se-login.html`, "utf8");
const c = fs.readFileSync(`${tmp}/se-choice.html`, "utf8");
const w = fs.readFileSync(`${tmp}/se-worker.html`, "utf8");

const attrs = (html) => [...html.matchAll(/href="([^"]+)"|action="([^"]+)"/g)].map((m) => m[1] || m[2]);

console.log(
  JSON.stringify(
    {
      adminErrorBanner: /auth-error/.test(a),
      adminErrorText: (a.match(/class="auth-error"[^>]*>([^<]+)/) || [])[1] || null,
      workerErrorBanner: /auth-error/.test(w),
      adminAttrs: attrs(a),
      choiceAttrs: attrs(c),
      workerAttrs: attrs(w),
    },
    null,
    2
  )
);
