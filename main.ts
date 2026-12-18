// Bulk IBAN checksum validator: one answer line per input line.
// Revision: validation order re-checked against the brief examples;
// the mod-97 walk handles letters as two digits without building strings.
// Spaces are removed and the rest upper-cased; a line whose first two
// characters are not both A-Z answers "XX INVALID".  Otherwise it is
// valid when it is 15-34 characters, matches /^[A-Z]{2}\d{2}[A-Z0-9]+$/,
// and the rearranged number (first four characters moved to the end,
// letters A-Z read as 10-35) is 1 mod 97.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function check(raw: string): string {
  let s = "";
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (c !== " ") s += c.toUpperCase();
  }
  const a = s.charCodeAt(0);
  const b = s.charCodeAt(1);
  const isLetter = (x: number) => x >= 65 && x <= 90;
  if (!isLetter(a) || !isLetter(b)) return "XX INVALID";
  const n = s.length;
  const cc = s.slice(0, 2);
  if (n < 15 || n > 34) return cc + " INVALID";
  const d0 = s.charCodeAt(2);
  const d1 = s.charCodeAt(3);
  if (d0 < 48 || d0 > 57 || d1 < 48 || d1 > 57) return cc + " INVALID";
  // Incremental remainder: no big integers, no rearranged copy.
  let rem = 0;
  // Walk the rearranged string: positions 4..n-1, then 0..3.
  for (let k = 0; k < n; k++) {
    const code = s.charCodeAt(k < n - 4 ? k + 4 : k - (n - 4));
    if (code >= 48 && code <= 57) {
      rem = (rem * 10 + (code - 48)) % 97;
    } else if (code >= 65 && code <= 90) {
      const v = code - 55; // A -> 10 ... Z -> 35, always two digits
      rem = (rem * 100 + v) % 97;
    } else {
      return cc + " INVALID";
    }
  }
  return cc + (rem === 1 ? " VALID" : " INVALID");
}

const name = readdirSync("/input")[0];
const text = readFileSync(join("/input", name), "utf8");
const lines = text.split("\n");
if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
const out = lines.map(check).join("\n") + "\n";
mkdirSync("/output", { recursive: true });
const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
writeFileSync(join("/output", outName), out);
