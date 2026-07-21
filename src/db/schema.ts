import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  integer,
  decimal,
  text,
  jsonb,
  boolean,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  avatar: varchar("avatar", { length: 500 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const runs = pgTable("runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  date: timestamp("date", { withTimezone: true }).notNull(),
  title: varchar("title", { length: 255 }),
  distance: decimal("distance", { precision: 10, scale: 2 }).notNull(),
  duration: integer("duration").notNull(), // seconds
  avgPace: integer("avg_pace"), // seconds per km
  avgHR: integer("avg_hr"),
  maxHR: integer("max_hr"),
  calories: integer("calories"),
  elevation: integer("elevation"), // meters gained
  notes: text("notes"),
  sourceType: varchar("source_type", { length: 20 }), // 'manual', 'tcx', 'gpx'
  sourceFile: varchar("source_file", { length: 500 }), // original filename
  rawData: jsonb("raw_data").$type<RunRawData>(), // parsed track points
  programId: uuid("program_id"), // linked training program
  programWeek: integer("program_week"),
  programDay: integer("program_day"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const vo2maxRecords = pgTable("vo2max_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  date: timestamp("date", { withTimezone: true }).notNull(),
  vo2max: decimal("vo2max", { precision: 5, scale: 1 }).notNull(),
  method: varchar("method", { length: 100 }),
  restingHR: integer("resting_hr"),
  maxHR: integer("max_hr"),
  notes: text("notes"),
  runId: uuid("run_id"), // linked run for auto-sync records
  autoSync: boolean("auto_sync").default(false), // true if auto-calculated from run
  confidence: varchar("confidence", { length: 10 }), // "high", "medium", "low"
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const coachingSessions = pgTable("coaching_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  date: timestamp("date", { withTimezone: true }).notNull(),
  topic: varchar("topic", { length: 255 }).notNull(),
  messages: jsonb("messages").notNull().$type<CoachingMessage[]>().default([]),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type TrackPoint = {
  time: string;
  lat?: number;
  lon?: number;
  elevation?: number;
  hr?: number;
  distance?: number;
  cadence?: number;
  speed?: number;
};

export type RunRawData = {
  trackPoints: TrackPoint[];
  totalDistance?: number;
  totalTime?: number;
  avgHR?: number;
  maxHR?: number;
  avgSpeed?: number;
  maxSpeed?: number;
  elevationGain?: number;
  elevationLoss?: number;
};

export type CoachingMessage = {
  id: string;
  role: "user" | "coach";
  content: string;
  timestamp: string;
};

export const trainingPrograms = pgTable("training_programs", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  distance: varchar("distance", { length: 10 }).notNull(), // 5k, 10k, 21k, 42k
  level: varchar("level", { length: 50 }).notNull(), // beginner, intermediate, advanced
  durationWeeks: integer("duration_weeks").notNull(),
  description: text("description").notNull(),
  schedule: jsonb("schedule").notNull().$type<ProgramSchedule>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const userPrograms = pgTable("user_programs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  programId: uuid("program_id")
    .notNull()
    .references(() => trainingPrograms.id, { onDelete: "cascade" }),
  startDate: timestamp("start_date", { withTimezone: true }).notNull(),
  currentWeek: integer("current_week").notNull().default(1),
  currentDay: integer("current_day").notNull().default(1),
  status: varchar("status", { length: 50 }).notNull().default("active"), // active, completed, paused
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type ProgramDay = {
  day: number;
  type: "easy" | "tempo" | "interval" | "long" | "rest" | "cross" | "race" | "recovery" | "stride" | "hill" | "progression";
  title: string;
  titleId: string;
  distance?: number;
  duration?: number;
  description: string;
  descriptionId: string;
  pace?: string;
  completed?: boolean;
};

export type ProgramWeek = {
  week: number;
  label: string;
  labelId: string;
  totalDistance: number;
  days: ProgramDay[];
};

export type ProgramSchedule = {
  weeks: ProgramWeek[];
};

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Run = typeof runs.$inferSelect;
export type NewRun = typeof runs.$inferInsert;
export type Vo2maxRecord = typeof vo2maxRecords.$inferSelect;
export type CoachingSession = typeof coachingSessions.$inferSelect;
export type TrainingProgram = typeof trainingPrograms.$inferSelect;
export type UserProgram = typeof userPrograms.$inferSelect;
