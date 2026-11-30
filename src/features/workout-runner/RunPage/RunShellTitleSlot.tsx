import { createContext, useContext, type ReactElement, type ReactNode } from "react";

type RunShellTitleSlotContextValue = HTMLElement | null;

const RunShellTitleSlotContext = createContext<RunShellTitleSlotContextValue>(null);

type RunShellTitleSlotProviderProps = {
  slot: HTMLElement | null;
  children: ReactNode;
};

export function RunShellTitleSlotProvider({
  slot,
  children,
}: RunShellTitleSlotProviderProps): ReactElement {
  return (
    <RunShellTitleSlotContext.Provider value={slot}>
      {children}
    </RunShellTitleSlotContext.Provider>
  );
}

export function useRunShellTitleSlot(): RunShellTitleSlotContextValue {
  return useContext(RunShellTitleSlotContext);
}