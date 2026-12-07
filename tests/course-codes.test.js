// Checks that course names land in the right semester. Run: node tests/course-codes.test.js
// The regex is read out of popup.js, because popup.js needs a browser to run.
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "..", "popup.js"), "utf8");
const CODE_RE = eval(src.match(/const CODE_RE = (\/.*\/i);/)[1]);
const semester = (name) => Number(name.match(CODE_RE)?.[1]) || null;

const cases = {
  "R3.05 Programmation": 3, "R4.01 Architecture": 4,
  "R3.A01 Parcours A": 3, "R4.B.02 Parcours B": 4, "R3.a01 lower case": 3,
  "SAE 3.02 Projet": 3, "SAÉ 4.01 Dev": 4, "SAÉ3.01": 3, "sae4.01": 4,
  // Real names from the IUT Moodle: an "S" before the semester number.
  "S.A.É. S3.C.01 - Création et exploitation d'une base": 3, "S.A.É. S4.C.01 : Développement avec une base": 4,
  "SAE S3.01": 3,
  "S.A.E 3.02": 3, "S.A.É 4.01": 4, "S.A.É. 3.01 Projet": 3, "s.a.é 4.02": 4,
  // No course code: these must stay in "Other".
  "Module VSS": null, "Bibliothèque universitaire": null, "R&D 2024": null,
  "Salle R3": null, "Paris 3.05": null, "BUT3 SAE": null,
};

let failed = 0;
for (const [name, want] of Object.entries(cases)) {
  const got = semester(name);
  if (got !== want) { failed++; console.log(`FAIL "${name}": got ${got}, want ${want}`); }
}
console.log(failed ? `${failed} failed` : `all ${Object.keys(cases).length} passed`);
process.exit(failed ? 1 : 0);
