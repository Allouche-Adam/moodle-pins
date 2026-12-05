# Decisions

## Fetch courses live from Moodle's own AJAX API (2026-12-05)
Chosen: call `core_course_get_enrolled_courses_by_timeline_classification` from the content script using the page's sesskey.
Why: always up to date, no scraping, no stored password. Rejected: hard-coding a list via moodle2pdf (goes stale every semester).
Affects: only works on logged-in Moodle pages; a clear error shows if the call fails, no fallback list.

## Semester = digit after R / SAE in the course name (2026-12-05)
"R3.05" → Semester 3, "SAE 4.01" → Semester 4. Anything without a code goes to "Other".
Affects: if IUT renames courses, grouping breaks visibly (everything lands in Other) rather than silently.
