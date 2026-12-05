// Moodle Pins: a panel listing every enrolled course, grouped by semester code.
const BASE = "https://moodle.iut-tlse3.fr";

// Course codes look like "R3.05", "R4.01", "SAE 3.02". The digit after R/SAE is the semester.
const CODE_RE = /\b(?:R|SA[EÉ])\s?(\d)\.(\d+)/i;

function semesterOf(course) {
  const m = (course.fullname + " " + course.shortname).match(CODE_RE);
  return m ? Number(m[1]) : null;
}

// Everything the panel needs, read from storage in one go so the cached list can draw instantly.
// The popup is destroyed when it closes (and the side panel on every new page), so without this
// cache every open would start from zero.
const state = { pins: [], openGroups: {}, courses: null, sesskey: null };
const save = (key) => chrome.storage.local.set({ [key]: state[key] });

// The sesskey is Moodle's anti-CSRF token. The popup isn't a Moodle page, so it loads the
// dashboard (your login cookies go along thanks to host_permissions) and reads it from M.cfg.
// That page load is the slow part, so the key is cached and only refetched when Moodle rejects it.
async function freshSesskey() {
  const html = await (await fetch(`${BASE}/my/`)).text();
  const key = html.match(/"sesskey":"([^"]+)"/)?.[1];
  if (!key) throw new Error("Not logged in to Moodle. Log in at moodle.iut-tlse3.fr, then reopen this.");
  state.sesskey = key;
  save("sesskey");
  return key;
}

async function callCourseApi(sesskey) {
  const res = await fetch(`${BASE}/lib/ajax/service.php?sesskey=${sesskey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify([{
      index: 0,
      methodname: "core_course_get_enrolled_courses_by_timeline_classification",
      args: { classification: "all", limit: 0, offset: 0, sort: "fullname" },
    }]),
  });
  return (await res.json())[0];
}

async function fetchCourses() {
  let r = state.sesskey ? await callCourseApi(state.sesskey) : null;
  // An expired key (new login, logout) comes back as this exact error code; any other error is real.
  if (!r || r.exception?.errorcode === "invalidsesskey") r = await callCourseApi(await freshSesskey());
  if (r.error) throw new Error(r.exception?.message || "Moodle refused the course list.");
  return r.data.courses;
}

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

function render() {
  const { courses, pins, openGroups } = state;
  const body = document.querySelector(".mp-body");

  const togglePin = (id) => {
    state.pins = pins.includes(id) ? pins.filter((x) => x !== id) : [...pins, id];
    save("pins");
    render();
  };

  // Newest semester first; courses without a code go last in "Other".
  const groups = [["pinned", "Pinned", courses.filter((c) => pins.includes(c.id))]];
  const sems = [...new Set(courses.map(semesterOf).filter(Boolean))].sort((a, b) => b - a);
  for (const s of sems) groups.push([`s${s}`, `Semester ${s}`, courses.filter((c) => semesterOf(c) === s)]);
  groups.push(["other", "Other", courses.filter((c) => semesterOf(c) === null)]);

  const scroll = body.scrollTop; // a re-render (pin, refresh) shouldn't jump the list back to the top
  body.replaceChildren(...groups.filter(([, , list]) => list.length).map(([key, label, list]) => {
    const details = el("details", { class: "mp-group" },
      el("summary", {}, label, el("span", { class: "mp-count" }, String(list.length))),
      el("ul", {}, ...list.map((c) => courseRow(c, pins.includes(c.id), togglePin))));
    details.open = openGroups[key] ?? (key === "pinned" || key === `s${sems[0]}`);
    details.addEventListener("toggle", () => {
      state.openGroups = { ...state.openGroups, [key]: details.open };
      save("openGroups");
    });
    return details;
  }));
  body.scrollTop = scroll;
}

function showError(message) {
  const msg = el("p", { class: "mp-msg mp-err" }, message);
  // With a cached list, keep it and put the error on top, so you can still click your courses.
  if (state.courses) document.querySelector(".mp-body").prepend(msg);
  else document.querySelector(".mp-body").replaceChildren(msg);
}

// Links in a popup would open inside the popup, so send every link to a new tab instead.
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a) return;
  e.preventDefault();
  chrome.tabs.create({ url: a.href });
});

chrome.storage.local.get(Object.keys(state), async (saved) => {
  Object.assign(state, saved);
  if (state.courses) render(); // instant: last known list
  try {
    const courses = await fetchCourses();
    if (JSON.stringify(courses) === JSON.stringify(state.courses)) return; // nothing changed, don't redraw
    state.courses = courses;
    save("courses");
    render();
  } catch (e) {
    showError(e.message);
  }
});
