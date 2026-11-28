import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import "./RunPage.scss";

import { SHELL_NAV_CHEVRON_ICON } from "../../app/shellNavIcon.js";
import { WorkoutRunner } from "../WorkoutRunner/index.js";

export function RunPage(): ReactElement {
  const backControl = (
    <Link
      className="workout-run-shell__back"
      data-testid="workout-run-back"
      to="/start"
      aria-label="Back to workouts"
    >
      {SHELL_NAV_CHEVRON_ICON}
    </Link>
  );

  return (
    <div className="workout-run-shell" data-testid="workout-run-shell">
      <header className="workout-run-shell__header">{backControl}</header>
      <WorkoutRunner />
    </div>
  );
}
