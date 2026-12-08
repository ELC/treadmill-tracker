import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  type ReactElement,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";

import { BlinkPreference, useSettings } from "@shared/data";
import {
  AnalyticsDispatchController,
  AnalyticsEventName,
  NoopAnalytics,
  createAnalyticsTransport,
  OfflineAnalyticsQueue,
  type AnalyticsEventInput,
} from "@shared/services";

type AnalyticsFacade = {
  available: boolean;
  trackEvent: (input: AnalyticsEventInput) => void;
};

const AnalyticsContext = createContext<AnalyticsFacade | null>(null);

function readMeasurementId(): string | undefined {
  const id = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (id === undefined || id === "") {
    return undefined;
  }
  return id;
}

function createDispatchController(
  measurementId: string | undefined,
): AnalyticsDispatchController {
  const client =
    measurementId === undefined
      ? new NoopAnalytics()
      : createAnalyticsTransport(measurementId);
  return new AnalyticsDispatchController({
    client,
    queue: new OfflineAnalyticsQueue(),
    enabled: false,
  });
}

export function AnalyticsProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const measurementId = readMeasurementId();
  const available = measurementId !== undefined;
  const { allowAnalytics } = useSettings().settings;
  const analyticsAllowed = allowAnalytics === BlinkPreference.On;

  const dispatch = useMemo(
    () => createDispatchController(measurementId),
    [measurementId],
  );

  useLayoutEffect(() => {
    dispatch.setEnabled(analyticsAllowed && available);
  }, [analyticsAllowed, available, dispatch]);

  useEffect(() => {
    if (analyticsAllowed && available) {
      dispatch.flushQueue();
    }
  }, [analyticsAllowed, available, dispatch]);

  useEffect(() => {
    const onOnline = (): void => {
      dispatch.flushQueue();
    };
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("online", onOnline);
    };
  }, [dispatch]);

  const trackEvent = useCallback(
    (input: AnalyticsEventInput): void => {
      dispatch.trackEvent(input);
    },
    [dispatch],
  );

  const value = useMemo(
    (): AnalyticsFacade => ({
      available,
      trackEvent,
    }),
    [available, trackEvent],
  );

  return (
    <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>
  );
}

export function useAnalytics(): AnalyticsFacade {
  const value = useContext(AnalyticsContext);
  if (!value) {
    throw new Error("useAnalytics requires AnalyticsProvider");
  }
  return value;
}

export function usePageViewTracking(): void {
  const { trackEvent, available } = useAnalytics();
  const location = useLocation();

  useEffect(() => {
    if (!available) {
      return;
    }
    const path = `${window.location.pathname}${window.location.search}`;
    trackEvent({
      name: AnalyticsEventName.PageView,
      params: {
        page_path: path,
        page_title: document.title,
        page_location: window.location.href,
      },
    });
  }, [available, location.pathname, location.search, trackEvent]);
}