import type { AnalyticsEventParams } from "../analytics/analyticsEvent.js";
import type { AnalyticsTransport } from "../analytics/analyticsClient.js";
import type { FakeAnalyticsState } from "./e2eHandle.js";

/** Records what the real dispatch/queue layer would have sent to gtag. */
export class FakeAnalyticsTransport implements AnalyticsTransport {
  constructor(private readonly state: FakeAnalyticsState) {}

  load(): void {
    this.state.loadCount += 1;
  }

  pageView(path: string, title: string, location: string): void {
    this.event("page_view", {
      page_path: path,
      page_title: title,
      page_location: location,
    });
  }

  event(name: string, params: AnalyticsEventParams): void {
    this.state.events.push({ name, params: { ...params } });
  }

  enable(): void {
    this.state.enabled = true;
  }

  disable(): void {
    this.state.enabled = false;
  }
}
