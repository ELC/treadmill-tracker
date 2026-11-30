import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

export const ThemePreference = {
  Dark: "dark",
  Light: "light",
} as const;

export type ThemePreference =
  (typeof ThemePreference)[keyof typeof ThemePreference];

const THEME_STORAGE_KEY = "treadmill-tracker-theme";

function readStoredTheme(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === ThemePreference.Dark || stored === ThemePreference.Light) {
      return stored;
    }
  } catch {
    // localStorage unavailable (e.g. private mode)
  }
  return ThemePreference.Dark;
}

function applyThemeToDocument(theme: ThemePreference): void {
  document.documentElement.dataset.theme = theme;
}

type ThemePreferenceContextValue = {
  theme: ThemePreference;
  toggleTheme: () => void;
  setTheme: (theme: ThemePreference) => void;
};

const ThemePreferenceContext = createContext<ThemePreferenceContextValue | null>(
  null,
);

export function ThemePreferenceProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const [theme, setThemeState] = useState<ThemePreference>(() =>
    readStoredTheme(),
  );

  useLayoutEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const persistTheme = useCallback((next: ThemePreference) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore
    }
    applyThemeToDocument(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next =
        current === ThemePreference.Dark
          ? ThemePreference.Light
          : ThemePreference.Dark;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      applyThemeToDocument(next);
      return next;
    });
  }, []);

  const value = useMemo(
    (): ThemePreferenceContextValue => ({
      theme,
      toggleTheme,
      setTheme: persistTheme,
    }),
    [persistTheme, theme, toggleTheme],
  );

  return (
    <ThemePreferenceContext.Provider value={value}>
      {children}
    </ThemePreferenceContext.Provider>
  );
}

export function useThemePreference(): ThemePreferenceContextValue {
  const value = useContext(ThemePreferenceContext);
  if (!value) {
    throw new Error("useThemePreference requires ThemePreferenceProvider");
  }
  return value;
}