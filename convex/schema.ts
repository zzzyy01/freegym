import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  profiles: defineTable({ userId: v.string(), language: v.union(v.literal("ar"), v.literal("en")) }).index("by_user", ["userId"]),
  routineDays: defineTable({ userId: v.string(), dayOfWeek: v.number(), titleAr: v.string(), titleEn: v.string(), isRestDay: v.boolean(), exercises: v.array(v.object({ id: v.string(), nameAr: v.string(), nameEn: v.string(), muscleAr: v.string(), muscleEn: v.string(), sets: v.number(), targetReps: v.string(), restSeconds: v.number(), youtubeUrl: v.optional(v.string()), notesAr: v.optional(v.string()), notesEn: v.optional(v.string()) })) }).index("by_user", ["userId"]).index("by_user_day", ["userId", "dayOfWeek"]),
  workoutLogs: defineTable({ userId: v.string(), date: v.string(), status: v.union(v.literal("completed"), v.literal("rest")), dayTitleAr: v.string(), dayTitleEn: v.string(), durationMinutes: v.optional(v.number()), entries: v.array(v.object({ exerciseId: v.string(), nameAr: v.string(), nameEn: v.string(), sets: v.array(v.object({ weight: v.number(), reps: v.number(), completed: v.boolean() })) })) }).index("by_user", ["userId"]).index("by_user_date", ["userId", "date"]),
  customExercises: defineTable({ userId: v.string(), nameAr: v.string(), nameEn: v.string(), muscleAr: v.string(), muscleEn: v.string(), youtubeUrl: v.string(), notesAr: v.string(), notesEn: v.string() }).index("by_user", ["userId"]),
});