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

## Install (Chrome, Brave, Edge)

1. Download `moodle-pins-chrome-vX.Y.Z.zip` from the [latest release](../../releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped folder.
4. Log in to [moodle.iut-tlse3.fr](https://moodle.iut-tlse3.fr), then click the extension icon (pin it with the puzzle-piece menu).

Works in Chrome, Brave, Edge and other Chromium browsers.

## Install (Firefox)

If the release has a `moodle-pins-vX.Y.Z.xpi` file, click it in Firefox and confirm: that's the permanent install.

Without it, you can try the zip for one session (it's removed when Firefox restarts):

1. Download `moodle-pins-firefox-vX.Y.Z.zip` from the [latest release](../../releases/latest) and unzip it.
2. Open `about:debugging#/runtime/this-firefox` and click **Load Temporary Add-on…**, then pick `manifest.json`.
3. Click the extension icon. If it asks, click **Allow access to Moodle**.

Needs Firefox 142 or newer.

## Privacy

- Your password is never seen or stored: the extension uses the Moodle session you're already logged in with.
- It only talks to `moodle.iut-tlse3.fr`. No analytics, no other servers.
- Your course list, pins and settings stay in your browser's extension storage.
- Chrome warns that it can "read and change data on all websites": that's only so the side tab can appear on any page.
  It doesn't read those pages. Set the side tab to *Only on Moodle* or *Off* if you prefer.

## Only for IUT Toulouse

It works for **every student and teacher** at IUT Toulouse (Toulouse, Auch, Castres, Tarbes): it asks Moodle for the classes *you* are enrolled in, with your own login. It's built for `moodle.iut-tlse3.fr`. Another Moodle would need the address changed in `manifest.json` and `popup.js`.

## En français

**Tous tes cours Moodle de l'IUT de Toulouse dans un seul panneau, rangés par semestre, à un clic.**

Moodle Pins est une extension Chrome pour le Moodle de l'IUT de Toulouse (Université Toulouse III, Paul Sabatier ; sites de Toulouse, Auch, Castres et Tarbes). Elle marche pour tous les étudiants et enseignants : elle affiche les cours où *tu* es inscrit, avec ta propre connexion Moodle.

- **Rangés par semestre** : les codes des cours de BUT (`R3.05`, `SAE 4.01`…) décident du groupe (Semestre 3, Semestre 4…). Le reste va dans *Autres*.
- **Épingles** : mets une étoile sur un cours pour le garder en haut.
- **Notes en un clic** : *Notes* ouvre le résumé des notes du cours, *Relevé* ouvre le carnet de notes.
- **Instantané** : ta liste est gardée sur ton ordinateur et mise à jour en arrière-plan.
- **Onglet « Cours »** sur le bord droit de la page, ou l'icône de l'extension. Jamais sur les pages de quiz.
- **Français / English** : bouton dans l'en-tête du panneau.

**Installer** : télécharge `moodle-pins-chrome-vX.Y.Z.zip` depuis la [dernière version](../../releases/latest), décompresse-le, ouvre `chrome://extensions`, active le **Mode développeur**, clique sur **Charger l'extension non empaquetée** et choisis le dossier. Connecte-toi ensuite sur [moodle.iut-tlse3.fr](https://moodle.iut-tlse3.fr). Marche aussi sur Brave, Edge et les autres navigateurs Chromium.

**Vie privée** : ton mot de passe n'est jamais vu ni gardé. L'extension parle seulement à `moodle.iut-tlse3.fr`, sans statistiques ni autre serveur. Tes cours, épingles et réglages restent dans ton navigateur.

**Firefox** : voir [Install (Firefox)](#install-firefox) plus haut. Firefox 142 ou plus récent.

**Licence** : code source disponible (pas « open source »), sous [PolyForm Noncommercial 1.0.0](LICENSE). Gratuit pour utiliser, modifier et partager sans but commercial, en citant Adam Allouche ou ce dépôt. Pour gagner de l'argent avec, il faut d'abord une licence payante : [ouvre une issue](https://github.com/Allouche-Adam/moodle-pins/issues) intitulée « Commercial license ».

## License

Source available, not open source. Free to use, change and share for non-commercial purposes, as long as you credit Adam Allouche or link this repo: [PolyForm Noncommercial 1.0.0](LICENSE). Making money from it (selling it, or using it in something you sell) needs a paid license: [open an issue](https://github.com/Allouche-Adam/moodle-pins/issues) titled "Commercial license". Contributions welcome, see [CONTRIBUTING](CONTRIBUTING.md).
