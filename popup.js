// Moodle Pins: a panel listing every enrolled course, grouped by semester code.
const BASE = "https://moodle.iut-tlse3.fr";

// The digit right after R or SAE is the semester. Teachers write the codes many ways:
// "R3.05", "R3.A01" / "R3.A.01" (letter = parcours), "SAE 3.02", "SAÉ3.02", "S.A.E 3.02", "S.A.É. 3.02",
// and SAÉs with an "S" before the semester: "S.A.É. S3.C.01".
const CODE_RE = /\b(?:R|S\.?\s?A\.?\s?[EÉé]\.?\s?S?)\s?(\d)\s?\.\s?(?:[A-Z]\.?)?\d+/i;

function semesterOf(course) {
  const m = (course.fullname + " " + course.shortname).match(CODE_RE);
  return m ? Number(m[1]) : null;
}

// Everything the panel needs, read from storage in one go so the cached list can draw instantly.
// The popup is destroyed when it closes (and the side panel on every new page), so without this
// cache every open would start from zero.
const state = { pins: [], openGroups: {}, courses: null, sesskey: null, tabMode: "everywhere",
  lang: "fr" }; // French until the user switches; the saved choice then wins

const STRINGS = {
  en: { title: "My classes", loading: "Loading…", pinned: "Pinned", semester: "Semester", other: "Other",
    done: "% done", grades: "Grades", gradesTip: "Grades (course overview)", report: "Report",
    reportTip: "Grades (gradebook report), some teachers use this one", pin: "Pin to top", unpin: "Unpin",
    loggedOut: "Not logged in to Moodle. Log in at moodle.iut-tlse3.fr, then reopen this.",
    refused: "Moodle refused the course list.", switchTo: "Passer en français",
    needAccess: "Moodle Pins needs permission to read your course list from moodle.iut-tlse3.fr.",
    allow: "Allow access to Moodle",
    tabLabel: "Side tab:", everywhere: "On every site", moodle: "Only on Moodle", off: "Off" },
  fr: { title: "Mes cours", loading: "Chargement…", pinned: "Épinglés", semester: "Semestre", other: "Autres",
    done: " % terminé", grades: "Notes", gradesTip: "Notes (vue du cours)", report: "Relevé",
    reportTip: "Notes (rapport du carnet de notes), certains profs utilisent celui-ci", pin: "Épingler en haut",
    unpin: "Désépingler", loggedOut: "Pas connecté à Moodle. Connecte-toi sur moodle.iut-tlse3.fr, puis rouvre ceci.",
    refused: "Moodle a refusé la liste des cours.", switchTo: "Switch to English",
    needAccess: "Moodle Pins a besoin d'une autorisation pour lire ta liste de cours sur moodle.iut-tlse3.fr.",
    allow: "Autoriser l'accès à Moodle",
    tabLabel: "Onglet latéral :", everywhere: "Sur tous les sites", moodle: "Seulement sur Moodle", off: "Désactivé" },
};
const t = (key) => STRINGS[state.lang][key];
if (window.top !== window) document.documentElement.classList.add("mp-in-frame"); // opened from the side tab
const save = (key) => chrome.storage.local.set({ [key]: state[key] });

// The sesskey is Moodle's anti-CSRF token. The popup isn't a Moodle page, so it loads the
// dashboard (your login cookies go along thanks to host_permissions) and reads it from M.cfg.
// That page load is the slow part, so the key is cached and only refetched when Moodle rejects it.
async function freshSesskey() {
  const html = await (await fetch(`${BASE}/my/`)).text();
  const key = html.match(/"sesskey":"([^"]+)"/)?.[1];
  if (!key) throw new Error(t("loggedOut"));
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
  if (r.error) throw new Error(r.exception?.message || t("refused"));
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
        c.progress != null ? `${Math.round(c.progress)}${t("done")}` : "")),
    el("div", { class: "mp-actions" },
      el("a", { class: "mp-btn", href: `${BASE}/course/user.php?mode=grade&id=${c.id}`, title: t("gradesTip") }, t("grades")),
      el("a", { class: "mp-btn mp-ghost", href: `${BASE}/grade/report/user/index.php?id=${c.id}`, title: t("reportTip") }, t("report")),
      el("button", { class: "mp-pin", title: pinned ? t("unpin") : t("pin"), "aria-pressed": String(pinned), onclick: () => onPin(c.id) }, pinned ? "★" : "☆")));
}

function render() {
  document.documentElement.lang = state.lang;
  document.querySelector("header strong").textContent = t("title");
  const toggle = document.querySelector(".mp-lang");
  toggle.textContent = state.lang === "fr" ? "EN" : "FR";
  toggle.title = t("switchTo");
  document.querySelector(".mp-tab-label").textContent = t("tabLabel") + " ";
  const mode = document.querySelector(".mp-tab-mode");
  for (const o of mode.options) o.textContent = t(o.value);
  mode.value = state.tabMode;
  const { courses, pins, openGroups } = state;
  const body = document.querySelector(".mp-body");
  if (!courses) return body.replaceChildren(el("p", { class: "mp-msg" }, t("loading")));

  const togglePin = (id) => {
    state.pins = pins.includes(id) ? pins.filter((x) => x !== id) : [...pins, id];
    save("pins");
    render();
  };

  // Newest semester first; courses without a code go last in "Other".
  const groups = [["pinned", t("pinned"), courses.filter((c) => pins.includes(c.id))]];
  const sems = [...new Set(courses.map(semesterOf).filter(Boolean))].sort((a, b) => b - a);
  for (const s of sems) groups.push([`s${s}`, `${t("semester")} ${s}`, courses.filter((c) => semesterOf(c) === s)]);
  groups.push(["other", t("other"), courses.filter((c) => semesterOf(c) === null)]);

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
  document.querySelector(".mp-lang").addEventListener("click", () => {
    state.lang = state.lang === "fr" ? "en" : "fr";
    save("lang"); // content.js listens for this to relabel the side tab
    render();
  });
  // content.js listens for "tabMode" and shows/hides the side tab on open pages right away.
  document.querySelector(".mp-tab-mode").addEventListener("change", (e) => {
    state.tabMode = e.target.value;
    save("tabMode");
  });
  render(); // instant: last known list (or "Loading…")
  // Chrome grants host_permissions at install; Firefox can leave them off (temporary add-ons, or the
  // user switched it off), and then every Moodle request fails. Ask instead of showing a vague error.
  const access = { origins: [`${BASE}/*`] };
  if (await chrome.permissions.contains(access)) return refresh();
  showAccessRequest(access);
});

async function refresh() {
  try {
    const courses = await fetchCourses();
    if (JSON.stringify(courses) === JSON.stringify(state.courses)) return; // nothing changed, don't redraw
    state.courses = courses;
    save("courses");
    render();
  } catch (e) {
    showError(e.message);
  }
}

function showAccessRequest(access) {
  const box = el("div", { class: "mp-msg" }, el("p", {}, t("needAccess")),
    // permissions.request only works from a click, so it can't be called automatically.
    el("button", { class: "mp-btn", onclick: async () => {
      if (!(await chrome.permissions.request(access))) return;
      box.remove();
      refresh();
    } }, t("allow")));
  // Like showError: keep a cached list clickable, but don't leave "Loading…" under the button.
  const body = document.querySelector(".mp-body");
  if (state.courses) body.prepend(box);
  else body.replaceChildren(box);
}
