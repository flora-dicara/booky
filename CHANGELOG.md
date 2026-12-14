# Changelog

Versions with saved code are tagged in this repository: `v1.0`, `v2.6`, `v2.7` and `v2.7.3`. The other versions were written and tested during development, but their code wasn't kept, so they're described here only.

## 2.7.3 — Store-ready icon (Nov 12, 2026) · tag `v2.7.3`
- Icon redrawn to meet the Chrome Web Store guidelines: 96 × 96 artwork with 16 px of transparent padding, no outline, and a small shadow so it shows on light and dark backgrounds.

## 2.7.2 — New icon (Nov 12, 2026)
- New icon: a navy calendar with a green check on a white tile.

## 2.7.1 — Chrome extension (Nov 12, 2026)
- Packaged as a Manifest V3 Chrome extension (`extension/`), with the same code as 2.7.
- Runs only on `apps.wharton.upenn.edu/gsr/` and asks for no permissions.
- Runs in the page itself, so it can use the site's date picker the same way the userscript does.
- First icon: a navy calendar with a check (2.7.0 used a temporary "B" icon).

## 2.7 — One start/stop button (Nov 12, 2026) · tag `v2.7`
- Start and Stop merged into a single button. It reads **Start watching** when paused and **Watching — tap to stop** while running.
- While watching, the button turns white with a red outline and a pulsing green dot, and the header dot and "Watching" label pulse green.
- The button switches back by itself when Booky stops, for example after booking or when the time window passes.

## 2.6 — Trade up automatically (Nov 10, 2026) · tag `v2.6`
- New option, off by default: **If a longer slot opens, cancel my shorter booking to take it.**
- Cancels using the same request as the site's own Delete button, then reloads My Reservations to confirm the booking is gone.
- Checks the longer slot is still open before booking it. If someone else took it first, it says so in red and keeps looking.
- Matches the time format My Reservations uses ("2:30 p.m.", "2 p.m.", "noon") to find the right booking to cancel.

## 2.5 — Smarter 90-minute limit (Nov 10, 2026)
- The 90-minute limit counts only time still to come. Once a 30-minute slot has passed, it frees up room to book another.
- Counts upcoming bookings across all dates, not just the selected one. It only knows about bookings Booky made itself.

## 2.4 — 90-minute limit (Nov 10, 2026)
- Length and Min length options capped at 90 minutes, the platform's limit. Settings saved above 90 are lowered automatically.
- Extensions stop once your bookings add up to 90 minutes.
- If a longer slot opens but would put you over the limit, Booky alerts you instead of booking it.
- Clearer label: "Keep looking for longer" became **Keep looking for a longer time slot**.

## 2.3 — Clearer status area (Nov 9, 2026)
- Replaced the raw activity log with a headline ("Ready to watch", "No openings yet", "Booked JMHH 251"), a grey detail line and the time of the next check.
- New **Booked by Booky** list showing only bookings for the selected date. Bookings that have ended are faded.
- Good news shows in green and problems in red.
- **My reservations** results show as rows in the same style.

## 2.2 — Follows the site's filters (Nov 9, 2026)
- When you change the building, date, start time or length in the site's own filter bar, Booky's fields update to match.
- Ignores the filter changes Booky makes itself while searching, and doesn't overwrite your settings when the page loads.
- If Booky is watching, it restarts with the new settings.

## 2.1 — Booky (Nov 9, 2026)
- Named **Booky**.
- Restyled as a white card matching Wharton Spaces: navy header with a status dot, small capital labels, a navy **Start watching** button and text links for My reservations and Reset.

## 2.0 — List View, dates and reservations (Nov 9, 2026)
- Searches and books entirely from List View, never switching to Grid view.
- New **Date** dropdown for today plus the next 13 days. Booky sets the site's date before each check.
- New **My reservations** button that lists your bookings in the panel, or opens the page in a new tab if it can't read them.
- Bookings that have already ended no longer count. Before, a booking from earlier in the day made Booky think you were already set.
- When Booky stops because you already hold a room, the message names the room and time.
- Bookings remembered per date, and memory clears automatically for past days.

## 1.5 — Target time and flexibility (Nov 9, 2026)
- Replaced the Earliest, Ideal and Latest start dropdowns with **Target start** and **Flexibility** (exact, ±30 min to ±3 hr, or any time that day).
- A line under them spells out the accepted range, for example "Starts 2:00 PM – 3:00 PM".

## 1.4 — Times stay in order (Nov 9, 2026)
- Latest start can't be earlier than Earliest start, and Ideal start stays between them. Invalid choices are greyed out.
- Min length can't be longer than Ideal length.

## 1.3 — Quieter and safer (Nov 9, 2026)
- Removed the beep. Alerts now use a desktop notification and the 🔔 in the tab title.
- Saves each booking before submitting. The site jumps to My Reservations right after booking, which used to lose Booky's record and could lead to a second booking.

## 1.2 — List View booking fix (Nov 9, 2026)
- For 60-minute slots, clicks the row's **Reserve** button rather than the room name.
- Waits longer for the reservation form to open.

## 1.1 — Booking fixes (Nov 9, 2026)
- Clicks **Book Now** on the site's reservation form. Before, it looked for the button on the room grid and never found it.
- Books 60-minute slots through List View, because clicking a box on the grid only books 30 minutes. Falls back to 30 minutes and keeps looking to extend.
- If a reservation form is left open, goes back to the room list before the next check.

## 1.0 — Control panel (Nov 9, 2026) · tag `v1.0`
- Panel in the corner of the page with dropdowns for building, start range, ideal and minimum length, and check interval, plus switches for **Book automatically** and **Keep looking for a longer slot**.
- **Start**, **Stop** and **Reset** buttons, and a status line.
- Settings are remembered, and changing one while running restarts with the new value.
- Stops and replaces any older copy already running on the page.

Later the same day, 1.0 was packaged as a Tampermonkey userscript:
- Runs automatically whenever Wharton Spaces opens, through Tampermonkey. No more pasting into the console.
- Waits for the site to finish loading before adding the panel.
- Booky's memory of what it booked resets each new day.

## 0.1 — First script (Nov 9, 2026)
- Pasted into the browser console. Checks the room grid every 3 minutes and books the best open slot in your time window automatically.
- Prefers your ideal length and the start closest to your ideal time.
- After a short booking, keeps looking for the next 30 minutes in the same room, a neighbouring room or any full-length slot.
- Shows its progress in a small box in the corner, with a beep, desktop notification and 🔔 tab title when it books.
- Settings were edited in a block at the top of the code. Commands `GSR.stop()` and `GSR.reset()`.
