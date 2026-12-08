import type { WorkoutSetViewParams } from "./workoutSetViewTransition.js";

export const AnalyticsEventName = {
  PageView: "page_view",
  WorkoutStart: "workout_start",
  WorkoutRestart: "workout_restart",
  WorkoutComplete: "workout_complete",
  WorkoutAbandon: "workout_abandon",
  WorkoutPause: "workout_pause",
  WorkoutResume: "workout_resume",
  IntensityChange: "intensity_change",
  WorkoutSetView: "workout_set_view",
  FeedbackSubmit: "feedback_submit",
  FeedbackSubmitError: "feedback_submit_error",
} as const;

export type AnalyticsEventName =
  (typeof AnalyticsEventName)[keyof typeof AnalyticsEventName];

export type WorkoutAnalyticsSource = "catalog" | "custom";

export type AnalyticsScalarParam = string | number | boolean;

export type AnalyticsEventParams = Record<string, AnalyticsScalarParam>;

export type WorkoutEventBaseParams = {
  workout_name: string;
  workout_source: WorkoutAnalyticsSource;
  set_count: number;
  planned_seconds: number;
};

export type WorkoutStartParams = WorkoutEventBaseParams & {
  speed_intensity: number;
  incline_intensity: number;
};

export type WorkoutRestartParams = WorkoutStartParams;

export type WorkoutCompleteParams = WorkoutEventBaseParams & {
  elapsed_seconds: number;
};

export type WorkoutAbandonParams = WorkoutEventBaseParams & {
  set_index: number;
  elapsed_seconds: number;
};

export type WorkoutPauseParams = WorkoutEventBaseParams & {
  set_index: number;
};

export type WorkoutResumeParams = WorkoutPauseParams;

export type IntensityChangeParams = WorkoutEventBaseParams & {
  speed_intensity: number;
  incline_intensity: number;
  set_index: number;
};

export type PageViewParams = {
  page_path: string;
  page_title: string;
  page_location: string;
};

export type FeedbackSubmitParams = {
  has_contact: boolean;
};

export type FeedbackSubmitErrorParams = FeedbackSubmitParams;

export type { WorkoutSetViewParams } from "./workoutSetViewTransition.js";

export type AnalyticsEventInput =
  | { name: typeof AnalyticsEventName.PageView; params: PageViewParams }
  | { name: typeof AnalyticsEventName.WorkoutStart; params: WorkoutStartParams }
  | { name: typeof AnalyticsEventName.WorkoutRestart; params: WorkoutRestartParams }
  | { name: typeof AnalyticsEventName.WorkoutComplete; params: WorkoutCompleteParams }
  | { name: typeof AnalyticsEventName.WorkoutAbandon; params: WorkoutAbandonParams }
  | { name: typeof AnalyticsEventName.WorkoutPause; params: WorkoutPauseParams }
  | { name: typeof AnalyticsEventName.WorkoutResume; params: WorkoutResumeParams }
  | {
      name: typeof AnalyticsEventName.IntensityChange;
      params: IntensityChangeParams;
    }
  | {
      name: typeof AnalyticsEventName.WorkoutSetView;
      params: WorkoutSetViewParams;
    }
  | {
      name: typeof AnalyticsEventName.FeedbackSubmit;
      params: FeedbackSubmitParams;
    }
  | {
      name: typeof AnalyticsEventName.FeedbackSubmitError;
      params: FeedbackSubmitErrorParams;
    };