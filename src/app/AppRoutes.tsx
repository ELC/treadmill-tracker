import type { ReactElement } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { features } from "@features";

import { HomePage } from "./HomePage/index.js";

export function AppRoutes(): ReactElement {
  const featureRoutes = features.routeElements();

  return (
    <Routes>
      <Route index element={<HomePage />} />
      {featureRoutes}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}