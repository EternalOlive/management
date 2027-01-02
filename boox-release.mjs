import fs from "node:fs";
import {sign} from "node:crypto";
// Run in the repository root. Never commit the private key or a personal Boox HTML file.
// node boox-release.mjs extract ../app.html
// node boox-release.mjs publish ../app.html /private/path/to/boox-signing-private.pem
const [mode, file, keyPath] = process.argv.slice(2);
const dest = "boox-release.json";
const current = JSON.parse(fs.readFileSync(dest,"utf8"));
if (mode === "extract") {
  fs.writeFileSync(file,current.html,{flag:"wx"});
} else if (mode === "publish") {
  const html = fs.readFileSync(file,"utf8").replace(/\r\n/g,"\n");
  if (html.split("/*BOOX_LOCAL_DATA*/").length !== 2 || !html.includes("booxReady") ||
      /gh[pousr]_[a-zA-Z0-9]{10}|github_pat_|const (INITIAL_RECORDS|INITIAL_STATS|SESSIONS|DEFAULT_GITHUB_TOKEN)\s*=/.test(html))
    throw Error("Use the extracted code template without personal data.");
  const version = current.version+1;
  const signature = sign("sha256",Buffer.from(version+"\n"+html),{
    key:fs.readFileSync(keyPath),dsaEncoding:"ieee-p1363"
  }).toString("base64");
  fs.writeFileSync(dest,JSON.stringify({version,html,signature}));
} else throw Error("Use extract or publish.");
