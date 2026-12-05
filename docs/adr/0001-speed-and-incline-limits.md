# ADR 0001: Speed and incline limits for all workout data

## Status

Accepted

## Context

The treadmill runner applies **Intensity** steps on top of each set's **Baseline** speed and incline. Steps must clamp to realistic treadmill bounds. The editor and persisted workouts need the same bounds so catalog data, saved workouts, and runtime intensity stay consistent.

## Decision

- Planned set speed is always between **1.0** and **9.9** km/h, quantized to **0.1** km/h (`speedKmhSchema`, `WorkoutSet`, editor drafts).
- Planned set incline is always between **0** and **20**%, quantized to **0.5**% (`inclinePercentSchema`, `WorkoutSet`, editor drafts).
- Values outside these ranges are **clamped on load** when constructing `WorkoutSet`. The next save persists the clamped values; out-of-range data is lost silently.
- Session elapsed-time averages (`sessionRunAverage*`) remain non-negative only; they are not capped at 9.9 / 20 because a session average before the first tick can be zero.

Constants live in `src/shared/data/models/workoutMetricLimits.ts` and are reused by intensity application.

## Consequences

- Catalog workouts and tests were updated where baselines exceeded 9.9 km/h.
- Speed **0** is no longer valid for planned sets (recovery segments use 1.0+ km/h minimum).
- Intensity can still bump values toward limits without pulling sets that already exceed a bound (with baselines now inside bounds, caps behave uniformly).