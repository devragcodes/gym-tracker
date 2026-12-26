# Iron Log — Gym Tracker

Iron Log is a small, beginner-friendly workout app built with plain HTML, CSS, and JavaScript. It has three pages and keeps workout entries in this browser using `localStorage`.

## Open the app

1. Download or clone this project.
2. Open `index.html` in a modern web browser.
3. Use the top navigation to move between Home, Exercises, and Log.

There is no install step, build command, account, or internet connection required. Workout entries stay in the browser and on the device where you logged them.

## Pages and features

### Home

- An animated IRONLOG welcome mark over dimmed gym photos that crossfade every eight seconds, with a CSS gradient fallback.
- The app's four short feature lines and a set of motivational quotes that rotate every five minutes, with a button to advance a quote.
- A **Start logging** button that opens the Log page.

### Exercises

- A searchable guide with 60 exercises, grouped into Chest, Back, Legs, Shoulders, Arms, and Core.
- Filter chips for each muscle group.
- Exercise details with a muscle-group badge, primary muscles, three form cues, two common mistakes, and a beginner set and rep suggestion.
- A **Log this exercise** button that opens Log with the exercise name filled in.

### Log

- Add an exercise name, sets, reps, and weight in kg. Quick-pick chips are included for common lifts.
- View today's exercises as cards with the workout details and delete an exercise individually.
- Use **Clear today** to remove the full session after confirming.
- See today's exercise count, total sets, and total volume, with a volume progress bar.
- Keep entries after refreshing the page with browser `localStorage`.
- Use the rest timer below the tracker with 30, 60, 90, and 120 second presets, start/pause, and reset. It flashes and plays a short beep when the countdown ends when browser audio is available.
- View the **Today so far** summary below the tracker, synced with the workout entries.

The app is responsive and uses a dark charcoal background with orange accents. Navigation uses a frosted glass pill and a sliding active indicator. Animations respect the device's reduced-motion setting.

## Possible future additions

- Login and accounts.
- A database for syncing workouts between devices.
- History graphs for workout progress over time.
- Personal records for best lifts.

These ideas would need additional app pieces beyond this browser-only version.
