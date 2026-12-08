# Pip Math

A 1st grade math practice app for iPad and iPhone. It's built to feel like the adaptive math diagnostic kids take at school, so a practice test at home feels familiar.

## TL;DR

- Two modes. **Practice Test** is adaptive, gives no feedback, and saves results for grown-ups. **Practice** gives feedback, a second try, and stars.
- 29 question types across the four 1st grade math areas, ranging from Kindergarten to 2nd grade difficulty so the test can find the right level.
- Every question is read out loud by the device's built-in voice, since most 1st graders can't read the questions yet. The mute button (🔇) on the home screen and the question screen turns the voice off, and the app remembers it.
- It's a plain web app (HTML, CSS, and JavaScript) with no build step. Once it's on the Home Screen, it runs full screen and works offline.
- Results stay on the device. Nothing is sent anywhere.

## Why a web app and not a native iOS app?

- A native app needs Xcode and an Apple developer account. With a free account, apps you install yourself stop working after 7 days. The paid account is $99 a year.
- A Progressive Web App gets most of the same experience: a Home Screen icon, full screen, offline use, and its own saved data.
- **Out of scope for now:** App Store distribution. If we ever want it, the same code can be wrapped with Capacitor.

## What does it do?

### Practice Test

- 12, 20, or 32 questions (Grown-ups > Settings). 20 is the default and takes about 15 minutes.
- Questions rotate through the four areas: Number & Operations, Algebra & Algebraic Thinking, Measurement & Data, and Geometry.
- It adapts as it goes. A right answer makes the next question in that area harder, and a miss makes it easier. Under the hood it's a simple item response model (the same idea school diagnostics use) that estimates a level per area.
- It starts at the expected level for the time of year, or at the last test's level if there's one from the past 4 months.
- No right or wrong feedback during the test, a progress bar, and a stretch break halfway through.
- The grown-ups report shows the overall level, the level in each area, which skills to practice, and every question with the answer given.

### Practice

- Pick an area or "Mix it up." Each round is 10 questions.
- Two right in a row moves up a level. A miss moves down one.
- A wrong answer gets a second try. A second miss shows the answer and a short explanation, read out loud.

### Question types

| Area | Skills |
|---|---|
| Number & Operations | Counting objects, ten frames, counting in order to 120, skip counting, reading number words, tens and ones blocks, place value, comparing with < > =, 10 more and 10 less, number lines, 2-digit adding and subtracting |
| Algebra & Algebraic Thinking | Adding and subtracting with pictures, addition and subtraction facts within 20, missing numbers (8 + ? = 13), making 10, true or false equations, word problems (add to, take from, compare, unknown start), related facts |
| Measurement & Data | Comparing lengths, measuring with cubes, paper clips, and an inch ruler, telling time (hour, half hour, 5 minutes), picture graphs, tally charts, and bar graphs |
| Geometry | Naming 2D shapes (including tricky ones like open shapes), sides, corners, and faces, 3D shapes, halves, fourths, and thirds, putting shapes together |

## How do I get it on the iPad?

It's live at https://hillrw3.github.io/pip-math/. Open that in Safari on the iPad and skip to step 3.

The app needs to be served over HTTPS for offline mode to work. Any free static host does the job.

1. Put this folder on a static host. GitHub Pages is the easiest: push the folder to a repo, then turn on Pages in the repo settings (Settings > Pages > Deploy from branch > `main` / root).
2. On the iPad, open the URL in **Safari**.
3. Tap the **Share** button, then **Add to Home Screen**.
4. Open it from the Home Screen once while online. It caches itself and works offline after that.

Opening it from a Mac over the local network (plain `http://`) works for a quick try, but it won't work offline that way.

## How do I run it on a Mac?

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## How is it tested?

Run `npm install` once, then `npm test`. That runs three checks:

- `tests/questions.test.mjs` generates about 40,000 questions and checks each one: the answer is one of the choices, no duplicate choices, every equation shown is true math, keypad answers fit, and every area has questions at every level.
- `tests/voice.test.mjs` checks that mute silences the voice, stops anything already playing, and is remembered after a reload. It also checks that results saved before mute existed still load. It needs no install.
- `tests/browser.test.mjs` drives the app in headless Chrome with a fake voice. It checks the mute button on the home and question screens, the Grown-ups checkbox, that mute survives a reload, and that the buttons fit on a small phone. It needs Google Chrome installed.
- `tests/gallery.html` (served locally) renders every skill at every level on one page for checking the pictures. Add `?domain=geometry` to filter.

## How do I update it?

- Edit the files and push. The app picks up changes the next time it's opened online.
- If you add or remove a file, add it to `ASSETS` in `sw.js` and bump `VERSION`.

## Files

- `index.html`, `manifest.webmanifest`, `sw.js`: the page, install info, and offline cache.
- `js/questions.js`: every question generator plus the scoring model.
- `js/visuals.js`: the pictures (clocks, ten frames, blocks, shapes, graphs), all drawn as inline SVG.
- `js/app.js`: screens, the test engine, practice mode, and the grown-ups report.
- `js/speech.js`, `js/sound.js`, `js/storage.js`: read-aloud and mute, sound effects, and saved data.
- `tests/`: the checks above, plus the picture gallery.

## Caveats

- This isn't affiliated with Curriculum Associates or i-Ready. The questions, art, and mascot are original. They're modeled on the 1st grade Common Core standards and the general format of school math diagnostics.
- Levels are an estimate from a short test on this app's own scale. They aren't comparable to a school's scale score.
- If there's no sound, check the mute button, the volume, and the iPhone silent switch. Read-aloud uses whatever English voice the device has. Better voices can be downloaded in Settings > Accessibility > Spoken Content > Voices.
- Saved results live in this one browser on this one device. Deleting the Home Screen app deletes its results.
