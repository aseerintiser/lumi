// Stops a key from reaching GitHub. Prints the file and line, never the key itself.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const shapes = {
  "Google or Gemini key": /AIza[\w-]{30,}/,
  "Groq key": /gsk_\w{20,}/,
  "Vercel or GitHub token": /\b(?:vc[a-z]_|gh[opsu]_|github_pat_)\w{20,}/,
  "Database address with a password": /postgres(?:ql)?:\/\/[^\s:/]+:[^\s@]+@/,
  "Private key": /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
};

const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" })
  .split("\0")
  .filter((file) => file && !/\.(png|jpe?g|webp|ico|woff2?|mp4)$/i.test(file));

let found = 0;
for (const file of files) {
  readFileSync(file, "utf8").split("\n").forEach((line, index) => {
    for (const [name, shape] of Object.entries(shapes)) {
      if (!shape.test(line)) continue;
      console.error(`${name} in ${file}, line ${index + 1}`);
      found += 1;
    }
  });
}

if (found) process.exit(1);
console.log(`No keys in ${files.length} files.`);
