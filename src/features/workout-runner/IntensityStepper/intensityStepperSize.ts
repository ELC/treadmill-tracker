export const IntensityStepperSize = {
  Regular: "regular",
  Compact: "compact",
} as const;

export type IntensityStepperSize =
  (typeof IntensityStepperSize)[keyof typeof IntensityStepperSize];