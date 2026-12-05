// Moodle Pins: a panel listing every enrolled course, grouped by semester code.
const BASE = "https://moodle.iut-tlse3.fr";
const PIN_KEY = "pins";
const OPEN_KEY = "openGroups";

// Course codes look like "R3.05", "R4.01", "SAE 3.02". The digit after R/SAE is the semester.
const CODE_RE = /\b(?:R|SA[EÉ])\s?(\d)\.(\d+)/i;

function semesterOf(course) {
  const m = (course.fullname + " " + course.shortname).match(CODE_RE);
  return m ? Number(m[1]) : null;
}

// The sesskey is Moodle's anti-CSRF token. The popup isn't a Moodle page, so it loads the
// dashboard (your login cookies go along thanks to host_permissions) and reads it from M.cfg.
async function findSesskey() {
  const html = await (await fetch(`${BASE}/my/`)).text();
  return html.match(/"sesskey":"([^"]+)"/)?.[1] ?? null;
}

async function fetchCourses() {
  const sesskey = await findSesskey();
  if (!sesskey) throw new Error("Not logged in to Moodle. Log in at moodle.iut-tlse3.fr, then reopen this.");
  const res = await fetch(`${BASE}/lib/ajax/service.php?sesskey=${sesskey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify([{
      index: 0,
      methodname: "core_course_get_enrolled_courses_by_timeline_classification",
      args: { classification: "all", limit: 0, offset: 0, sort: "fullname" },
    }]),
  });
  const [r] = await res.json();
  if (r.error) throw new Error(r.exception?.message || "Moodle refused the course list.");
  return r.data.courses;
}

const store = {
  get: (k, d) => new Promise((ok) => chrome.storage.local.get(k, (v) => ok(v[k] ?? d))),
  set: (k, v) => chrome.storage.local.set({ [k]: v }),
};

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  n.append(...kids.filter(Boolean));
  return n;
}

function courseRow(c, pinned, onPin) {
  const sem = semesterOf(c);
  return el("li", { class: "mp-row" + (pinned ? " mp-pinned" : "") },
    el("a", { class: "mp-cover", href: c.viewurl, style: `background-image:url("${c.courseimage}")` }),
    el("div", { class: "mp-info" },
      el("a", { class: "mp-title", href: c.viewurl }, c.fullname),
      el("div", { class: "mp-meta" },
        sem ? el("span", { class: "mp-tag" }, `S${sem}`) : null,
        c.progress != null ? `${Math.round(c.progress)}% done` : "")),
    el("div", { class: "mp-actions" },
      el("a", { class: "mp-btn", href: `${BASE}/course/user.php?mode=grade&id=${c.id}`, title: "Grades (course overview)" }, "Grades"),
      el("a", { class: "mp-btn mp-ghost", href: `${BASE}/grade/report/user/index.php?id=${c.id}`, title: "Grades (gradebook report), some teachers use this one" }, "Report"),
      el("button", { class: "mp-pin", title: pinned ? "Unpin" : "Pin to top", "aria-pressed": String(pinned), onclick: () => onPin(c.id) }, pinned ? "★" : "☆")));
}

async function render(courses) {
  const pins = await store.get(PIN_KEY, []);
  const open = await store.get(OPEN_KEY, { pinned: true });
  const body = document.querySelector(".mp-body");
  body.replaceChildren();

  const togglePin = async (id) => {
    const p = await store.get(PIN_KEY, []);
    store.set(PIN_KEY, p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
    render(courses);
  };

  // Newest semester first; courses without a code go last in "Other".
  const groups = [["pinned", "Pinned", courses.filter((c) => pins.includes(c.id))]];
  const sems = [...new Set(courses.map(semesterOf).filter(Boolean))].sort((a, b) => b - a);
  for (const s of sems) groups.push([`s${s}`, `Semester ${s}`, courses.filter((c) => semesterOf(c) === s)]);
  groups.push(["other", "Other", courses.filter((c) => semesterOf(c) === null)]);

  for (const [key, label, list] of groups) {
    if (!list.length) continue;
    const isOpen = open[key] ?? key === `s${sems[0]}`; // newest semester opens by default
    const details = el("details", { class: "mp-group" },
      el("summary", {}, label, el("span", { class: "mp-count" }, String(list.length))),
      el("ul", {}, ...list.map((c) => courseRow(c, pins.includes(c.id), togglePin))));
    details.open = isOpen;
    details.addEventListener("toggle", async () => {
      const o = await store.get(OPEN_KEY, {});
      store.set(OPEN_KEY, { ...o, [key]: details.open });
    });
    body.append(details);
  }
}

// Links in a popup would open inside the popup, so send every link to a new tab instead.
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a) return;
  e.preventDefault();
  chrome.tabs.create({ url: a.href });
});

fetchCourses().then(render).catch((e) => {
  document.querySelector(".mp-body").replaceChildren(el("p", { class: "mp-msg mp-err" }, e.message));
});
