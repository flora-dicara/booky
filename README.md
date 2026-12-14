# Booky

Booky watches the Wharton Spaces group study room page and books a room the moment one opens at the time you want.

- Pick a building, date, target time and how flexible you are.
- Booky checks the room list every few minutes and books the best match.
- It can extend a short booking, or trade up to a longer slot, within the 90-minute limit.

Booky runs only on the Wharton Spaces booking page, in your own browser, with your own login. It sends nothing anywhere else.

## Before you start

- **Where it works:** once installed, Booky appears in the bottom-right corner of the Wharton Spaces group study room page, [apps.wharton.upenn.edu/gsr](https://apps.wharton.upenn.edu/gsr/). You need to be signed in with your Penn account. It doesn't run on any other page.
- **Your computer has to stay on and awake.** Booky runs inside your browser, so it stops whenever your computer is off, asleep or closed, and starts again only when you reopen the page and press **Start watching**. Keep Chrome open with the Wharton Spaces tab open while it's watching.
- **Change your energy settings so your computer doesn't sleep:**
  - **Windows:** Settings → System → Power & battery → Screen, sleep & hibernate timeouts → set "put my device to sleep" to **Never** when plugged in.
  - **Mac:** System Settings → Battery → Options → turn on **Prevent automatic sleeping on power adapter when the display is off**.
  - Keep your laptop plugged in and open; closing the lid usually puts it to sleep.
- **Keep Chrome from pausing the tab:** Chrome's Memory Saver can put tabs you're not looking at to sleep. Go to Settings → Performance and, under "Always keep these sites active", add `apps.wharton.upenn.edu`.

## What's in this repository

| Path | What it is |
|---|---|
| `booky.user.js` | The Tampermonkey userscript. Its history holds every saved version: 1.0 → 2.6 → 2.7. |
| `extension/` | The Chrome extension (Manifest V3), version 2.7.3. |
| `CHANGELOG.md` | What changed in every version, including 1.1–2.5. |

Each saved version is tagged (`v1.0`, `v2.6`, `v2.7`, `v2.7.3`), so you can open any of them from the **Tags** or **Releases** page.

## Install

**Chrome extension:** go to `chrome://extensions`, turn on Developer mode, click **Load unpacked**, and choose the `extension` folder.

**Userscript:** install Tampermonkey, turn on **Allow User Scripts** for it in `chrome://extensions`, then create a new script and paste in `booky.user.js`.

*Booky is an independent student project, not affiliated with or endorsed by the Wharton School or the University of Pennsylvania.*
