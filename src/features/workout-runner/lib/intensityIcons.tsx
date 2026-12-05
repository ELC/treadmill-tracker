import type { ReactElement } from "react";

export const INTENSITY_CHEVRON_UP_ICON = "▲";
export const INTENSITY_CHEVRON_DOWN_ICON = "▼";
export const INTENSITY_EDIT_SUPER_PLUS = "\u207A";
export const INTENSITY_EDIT_DIVISION_SLASH = "\u2215";
export const INTENSITY_EDIT_SUB_MINUS = "\u208B";
export const INTENSITY_EDIT_ICON = `${INTENSITY_EDIT_SUPER_PLUS}${INTENSITY_EDIT_DIVISION_SLASH}${INTENSITY_EDIT_SUB_MINUS}`;

export function IntensityChevronUpIcon(): ReactElement {
  return <span aria-hidden="true">{INTENSITY_CHEVRON_UP_ICON}</span>;
}

export function IntensityChevronDownIcon(): ReactElement {
  return <span aria-hidden="true">{INTENSITY_CHEVRON_DOWN_ICON}</span>;
}

export function IntensityEditIcon(): ReactElement {
  return <span aria-hidden="true">{INTENSITY_EDIT_ICON}</span>;
}
