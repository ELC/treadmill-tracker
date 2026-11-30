import type { ReactElement } from "react";
import { Route } from "react-router-dom";

export type AppFeatureHomeEntry = {
  path: string;
  label: string;
  icon: string;
  testId: string;
};

export type AppFeatureRouteInit = {
  path: string;
  element: ReactElement;
};

export class AppFeatureRoute {
  readonly path: string;
  readonly element: ReactElement;

  constructor(route: AppFeatureRouteInit) {
    this.path = route.path;
    this.element = route.element;
  }

  get routeElement(): ReactElement {
    return (
      <Route
        key={this.path}
        path={this.path}
        element={this.element}
      />
    );
  }
}

export type AppFeatureInit = {
  id: string;
  routes: AppFeatureRouteInit[];
  homeEntries: AppFeatureHomeEntry[];
};

export class AppFeature {
  readonly id: string;
  readonly routes: AppFeatureRoute[];
  readonly homeEntries: AppFeatureHomeEntry[];

  constructor(init: AppFeatureInit) {
    this.id = init.id;
    this.routes = init.routes.map((route) => new AppFeatureRoute(route));
    this.homeEntries = init.homeEntries;
  }

  get routeElements(): ReactElement[] {
    return this.routes.map((route) => route.routeElement);
  }
}

export class AppFeatures {
  constructor(readonly items: readonly AppFeature[]) {}

  routeElements(): ReactElement[] {
    return this.items.flatMap((feature) => feature.routeElements);
  }

  homeEntries(): AppFeatureHomeEntry[] {
    return this.items.flatMap((feature) => feature.homeEntries);
  }
}