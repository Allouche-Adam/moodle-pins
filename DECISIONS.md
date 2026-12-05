# Decisions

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

## Semester = digit after R / SAE in the course name (2026-12-05)
"R3.05" → Semester 3, "SAE 4.01" → Semester 4. Anything without a code goes to "Other".
Affects: if IUT renames courses, grouping breaks visibly (everything lands in Other) rather than silently.
