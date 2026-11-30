import { useState, type ReactElement } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import styles from "./WorkoutEditPage.module.scss";
import setPanelStyles from "./SetPanel.module.scss";

import {
  newWorkoutId,
  Workout,
  useCreateEmptyWorkout,
  useDeleteWorkout,
  useIsCatalogWorkoutKey,
  useSaveWorkout,
  useWorkoutByKey,
  type WorkoutId,
} from "@shared/data";
import { WorkoutEditorSetIndicators } from "../WorkoutEditorSetIndicators/WorkoutEditorSetIndicators.js";
import { SHELL_NAV_CHEVRON_ICON } from "../shellNavIcon.js";
import {
  clipInclinePercentDraftInput,
  clipSpeedKmhDraftInput,
  newWorkoutSetDraft,
  workoutSetDraftFromWorkoutSet,
  workoutSetsFromDrafts,
  type WorkoutSetDraft,
} from "./workoutSetDraft.js";

export const WorkoutEditPageModes = {
  Create: "create",
  Edit: "edit",
} as const;

export type WorkoutEditPageMode =
  (typeof WorkoutEditPageModes)[keyof typeof WorkoutEditPageModes];

type WorkoutEditPageProps = {
  mode: WorkoutEditPageMode;
};

type WorkoutEditDraft = {
  workoutId: WorkoutId;
  name: string;
  sets: WorkoutSetDraft[];
};

function initialDraftFromWorkout(workout: Workout): WorkoutEditDraft {
  return {
    workoutId: workout.id,
    name: workout.name,
    sets: workout.sets.map((set) => workoutSetDraftFromWorkoutSet(set)),
  };
}

export function WorkoutEditPage({ mode }: WorkoutEditPageProps): ReactElement {
  const { workoutKey } = useParams();
  const navigate = useNavigate();
  const saveWorkout = useSaveWorkout();
  const deleteWorkout = useDeleteWorkout();
  const createEmptyWorkout = useCreateEmptyWorkout();
  const isCatalogWorkoutKey = useIsCatalogWorkoutKey();

  const loadedWorkout = useWorkoutByKey(
    mode === WorkoutEditPageModes.Edit ? workoutKey : null,
  );

  const isCatalogEdit =
    mode === WorkoutEditPageModes.Edit &&
    workoutKey !== undefined &&
    isCatalogWorkoutKey(workoutKey);

  const [draft, setDraft] = useState<WorkoutEditDraft>(() => {
    if (mode === WorkoutEditPageModes.Create) {
      return initialDraftFromWorkout(createEmptyWorkout());
    }
    if (loadedWorkout && isCatalogEdit) {
      const catalogCopy = new Workout(
        loadedWorkout.name,
        loadedWorkout.sets,
        newWorkoutId(),
      );
      return initialDraftFromWorkout(catalogCopy);
    }
    if (loadedWorkout) {
      return initialDraftFromWorkout(loadedWorkout);
    }
    return initialDraftFromWorkout(createEmptyWorkout());
  });

  const [activeSetIndex, setActiveSetIndex] = useState(0);

  if (mode === WorkoutEditPageModes.Edit && loadedWorkout === null) {
    return (
      <div className={styles.workoutEditor} data-testid="workout-editor-missing">
        <p className={styles.workoutEditorMessage}>Workout not found.</p>
        <Link
          className={styles.workoutEditorBack}
          data-testid="workout-editor-back"
          to="/plan"
          aria-label="Back to planning"
        >
          {SHELL_NAV_CHEVRON_ICON}
        </Link>
      </div>
    );
  }

  const activeSet = draft.sets[activeSetIndex];
  const canGoPrevious = activeSetIndex > 0;
  const canGoNext = activeSetIndex < draft.sets.length - 1;

  const updateSet = (clientKey: string, patch: Partial<WorkoutSetDraft>): void => {
    setDraft((current) => {
      const sets = current.sets.map((set) => {
        if (set.clientKey !== clientKey) {
          return set;
        }
        return { ...set, ...patch };
      });
      return { ...current, sets };
    });
  };

  const handleAddSet = (): void => {
    const insertIndex = activeSetIndex + 1;
    setDraft((current) => {
      const newSet = newWorkoutSetDraft(insertIndex);
      const sets = [
        ...current.sets.slice(0, insertIndex),
        newSet,
        ...current.sets.slice(insertIndex),
      ];
      setActiveSetIndex(insertIndex);
      return { ...current, sets };
    });
  };

  const handleRemoveActiveSet = (): void => {
    if (!activeSet || draft.sets.length <= 1) {
      return;
    }
    const removedIndex = activeSetIndex;
    setDraft((current) => {
      const sets = current.sets.filter((set) => set.clientKey !== activeSet.clientKey);
      const nextIndex = Math.min(removedIndex, sets.length - 1);
      setActiveSetIndex(nextIndex);
      return { ...current, sets };
    });
  };

  const handleSave = (): void => {
    const sets = workoutSetsFromDrafts(draft.sets);
    const workout = new Workout(draft.name, sets, draft.workoutId);
    saveWorkout(workout);
    void navigate("/plan");
  };

  const handleDelete = (): void => {
    if (loadedWorkout === null) {
      return;
    }
    deleteWorkout(loadedWorkout.id);
    void navigate("/plan");
  };

  const setPanel =
    activeSet ?
      <div
        className={styles.workoutEditorSetPanelWrap}
        data-testid={`workout-editor-set-${String(activeSetIndex)}`}
      >
        <section className={[setPanelStyles.setPanel, setPanelStyles.setPanelCurrent, styles.workoutEditorSetPanel].join(" ")}>
        <label className={styles.workoutEditorSetDurationLabel}>
          <span
            className={[
              styles.workoutEditorFieldHint,
              styles.workoutEditorFieldHintSet,
              styles.workoutEditorFieldHintDuration,
            ].join(" ")}
          >
            Duration (sec)
          </span>
          <input
            className={[styles.workoutEditorSetField, styles.workoutEditorSetFieldDuration].join(" ")}
            data-testid={`workout-editor-set-duration-${String(activeSetIndex)}`}
            inputMode="numeric"
            value={activeSet.durationSeconds}
            onChange={(event) => {
              updateSet(activeSet.clientKey, {
                durationSeconds: event.target.value,
              });
            }}
          />
        </label>
        <dl className={setPanelStyles.setPanelMetrics}>
          <div className={setPanelStyles.setPanelMetric} aria-hidden="true">
            <dt className={setPanelStyles.setPanelMetricName}>Duration</dt>
            <dd className={setPanelStyles.setPanelMetricValue}> </dd>
          </div>
          <div className={setPanelStyles.setPanelMetric}>
            <dt className={setPanelStyles.setPanelMetricName}>Speed (km/h)</dt>
            <dd className={setPanelStyles.setPanelMetricValue}>
              <input
                className={[styles.workoutEditorSetField, styles.workoutEditorSetFieldMetric].join(" ")}
                data-testid={`workout-editor-set-speed-${String(activeSetIndex)}`}
                type="text"
                inputMode="decimal"
                step="0.5"
                value={activeSet.speedKmh}
                onChange={(event) => {
                  updateSet(activeSet.clientKey, {
                    speedKmh: event.target.value,
                  });
                }}
                onBlur={(event) => {
                  updateSet(activeSet.clientKey, {
                    speedKmh: clipSpeedKmhDraftInput(event.target.value),
                  });
                }}
              />
            </dd>
          </div>
          <div className={setPanelStyles.setPanelMetric}>
            <dt className={setPanelStyles.setPanelMetricName}>Incline</dt>
            <dd className={setPanelStyles.setPanelMetricValue}>
              <input
                className={[styles.workoutEditorSetField, styles.workoutEditorSetFieldMetric].join(" ")}
                data-testid={`workout-editor-set-incline-${String(activeSetIndex)}`}
                type="text"
                inputMode="numeric"
                step="1"
                value={activeSet.inclinePercent}
                onChange={(event) => {
                  updateSet(activeSet.clientKey, {
                    inclinePercent: event.target.value,
                  });
                }}
                onBlur={(event) => {
                  updateSet(activeSet.clientKey, {
                    inclinePercent: clipInclinePercentDraftInput(event.target.value),
                  });
                }}
              />
            </dd>
          </div>
        </dl>
        <label className={styles.workoutEditorSetNameLabel}>
          <span
            className={[
              styles.workoutEditorFieldHint,
              styles.workoutEditorFieldHintSet,
              styles.workoutEditorFieldHintSetName,
            ].join(" ")}
          >
            Set name
          </span>
          <input
            className={[styles.workoutEditorSetField, styles.workoutEditorSetFieldName].join(" ")}
            data-testid={`workout-editor-set-name-${String(activeSetIndex)}`}
            value={activeSet.name}
            onChange={(event) => {
              updateSet(activeSet.clientKey, { name: event.target.value });
            }}
          />
        </label>
        </section>
      </div>
    : null;

  return (
    <div className={styles.workoutEditor} data-testid="workout-editor">
      <div className={styles.workoutEditorBody}>
        <header className={styles.workoutEditorHeader}>
          <Link
            className={styles.workoutEditorBack}
            data-testid="workout-editor-back"
            to="/plan"
            aria-label="Back to planning"
          >
            {SHELL_NAV_CHEVRON_ICON}
          </Link>
          <label className={styles.workoutEditorTitleField}>
            <span className={[styles.workoutEditorFieldHint, styles.workoutEditorFieldHintWorkout].join(" ")}>
              Workout name
            </span>
            <textarea
              className={styles.workoutEditorTitleInput}
              data-testid="workout-editor-name"
              value={draft.name}
              rows={1}
              onChange={(event) => {
                setDraft((current) => ({ ...current, name: event.target.value }));
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                }
              }}
            />
          </label>
        </header>
        <div className={styles.workoutEditorFocus}>{setPanel}</div>
      </div>
      <footer className={styles.workoutEditorFooter}>
        <WorkoutEditorSetIndicators
          setCount={draft.sets.length}
          activeSetIndex={activeSetIndex}
          onSelectSet={setActiveSetIndex}
        />
        <div className={styles.workoutEditorControls} data-testid="workout-editor-controls">
          <button
            type="button"
            className={[styles.workoutEditorControl, styles.workoutEditorControlNav, styles.workoutEditorControlNavPrevious].join(" ")}
            data-testid="workout-editor-previous-set"
            aria-label="Previous set"
            disabled={!canGoPrevious}
            onClick={() => {
              setActiveSetIndex((index) => Math.max(0, index - 1));
            }}
          >
            {SHELL_NAV_CHEVRON_ICON}
          </button>
          <button
            type="button"
            className={[styles.workoutEditorControl, styles.workoutEditorControlPrimary].join(" ")}
            data-testid="workout-editor-add-set"
            aria-label="Add set"
            onClick={handleAddSet}
          >
            Add set
          </button>
          <button
            type="button"
            className={[styles.workoutEditorControl, styles.workoutEditorControlNav].join(" ")}
            data-testid="workout-editor-next-set"
            aria-label="Next set"
            disabled={!canGoNext}
            onClick={() => {
              setActiveSetIndex((index) =>
                Math.min(draft.sets.length - 1, index + 1),
              );
            }}
          >
            {SHELL_NAV_CHEVRON_ICON}
          </button>
        </div>
        <div className={styles.workoutEditorActions}>
          <button
            type="button"
            className={styles.workoutEditorDeleteSet}
            data-testid={`workout-editor-remove-set-${String(activeSetIndex)}`}
            disabled={draft.sets.length <= 1}
            onClick={handleRemoveActiveSet}
          >
            Delete set
          </button>
          <button
            type="button"
            className={styles.workoutEditorSave}
            data-testid="workout-editor-save"
            onClick={handleSave}
          >
            Save workout
          </button>
          {mode === WorkoutEditPageModes.Edit && !isCatalogEdit ? (
            <button
              type="button"
              className={styles.workoutEditorDelete}
              data-testid="workout-editor-delete"
              onClick={handleDelete}
            >
              Delete workout
            </button>
          ) : null}
        </div>
      </footer>
    </div>
  );
}
