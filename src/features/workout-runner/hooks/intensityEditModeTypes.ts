export const IntensityEditMode = {
  Viewing: "viewing",
  Editing: "editing",
} as const;

export type IntensityEditMode =
  (typeof IntensityEditMode)[keyof typeof IntensityEditMode];