# Rabbit Hole

A short daily feed to open instead of a social app. Five cards a day: two book lessons, two history curiosities and one
documentary. Then it says you're done. There is no endless scroll, and a missed day costs nothing.

It is free to run. There is no server, no account and no AI at runtime. Everything is plain files.

The ten main books are about setting good goals, measuring, people and culture, and influencing without being the boss:

- **Goals and strategy**: Measure What Matters, Radical Focus, Good Strategy Bad Strategy
- **Measuring**: How to Measure Anything
- **People and culture**: The Culture Code, The Fearless Organization, Multipliers
- **Influence**: Influence Without Authority, Crucial Conversations, Switch

Ten extra books on other subjects join the daily cards once those are read. You can open any of them from the Library before then.

## Run it

You need [Node.js](https://nodejs.org) 22.18 or newer. In PowerShell, in this folder:

```powershell
npm.cmd install
```

```powershell
npm.cmd run dev
```

Then open http://localhost:5190.

| Command | What it does |
| --- | --- |
| `npm.cmd run check` | Checks every book, film and curiosity for missing or malformed parts |
| `npm.cmd run check:videos` | Asks YouTube whether every film is still there, same channel, length and embedding |
| `npm.cmd test` | Tests the day, points and progress rules |
| `npm.cmd run build` | Content check, type check, then the finished site in `dist/` |

Run `check:videos` every month or two. Films do get taken down.

## How it works

- A day has five cards and starts at 4am. Swap any card you don't fancy.
- A film card is done for the day after 10 minutes. The film remembers its place, and finishing it earns the big points.
- Points: curiosity 5, lesson 10, each right quiz answer 5, full day 20, finished film 50.
- What you finish appears on the timeline.
- YouTube may still show ads. The app hides suggestions as far as YouTube allows: the player is removed when a film ends,
  but pausing can still show other films from the same channel.

## On your iPhone

Open https://aud-chatelus.github.io/rabbit-hole/ in Safari. To add it to the home screen, tap **Share**, then **Add to Home Screen**.

**Open it when you open a social app**

1. Open the **Shortcuts** app, tap **Automation**, then **+**.
2. Choose **App**, pick your social apps, and keep **Is Opened** ticked.
3. Choose **Run Immediately**, then **Next**.
4. Add the **Open URLs** action with this app's address. Tap **Done**.

**Limit the social apps**

1. **Settings**, **Screen Time**, **App Limits**, **Add Limit**.
2. Pick **Social** or single apps and a time, such as 15 minutes.
3. Turn on **Block at End of Limit**, which needs a Screen Time passcode.

The exact wording can differ between iOS versions. These steps haven't been tried on a real iPhone yet.

**Safari or the home screen, not both**

Progress is stored on the device. Safari and an app added to the home screen keep separate storage, so points earned in
one don't show in the other. Shortcuts links open in Safari. Safari may also clear a site's storage after seven days of
Safari use without a visit to it. Home screen apps are exempt. Changing `https://` to `webapp://` in the shortcut is
reported to open the home screen version on recent iPhones, but Apple doesn't document it.

Backups are on the Setup page. Sync between the two would need a small online store: write another `ProgressStore` in
`src/core/store.ts`, and the rest of the app stays the same.

## Put changes online

The app is hosted for free on GitHub Pages, from a public repository. Commit your changes, then push them:

```powershell
git push
```

GitHub runs the checks and updates the site within a few minutes (`.github/workflows/publish.yml`). If a check fails, the
old version stays up. Your progress is stored on your device and is never uploaded.

## Add or swap content

Everything is in `content/`. Edit, then run `npm.cmd run check`, which names the exact file and item to fix.

**A book**: add a file to `content/books/`. Copy an existing one for the shape. Use 5 to 10 lessons, one idea each, 3 to 5
minutes. Each lesson has an `idea`, an `example`, something to `try`, three `quiz` questions and its `sources`. A
`moment` puts it on the timeline, and a `caveat` says where the evidence is weak. `"extra": true` makes a book
wait until the main ones are read; leave it out to make it a main book. To remove a book, delete its file.

**A film**: look it up first, using the part of its address after `v=`:

```powershell
npm.cmd run check:videos -- VIDEO_ID
```

Add an entry to `content/documentaries.json` with those facts, a hook that doesn't spoil it, and three questions. If
`embeddable` is false, the app opens it on YouTube instead.

**A curiosity**: add an entry to `content/curiosities.json` with a guess, a short story, a moment and sources.

House rules for writing: use your own words, check each claim against a source you link, and never invent an example and
credit it to the author. If an example is yours, say so in the text. Years before the common era are negative. Don't change
an `id` once it's in use, as saved progress points to it.

## Where things are

- `src/core/`: the rules (day, points, saving), with no screen code
- `src/ui/`: the screens
- `scripts/`: the content checks
- `tests/`: tests for the rules
