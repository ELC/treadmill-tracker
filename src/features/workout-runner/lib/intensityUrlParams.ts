import { WorkoutIntensity } from "../models/index.js";

const SPEED_INTENSITY_PARAM = "speedIntensity";
const INCLINE_INTENSITY_PARAM = "inclineIntensity";

function parseIntensityUrlParam(value: string | null): number {
  if (value === null || value === "") {
    return 0;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
    return 0;
  }
  return parsed;
}

function writeIntensityUrlParam(
  params: URLSearchParams,
  name: string,
  steps: number,
): void {
  if (steps === 0) {
    params.delete(name);
    return;
  }
  params.set(name, String(steps));
}

/** Missing or malformed params read as zero Steps. */
export function readIntensityFromSearchParams(
  searchParams: URLSearchParams,
): WorkoutIntensity {
  return WorkoutIntensity.of(
    parseIntensityUrlParam(searchParams.get(SPEED_INTENSITY_PARAM)),
    parseIntensityUrlParam(searchParams.get(INCLINE_INTENSITY_PARAM)),
  );
}

/** Copy of `searchParams` carrying `intensity`; zero Steps drop their param. */
export function withIntensitySearchParams(
  searchParams: URLSearchParams,
  intensity: WorkoutIntensity,
): URLSearchParams {
  const next = new URLSearchParams(searchParams);
  writeIntensityUrlParam(next, SPEED_INTENSITY_PARAM, intensity.speedSteps);
  writeIntensityUrlParam(next, INCLINE_INTENSITY_PARAM, intensity.inclineSteps);
  return next;
}

export function runPathWithIntensity(
  workoutKey: string,
  intensity: WorkoutIntensity,
): string {
  const params = withIntensitySearchParams(
    new URLSearchParams({ workout: workoutKey }),
    intensity,
  );
  return `/run?${params.toString()}`;
}
