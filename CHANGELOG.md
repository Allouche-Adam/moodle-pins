# Changelog

## 1.7.3 (2026-12-07)
- Fixed: the *Notes* / *Grades* button opened a Moodle error ("missing parameter (user)"). It now opens the gradebook report, which worked; the separate *Relevé* / *Report* button is gone.

## 1.7.2 (2026-12-07)
- Fixed: SAÉs named with an "S" before the semester ("S.A.É. S3.C.01", "S.A.É. S4.C.01") landed in "Other". They now go to Semester 3 / 4.
- French is now the default language for the panel and the side tab (was: the browser's language). English is one click away.

## 1.7.1 (2026-12-07)
- Fixed: courses written "S.A.E 3.02", "S.A.É. 4.01" or "R3.A01" (parcours letter) landed in "Other". They now go to their semester.
- Added tests/course-codes.test.js (`node tests/course-codes.test.js`).

## 1.7.0 (2026-12-07)
- Firefox support: Firefox add-on ID and "no data collected" statement in the manifest (passes Mozilla's `web-ext lint`, 0 warnings). Needs Firefox 142+.
- If the browser hasn't granted access to Moodle (Firefox can leave it off), the panel shows an "Allow access to Moodle" button instead of failing.
- License is now PolyForm Noncommercial 1.0.0, with CONTRIBUTING.md.
- Separate Chrome and Firefox zips, built by `build.py`.
- Fixed: Mozilla rejected the zip ("Invalid file name in archive: icons\icon128.png") because Windows PowerShell's Compress-Archive writes backslash paths. build.py writes "/" paths.

## Unreleased
- README: French section; says it works for every IUT Toulouse student and teacher.
- README: demo GIF of the panel (screenshots/demo.gif, 800 px, 15 fps, 6.8 MB).

## 1.6.1 (2026-12-05)
- Fixed: the toolbar panel showed two scrollbars (page + list). Only the list scrolls now.
- README with sample screenshots, non-commercial license.

## 1.6.0 (2026-12-05)
- "Side tab" setting in the panel footer: on every site (default), only on Moodle, or off. Applies live to open tabs.
- Fixed: the side tab could crash if saved settings were read before the panel frame variable existed.

## 1.5.0 (2026-12-05)
- French / English switch (FR/EN button in the panel header). First open follows the browser language; the choice is saved and the side tab relabels too (Cours / Classes).

## 1.4.2 (2026-12-05)
- The Classes tab stays off any page whose URL contains "quiz", on any site (was: Moodle /mod/quiz/ only).

## 1.4.1 (2026-12-05)
- The Classes tab no longer appears on Moodle quiz pages (/mod/quiz/...).

## 1.4.0 (2026-12-05)
- Opens instantly: the course list is cached and refreshed quietly in the background.
- The Moodle session key is cached too, so opening no longer loads the whole dashboard; it is refetched only when Moodle says it expired.
- Pinning keeps your scroll position; the list only redraws when something changed.
- If Moodle can't be reached, the cached list stays clickable with the error on top.

## 1.3.0 (2026-12-05)
- "Classes" tab on the right edge of every website (mid-height, clear of menus and corner buttons), opening the same list as the toolbar popup.

## 1.2.0 (2026-12-05)
- Toolbar and extensions-page icon (orange bookmark over a list).

## 1.1.0 (2026-12-05)
- The class list now opens from the toolbar icon (popup) instead of a floating button on Moodle pages.
- Links open in a new tab.

## 1.0.0 (2026-12-05)
- First version: floating "Classes" button on Moodle, panel with Pinned / Semester N / Other groups,
  Grades + Report buttons per course, pins and open groups saved locally.
