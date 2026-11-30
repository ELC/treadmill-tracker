import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

type ShellPortalHostContextValue = {
  host: HTMLElement | null;
  setHost: (element: HTMLElement | null) => void;
};

const ShellPortalHostContext = createContext<ShellPortalHostContextValue | null>(
  null,
);

export function ShellPortalHostProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const value = useMemo(
    (): ShellPortalHostContextValue => ({ host, setHost }),
    [host],
  );

  return (
    <ShellPortalHostContext.Provider value={value}>
      {children}
    </ShellPortalHostContext.Provider>
  );
}

export function useShellPortalHost(): ShellPortalHostContextValue {
  const value = useContext(ShellPortalHostContext);
  if (!value) {
    throw new Error("useShellPortalHost requires ShellPortalHostProvider");
  }
  return value;
}