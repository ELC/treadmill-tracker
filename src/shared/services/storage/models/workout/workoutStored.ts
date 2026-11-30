import { z } from "zod";

import { workoutIdSchema } from "../../../../data/models/types.js";

const storedWorkoutSetSchema = z.object({
  name: z.string().min(1),
  durationSeconds: z.number().int().positive(),
  speedKmh: z.number(),
  inclinePercent: z.number(),
});

export type StoredWorkoutSet = z.infer<typeof storedWorkoutSetSchema>;

/** `id` is absent on records written before ids were persisted (pre-v1). */
export const storedWorkoutSchema = z.object({
  id: workoutIdSchema.optional(),
  name: z.string().min(1),
  sets: z.array(storedWorkoutSetSchema).min(1),
});

export type StoredWorkout = z.infer<typeof storedWorkoutSchema>;

export const STORED_WORKOUTS_VERSION = 1;

export const WORKOUTS_COLLECTION_FIELD = "workouts";

export function parseStoredWorkoutRecord(record: unknown): StoredWorkout | null {
  const parsed = storedWorkoutSchema.safeParse(record);
  if (!parsed.success) {
    return null;
  }
  return parsed.data;
}