export type GtagWindow = Window & {
  dataLayer: unknown[];
  gtag: (...args: unknown[]) => void;
};

export function getGtagWindow(): GtagWindow | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window as unknown as GtagWindow;
}