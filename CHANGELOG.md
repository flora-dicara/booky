# Changelog

## 1.0 — first working version (Nov 9, 2026)
A script pasted into the browser console on Wharton Spaces.
- Control panel with buttons: building, start range, ideal and minimum length, check interval.
- Checks the room grid every few minutes and books the best open slot automatically.
- Keeps looking for a longer slot after a short booking.

## 1.1 – 1.5 — Tampermonkey userscript (Nov 9, 2026)
- Runs automatically on Wharton Spaces through Tampermonkey, no more pasting.
- 1.1–1.2: fixed booking (the site's own "Book Now" button, and "Reserve" in List View for 60-minute slots).
- 1.3: removed the beep; saves each booking before submitting so a page change can't lose it.
- 1.4: start times always stay in order (earliest ≤ ideal ≤ latest).
- 1.5: replaced the three start-time dropdowns with Target start + Flexibility.

## 2.0 — List View, dates and reservations (Nov 9, 2026)
- Searches and books from List View only.
- Date picker (today plus the next two weeks).
- "My reservations" button lists your bookings in the panel.
- Past bookings no longer count, so it can't wrongly think you're already booked.

## 2.1 – 2.3 — Booky (Nov 9, 2026)
- 2.1: renamed to Booky; restyled as a white card matching Wharton Spaces.
- 2.2: follows the site's filter bar — change the date, time or length at the top and Booky matches it.
- 2.3: clearer status area: one headline, a detail line, and "Booked by Booky" for the chosen date.

## 2.4 – 2.5 — 90-minute limit (Nov 10, 2026)
- Lengths capped at 90 minutes, the platform's limit.
- The limit counts only time still to come, so used-up slots free up room to extend.
- Clearer label: "Keep looking for a longer time slot".

## 2.6 — Trade up automatically (Nov 10, 2026)
- New option: if a longer slot opens, cancel the shorter booking and take it (off by default).

## 2.7 — One start/stop button (Nov 12, 2026)
- Start and Stop merged into one button that shows what pressing it will do.
- The button and header pulse green while Booky is watching.

## 2.7.3 — Chrome extension (Nov 12, 2026)
- Packaged as a Manifest V3 Chrome extension (`extension/`), same code as 2.7.
- No permissions; runs only on `apps.wharton.upenn.edu/gsr/`.
- New calendar icon that meets the Chrome Web Store icon guidelines.
