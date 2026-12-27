# Iron Log — Gym Tracker

Iron Log is a small, beginner-friendly workout app built with plain HTML, CSS, and JavaScript. It has three pages and keeps workout entries in this browser using `localStorage`.

## Open the app

1. Download or clone this project.
2. Open `index.html` in a modern web browser.
3. Use the top navigation to move between Home, Exercises, and Log.

There is no install step, build command, or account. Workout entries stay in the browser and on the device where you logged them. Exercise animations need an internet connection; the rest of the tracker works offline.

## Pages and features

### Home

- An animated IRONLOG welcome mark over dimmed gym photos that crossfade every eight seconds, with a CSS gradient fallback.
- The app's four short feature lines and a set of motivational quotes that rotate every five minutes, with a button to advance a quote.
- A **Start logging** button that opens the Log page.

### Exercises

- A searchable guide with 60 exercises, grouped into Chest, Back, Legs, Shoulders, Arms, and Core.
- Filter chips for each muscle group.
- Exercise details spring out from the tapped exercise card over a frosted backdrop and shrink back to it when closed. On phones, drag the handle or title down to dismiss; swipe left or right, or use the arrows, to browse the current filtered list.
- The GIF fits a rounded 1:1 card without cropping and opens in a fullscreen lightbox when tapped. Exercise animations respect reduced-motion settings.
- Each detail view shows the muscle group and muscles worked, three form cues, two common mistakes, and a beginner set and rep suggestion.
- ExerciseDB V1 GIFs load without an API key. A fresh detail request runs only when an exercise is opened; resolved exercise IDs are cached for the browser session. If the API or GIF is unavailable, the muscle-group badge stays visible.
- ExerciseDB's `search` query parameter was verified for name searches. The guide's muscle filters run locally, since the API body-parts route did not apply a `bodyPart` query in the check.
- 52 guide entries have verified ExerciseDB IDs (some use a close catalogue variant). These eight do not have a reliable exact match yet: Chest-supported Row, Barbell Row, Face Pull, Scaption Raise, Cable Biceps Curl, Dumbbell Kickback, Front Plank, and Bird Dog. The app tries an exact-name search when one is opened and falls back to its muscle badge if there is no exact result.
- ExerciseDB attribution appears at the bottom of the guide.
- A **Log this exercise** button that opens Log with the exercise name filled in.

### Log

- Add an exercise name, sets, reps, and weight in kg. Quick-pick chips are included for common lifts.
- View today's exercises as cards with the workout details and delete an exercise individually.
- Use **Clear today** to remove the full session after confirming.
- See today's exercise count, total sets, and total volume, with a volume progress bar.
- Keep entries after refreshing the page with browser `localStorage`.
- Use the rest timer below the tracker with 30, 60, 90, and 120 second presets, start/pause, and reset. It flashes and plays a short beep when the countdown ends when browser audio is available.
- View the **Today so far** summary below the tracker, synced with the workout entries.

The app is responsive and uses a dark charcoal background with orange accents. Navigation uses a frosted glass pill and a sliding active indicator. Swipe left or right across the main page area to move between Home, Exercises, and Log; nav taps use the same cube turn. Swipes on controls and horizontal rows are ignored, and an edge swipe gives a small bounce. Reduced-motion settings replace the page turn with a short fade.

## Possible future additions

- Login and accounts.
- A database for syncing workouts between devices.
- History graphs for workout progress over time.
- Personal records for best lifts.

These ideas would need additional app pieces beyond this browser-only version.
