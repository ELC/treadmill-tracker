import type { ReactElement } from "react";

import styles from "./App.module.scss";

import { BrowserRouter } from "react-router-dom";

import {
  ThemePreferenceProvider,
  WorkoutDataProvider,
} from "@shared/data";
import { ShellPortalHostProvider, useShellPortalHost } from "@shared/shell";

import { AppRoutes } from "../AppRoutes.js";

function AppShell(): ReactElement {
  const { setHost } = useShellPortalHost();

  return (
    <main ref={setHost} className={styles.app} data-testid="app">
      <div className={styles.appContent}>
        <AppRoutes />
      </div>
    </main>
  );
}

function App(): ReactElement {
  return (
    <BrowserRouter
      basename={import.meta.env.BASE_URL.replace(/\/$/, "") || undefined}
    >
      <ThemePreferenceProvider>
        <WorkoutDataProvider>
          <ShellPortalHostProvider>
            <AppShell />
          </ShellPortalHostProvider>
        </WorkoutDataProvider>
      </ThemePreferenceProvider>
    </BrowserRouter>
  );
}

export default App;