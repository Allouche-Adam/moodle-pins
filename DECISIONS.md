# Decisions

## One grades button: the gradebook report (2026-12-07)
Chosen: *Notes* links to grade/report/user/index.php?id=COURSE.
Why: course/user.php?mode=grade needs &user=ID and errors without it (tested on the real Moodle). Rejected: putting the user ID
in the link (would need reading it from Moodle, and the report already shows the same grades).

## French by default (2026-12-07)
Chosen: the panel and side tab start in French; the FR/EN choice is saved and wins after that.
Why: every user is at IUT Toulouse. Rejected: following the browser language (many students run their browser in English).

## Two release zips from one source, built by build.py (2026-12-07)
Chosen: `python build.py` writes moodle-pins-chrome-vX.zip (manifest without `browser_specific_settings`) and
moodle-pins-firefox-vX.zip (full manifest), with "/" paths inside.
Why: Mozilla rejects backslash paths from Compress-Archive, and Chrome warns about the Firefox-only key.
Rejected: one shared zip (Chrome warning, confusing for friends); Compress-Archive (broken paths).
Affects: always build releases with build.py.

## One codebase for Chrome and Firefox (2026-12-07)
Chosen: same files for both; `browser_specific_settings.gecko` (ignored by Chrome with a harmless warning), `chrome.*` APIs (Firefox supports them).
Firefox distribution: Mozilla-signed unlisted .xpi, uploaded by the author on addons.mozilla.org.
Why: no second copy to maintain. Rejected: a separate Firefox build step.
Access check: the panel asks for the Moodle permission with a button, since Firefox may not grant host_permissions at install.
Unverified: whether the side-tab iframe on non-Moodle sites gets Moodle cookies in Firefox (Total Cookie Protection may partition them). The toolbar popup is unaffected.

## PolyForm Noncommercial 1.0.0 replaces the custom license (2026-12-07)
Chosen: the official PolyForm Noncommercial text, unchanged, plus two `Required Notice:` lines (copyright + paid
commercial license via issues), and CONTRIBUTING.md (contributors let the author relicense their code).
Why: author's standard for every public project; a vetted license text instead of a homemade one.
Rejected: keeping the short custom license from 1.6.1 (reverses that decision below).
Affects: README calls it "source available"; the zip ships LICENSE.

## README demo GIF from a real account (2026-12-05)
Chosen: the demo GIF is a recording of the author's real Moodle (course names, "0 % terminé", notification counts, browser toolbar), shrunk from 120 MB to 6.8 MB.
Why: a real recording shows the panel working; course names are the public IUT curriculum and no grades are visible.
Rejected: re-recording with sample courses (the screenshots still use them).
Affects: narrows "screenshots use sample courses" in the license entry below to the still screenshots.

## Public repo, custom non-commercial license (2026-12-05)
Chosen: a short plain-English license: free for non-commercial use, paid license needed to make money from it.
Why: author's terms. Rejected: MIT (allows selling), PolyForm Noncommercial (fits, but has no "pay me" path stated and is long).
Affects: not an OSI "open source" license; screenshots use sample courses so no personal data is published.

## Side tab setting: everywhere / Moodle only / off (2026-12-05)
Chosen: a select in the panel footer, stored as "tabMode"; content.js hides its host element to match.
Why: some people only want it on Moodle. Default stays "everywhere" so current users see no change.
Rejected: removing `<all_urls>` for Moodle-only users (permissions can't change per user without a reinstall).
Affects: the script still loads on every site (hidden), so Chrome's "all websites" warning remains.

## No Classes tab on any URL containing "quiz" (2026-12-05)
Chosen: `exclude_globs` "*quiz*" (plus Quiz/QUIZ, globs are case-sensitive), so the script never loads there.
Why: user wants nothing of the extension on quiz pages, any site. Rejected: Moodle-only /mod/quiz/ rule (too narrow).
Affects: also hides it on unrelated pages with "quiz" anywhere in the URL (accepted). The toolbar popup can't be hidden per page.

## Show the cached list first, refresh in the background (2026-12-05)
Chosen: courses, sesskey, pins and open groups live in chrome.storage.local; the panel draws from it, then fetches.
Why: the popup is destroyed on close and the side panel on every page change, so each open was a cold start.
Rejected: keeping a background service worker alive (MV3 kills it anyway).
Risk, stated: a course you just joined appears a second later, after the refresh. Errors still show, above the cached list.
The sesskey retry fires only on Moodle's exact `invalidsesskey` error code, not on any failure.

## Floating button everywhere, panel = popup.html in an iframe (2026-12-05)
Chosen: a content script on all sites adds a button; clicking it shows popup.html in an iframe. Toolbar popup kept.
Why: user wanted the list one click away on any page. One UI file serves both, and the iframe runs as an
extension page, so it can reach Moodle with your cookies from any site (a plain content script could not).
Rejected: copying the panel into the content script (two copies to keep in sync).
Affects: reverses part of "Toolbar popup instead of on-page button" below. Chrome now warns the extension
can "read and change data on all websites" because of `<all_urls>`. The iframe is created on first click only.

## Toolbar popup instead of an on-page button (2026-12-05)
Chosen: `action.default_popup`; the popup loads /my/ to read the sesskey, then calls the course API.
Why: the user didn't want a button covering Moodle. Rejected: keeping the floating button.
Affects: needs `host_permissions` so login cookies go along; replaces "only works on logged-in Moodle pages" below: it now works from any tab while logged in.

## Fetch courses live from Moodle's own AJAX API (2026-12-05)
Chosen: call `core_course_get_enrolled_courses_by_timeline_classification` from the content script using the page's sesskey.
Why: always up to date, no scraping, no stored password. Rejected: hard-coding a list via moodle2pdf (goes stale every semester).
Affects: only works on logged-in Moodle pages; a clear error shows if the call fails, no fallback list.

## Semester = digit after R / SAE in the course name (2026-12-05, widened 2026-12-07)
"R3.05" → Semester 3, "SAE 4.01" → Semester 4. Anything without a code goes to "Other".
Widened to accept SAÉ / S.A.E / S.A.É (dots and spaces optional) and a parcours letter ("R3.A01"); examples in tests/course-codes.test.js.
Affects: if IUT renames courses, grouping breaks visibly (everything lands in Other) rather than silently.
