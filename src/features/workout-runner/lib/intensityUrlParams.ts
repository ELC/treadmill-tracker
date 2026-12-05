const SPEED_INTENSITY_PARAM = "speedIntensity";
const INCLINE_INTENSITY_PARAM = "inclineIntensity";

export function parseIntensityUrlParam(value: string | null): number {
  if (value === null || value === "") {
    return 0;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
    return 0;
  }
  return parsed;
}

export function readIntensityFromSearchParams(
  searchParams: URLSearchParams,
): { speedSteps: number; inclineSteps: number } {
  return {
    speedSteps: parseIntensityUrlParam(searchParams.get(SPEED_INTENSITY_PARAM)),
    inclineSteps: parseIntensityUrlParam(
      searchParams.get(INCLINE_INTENSITY_PARAM),
    ),
  };
}

export function appendIntensityToSearchParams(
  searchParams: URLSearchParams,
  speedSteps: number,
  inclineSteps: number,
): URLSearchParams {
  const next = new URLSearchParams(searchParams);
  if (speedSteps === 0) {
    next.delete(SPEED_INTENSITY_PARAM);
  } else {
    next.set(SPEED_INTENSITY_PARAM, String(speedSteps));
  }
  if (inclineSteps === 0) {
    next.delete(INCLINE_INTENSITY_PARAM);
  } else {
    next.set(INCLINE_INTENSITY_PARAM, String(inclineSteps));
  }
  return next;
}

export function buildRunPathWithIntensity(
  workoutKey: string,
  speedSteps: number,
  inclineSteps: number,
): string {
  const params = appendIntensityToSearchParams(
    new URLSearchParams({ workout: workoutKey }),
    speedSteps,
    inclineSteps,
  );
  return `/run?${params.toString()}`;
}