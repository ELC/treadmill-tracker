import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { HOME_PLAN_TILE_ICON, HOME_START_TILE_ICON } from "../homeMenuTileIcons.js";
import "./HomePage.scss";

export function HomePage(): ReactElement {
  return (
    <div className="home-menu" data-testid="home-menu">
      <h1 className="home-menu__title">Treadmill Tracker</h1>
      <nav className="home-menu__nav" aria-label="Main">
        <Link
          className="home-menu__tile home-menu__tile--start"
          data-testid="home-start"
          to="/start"
        >
          <span className="home-menu__tile-icon" aria-hidden="true">
            {HOME_START_TILE_ICON}
          </span>
          <span className="home-menu__tile-label">Start</span>
        </Link>
        <Link
          className="home-menu__tile home-menu__tile--plan"
          data-testid="home-plan"
          to="/plan"
        >
          <span className="home-menu__tile-icon" aria-hidden="true">
            {HOME_PLAN_TILE_ICON}
          </span>
          <span className="home-menu__tile-label">Plan</span>
        </Link>
      </nav>
    </div>
  );
}