import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import styles from "./HomePage.module.scss";

import { features } from "@features";

export function HomePage(): ReactElement {
  const homeEntries = features.homeEntries();

  const tiles = homeEntries.map((entry, index) => {
    const tileClassName =
      index === 0
        ? [styles.homeMenuTile, styles.homeMenuTileAccent].join(" ")
        : styles.homeMenuTile;
    return (
      <Link
        key={entry.testId}
        className={tileClassName}
        data-testid={entry.testId}
        to={entry.path}
      >
        <span className={styles.homeMenuTileIcon} aria-hidden="true">
          {entry.icon}
        </span>
        <span className={styles.homeMenuTileLabel}>{entry.label}</span>
      </Link>
    );
  });

  return (
    <div className={styles.homeMenu} data-testid="home-menu">
      <h1 className={styles.homeMenuTitle}>Treadmill Tracker</h1>
      <nav className={styles.homeMenuNav} aria-label="Main">
        {tiles}
      </nav>
    </div>
  );
}