import { pgTable, text, integer, real, boolean, jsonb, timestamp, serial } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(), // Clerk user ID
  email: text("email").notNull(),
  name: text("name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  spotifyAccessToken: text("spotify_access_token"),
  spotifyRefreshToken: text("spotify_refresh_token"),
  spotifyTokenExpiry: timestamp("spotify_token_expiry"),
  spotifyConnected: boolean("spotify_connected").default(false),
  onboardingCompleted: boolean("onboarding_completed").default(false),
});

export const userProfiles = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  fitnessLevel: text("fitness_level").notNull(), // beginner | intermediate | advanced
  primaryGoal: text("primary_goal").notNull(), // muscle_gain | fat_loss | endurance | strength | general_fitness
  secondaryGoals: text("secondary_goals").array(),
  equipment: text("equipment").array().notNull(), // bodyweight | dumbbells | barbell | cable | machines | full_gym
  daysPerWeek: integer("days_per_week").notNull(),
  sessionDuration: integer("session_duration").notNull(), // minutes
  planDurationWeeks: integer("plan_duration_weeks").notNull(),
  age: integer("age"),
  weightKg: real("weight_kg"),
  heightCm: real("height_cm"),
  injuries: text("injuries").array(),
  preferredSpotifyPlaylist: text("preferred_spotify_playlist"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const fitnessPlans = pgTable("fitness_plans", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  totalWeeks: integer("total_weeks").notNull(),
  currentWeek: integer("current_week").default(1).notNull(),
  status: text("status").default("active").notNull(), // active | completed | paused
  planData: jsonb("plan_data").notNull(), // full AI-generated plan JSON
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const workoutSessions = pgTable("workout_sessions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  planId: integer("plan_id").references(() => fitnessPlans.id),
  weekNumber: integer("week_number").notNull(),
  dayNumber: integer("day_number").notNull(),
  workoutName: text("workout_name").notNull(),
  status: text("status").default("in_progress").notNull(), // in_progress | completed | skipped
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  durationMinutes: integer("duration_minutes"),
  caloriesBurned: integer("calories_burned"),
  notes: text("notes"),
  spotifyPlaylistId: text("spotify_playlist_id"),
});

export const exerciseLogs = pgTable("exercise_logs", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => workoutSessions.id, { onDelete: "cascade" }),
  exerciseName: text("exercise_name").notNull(),
  exerciseOrder: integer("exercise_order").notNull(),
  sets: jsonb("sets").notNull(), // [{ setNumber, reps, weightKg, completed, rpe }]
  notes: text("notes"),
  completedAt: timestamp("completed_at"),
});

// Types for the AI-generated plan JSON structure
export type PlanData = {
  overview: {
    name: string;
    description: string;
    goal: string;
    philosophy: string;
    progressionStrategy: string;
  };
  weeks: WeekPlan[];
};

export type WeekPlan = {
  weekNumber: number;
  focus: string;
  volumeModifier: number; // 0.8 = deload, 1.0 = normal, 1.2 = overload
  days: WorkoutDay[];
};

export type WorkoutDay = {
  dayNumber: number;
  name: string;
  muscleGroups: string[];
  estimatedDuration: number;
  exercises: Exercise[];
};

export type Exercise = {
  name: string;
  muscleGroup: string;
  equipment: string;
  sets: number;
  reps: string; // "8-12" or "AMRAP" or "60s"
  restSeconds: number;
  rpe?: number; // Rate of Perceived Exertion 1-10
  notes?: string;
  progressionHint?: string;
};

export type ExerciseSet = {
  setNumber: number;
  reps: number;
  weightKg: number;
  completed: boolean;
  rpe?: number;
};
