# Moodle Pins

**All your IUT Toulouse Moodle classes in one panel, grouped by semester, one click away.**

Moodle is slow, and finding a class means scrolling through every course you were ever enrolled in.
Moodle Pins lists them all in a small panel, sorted by semester (R3.xx → Semester 3, R4.xx → Semester 4),
with a **Grades** button on each one and your favourites pinned at the top.

![Opening the panel from the side tab, browsing semesters](screenshots/demo.gif)

| English | Français |
|---|---|
| ![Panel in English](screenshots/panel-en.png) | ![Panneau en français](screenshots/panel-fr.png) |

*Screenshots use sample courses; the demo is a real IUT Toulouse account (course names only, no grades).*

## Features

- **Grouped by semester**: course codes like `R3.05` or `SAE 4.01` decide the group. Everything else goes to *Other*.
- **Pins**: star a class to keep it at the top.
- **Grades in one click**: *Grades* opens the course's grade overview; *Report* opens the gradebook report, for teachers who post grades there.
- **Opens instantly**: your list is saved locally and refreshed in the background.
- **Toolbar icon or side tab**: open it from the extension icon, or from the orange *Classes* tab on the right edge of the page.
  The side tab can be set to *every site*, *only Moodle* or *off* (bottom of the panel).
- **Never on quizzes**: the side tab doesn't appear on any page whose address contains "quiz".
- **English / Français**: switch with the button in the panel header.

## Install

1. Download `moodle-pins-vX.Y.Z.zip` from the [latest release](../../releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped folder.
4. Log in to [moodle.iut-tlse3.fr](https://moodle.iut-tlse3.fr), then click the extension icon (pin it with the puzzle-piece menu).

Works in Chrome, Brave, Edge and other Chromium browsers.

## Privacy

- Your password is never seen or stored: the extension uses the Moodle session you're already logged in with.
- It only talks to `moodle.iut-tlse3.fr`. No analytics, no other servers.
- Your course list, pins and settings stay in your browser's extension storage.
- Chrome warns that it can "read and change data on all websites": that's only so the side tab can appear on any page.
  It doesn't read those pages. Set the side tab to *Only on Moodle* or *Off* if you prefer.

## Only for IUT Toulouse

It's built for `moodle.iut-tlse3.fr`. Another Moodle would need the address changed in `manifest.json` and `popup.js`.

## License

Free to use, share and modify **for non-commercial purposes**. If you make money with it, you need a paid license from the author first.
See [LICENSE](LICENSE).
