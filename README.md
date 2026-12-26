# Us

A small private app for staying close when you live far apart: a weekly question, a way to say what you need, projects, and savings goals. It belongs to everyone who uses it.

This repository holds only the app itself. Nothing personal is in it. Names, questions, ideas and everything people write live in a private database and only reach a phone after signing in. Keep names out of this repository, commit messages included. Private notes are locked on the phone with a key that only that person's password opens.

## How it is made

Plain HTML, CSS and JavaScript with no build step.

| File | What it does |
| --- | --- |
| `index.html`, `app.css` | The page and its look |
| `js/app.js` | Puts the screens on the page and handles every tap |
| `js/screens.js` | What each screen says |
| `js/private.js` | Private goals: a page for one person alone, which never sends anything to anyone else |
| `js/claude.js` | Showing the other one what you made and learned with Claude |
| `js/both.js` | What both are up to, side by side, with a place to write back. The address with `#both` at the end opens it. Some of the words there are put in by `bigbro.show_work` in the database, a few at most, and a change to them never shows as something new |
| `js/quick.js` | A round of taps that both do and that opens when both are done. Its questions come from the database (`quick` in the texts) |
| `js/guide.js` | The guide, and the card that says what is new |
| `js/scenes.js` | The beads, the turning objects, the cards |
| `js/store.js` | Keeps a copy on the phone and stays in step with the database |
| `js/keys.js` | Passwords and locks |
| `js/look.js` | Opens the app in the colours this phone chose |
| `sw.js` | Lets the app open without a connection, and brings new versions |

## Changing it

1. Pull first. This app is changed from more than one place.
2. Change the files.
3. Run `node stamp.mjs`. It gives `sw.js` a new version, and that is how every phone knows to update.
4. Push to `gh-pages`. Phones pick up the new version by themselves the next time the app is opened.

A changed picture needs a new file name, because phones keep the pictures they already have.

## Older names

- An older address still works. A browser page there goes on to this one. An app on a home screen stays there, runs this code and gets every new version. See `sw.js` and `js/look.js`.
- `bigbro` in the database and in what a phone saves is an older name that nobody sees. Leave it as it is. The two texts in `js/keys.js` are part of everybody's keys: changing one of them would lock everyone out, private notes included.
