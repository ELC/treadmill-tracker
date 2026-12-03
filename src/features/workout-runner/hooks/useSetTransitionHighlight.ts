import { useState } from "react";

import type { WorkoutSet } from "@shared/data";

import { SetTransitionHighlight } from "../lib/setTransitionHighlight.js";
import type { WorkoutSessionSnapshot } from "../models/index.js";

type HighlightState = {
  lastIndex: number;
  lastSet: WorkoutSet;
  highlight: SetTransitionHighlight;
  transitionId: number;
};

export function useSetTransitionHighlight(
  snapshot: WorkoutSessionSnapshot,
): SetTransitionHighlight {
  const [state, setState] = useState<HighlightState>(() => ({
    lastIndex: snapshot.currentSetIndex,
    lastSet: snapshot.currentSet,
    highlight: SetTransitionHighlight.none(),
    transitionId: 0,
  }));

  if (snapshot.currentSetIndex === state.lastIndex) {
    return state.highlight;
  }

  const nextTransitionId = state.transitionId + 1;
  const nextHighlight = SetTransitionHighlight.between(
    state.lastSet,
    snapshot.currentSet,
    nextTransitionId,
  );
  setState({
    lastIndex: snapshot.currentSetIndex,
    lastSet: snapshot.currentSet,
    highlight: nextHighlight,
    transitionId: nextTransitionId,
  });
  return nextHighlight;
}