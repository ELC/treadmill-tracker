# Treadmill Tracker

Vocabulary for planning and running treadmill workouts in the app.

## Language

**Baseline**:
A set's planned speed and incline before any **Intensity** is applied.
_Avoid_: original, template value

**Intensity**:
Whole **Steps** added to the **Baseline** of every set in a workout, stored as **Speed intensity** and **Incline intensity** counts. Intensity from the start screen and from the runner are the same concept.
_Avoid_: difficulty level, offset, modifier, adjustment

**Step**:
One unit of **Intensity** — 0.1 km/h for speed or 1% for incline.
_Avoid_: tick, notch

**Speed intensity**:
The number of **Steps** added to each set's baseline speed.
_Avoid_: speed offset

**Incline intensity**:
The number of **Steps** added to each set's baseline incline.
_Avoid_: incline offset

**Workout session**:
One pass through a workout's sets in the runner. It ends when the user finishes, leaves the runner, or restarts. A restart begins a new **Workout session**.
_Avoid_: run, session (GA uses "session" to mean a visit)