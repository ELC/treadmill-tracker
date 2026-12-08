import type { AnalyticsEventParams, PageViewParams } from "./analyticsEvent.js";
import { getGtagWindow, type GtagWindow } from "./gtagWindow.js";

/** Port between the dispatch controller and an analytics backend (gtag in production, a fake in e2e). */
export type AnalyticsTransport = {
  load(): void;
  pageView(path: string, title: string, location: string): void;
  event(name: string, params: AnalyticsEventParams): void;
  enable(): void;
  disable(): void;
};

export class NoopAnalytics implements AnalyticsTransport {
  load(): void {}

  pageView(): void {}

  event(): void {}

  enable(): void {}

  disable(): void {}
}

export class GtagAnalytics implements AnalyticsTransport {
  private loaded = false;

  constructor(private readonly measurementId: string) {}

  load(): void {
    if (this.loaded || typeof document === "undefined") {
      return;
    }
    const gtagWindow = getGtagWindow();
    if (!gtagWindow) {
      return;
    }

    gtagWindow.dataLayer = gtagWindow.dataLayer ?? [];
    gtagWindow.gtag =
      gtagWindow.gtag ??
      function gtag(): void {
        // gtag.js only processes real `arguments` objects, not arrays.
        // eslint-disable-next-line prefer-rest-params
        gtagWindow.dataLayer.push(arguments);
      };

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${this.measurementId}`;
    document.head.appendChild(script);

    gtagWindow.gtag("js", new Date());
    gtagWindow.gtag("config", this.measurementId, { send_page_view: false });
    this.loaded = true;
  }

  pageView(path: string, title: string, location: string): void {
    const params: PageViewParams = {
      page_path: path,
      page_title: title,
      page_location: location,
    };
    this.event("page_view", params);
  }

  event(name: string, params: AnalyticsEventParams): void {
    const gtagWindow = getGtagWindow();
    if (!gtagWindow?.gtag) {
      return;
    }
    gtagWindow.gtag("event", name, params);
  }

  enable(): void {
    const gtagWindow = getGtagWindow();
    if (!gtagWindow?.gtag) {
      return;
    }
    const disableRecord = gtagWindow as GtagWindow & Record<string, boolean>;
    disableRecord[`ga-disable-${this.measurementId}`] = false;
    gtagWindow.gtag("consent", "update", { analytics_storage: "granted" });
  }

  disable(): void {
    const gtagWindow = getGtagWindow();
    if (!gtagWindow?.gtag) {
      return;
    }
    const disableRecord = gtagWindow as GtagWindow & Record<string, boolean>;
    disableRecord[`ga-disable-${this.measurementId}`] = true;
    gtagWindow.gtag("consent", "update", { analytics_storage: "denied" });
  }
}