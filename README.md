# Workout Tracker

A lightweight static web app for logging workouts, basic nutrition markers, energy, waist measurements, and notes directly in the browser.

## Features

- Save daily workout entries locally in the browser
- Track pushups, triangle pushups, rows, squats, core work, and plank work
- Record energy, waist measurements, and notes
- View a summary of total workouts, current streak, and latest waist entry
- Delete saved entries from the history list

## Project Structure

- `index.html` - main app UI
- `style.css` - app styling
- `script.js` - client-side logic and local storage handling

## Local Usage

This is a static site, so you can open `index.html` directly in a browser.

## Notes

- App data is stored in `localStorage` under the key `workoutTrackerEntries`.
- No backend, package manager, or build step is required.
