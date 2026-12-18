import { v } from "convex/values";
import { mutation, query, QueryCtx, MutationCtx } from "./_generated/server";

const exerciseValidator = v.object({
  id: v.string(),
  nameAr: v.string(),
  nameEn: v.string(),
  muscleAr: v.string(),
  muscleEn: v.string(),
  sets: v.number(),
  targetReps: v.string(),
  restSeconds: v.number(),
  youtubeUrl: v.optional(v.string()),
  notesAr: v.optional(v.string()),
  notesEn: v.optional(v.string()),
});

const logEntryValidator = v.object({
  exerciseId: v.string(),
  nameAr: v.string(),
  nameEn: v.string(),
  sets: v.array(
    v.object({
      weight: v.number(),
      reps: v.number(),
      completed: v.boolean(),
    })
  ),
});

type ExerciseInput = {
  id: string;
  nameAr: string;
  nameEn: string;
  muscleAr: string;
  muscleEn: string;
  sets: number;
  targetReps: string;
  restSeconds: number;
  youtubeUrl?: string;
  notesAr?: string;
  notesEn?: string;
};

type RoutineDayInput = {
  dayOfWeek: number;
  titleAr: string;
  titleEn: string;
  isRestDay: boolean;
  exercises: ExerciseInput[];
};

async function getUserId(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  return identity ? identity.subject : null;
}

export const getDashboardData = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getUserId(ctx);
    if (!userId) return null;

    const [profile, routineDays, logs, customExercises] = await Promise.all([
      ctx.db
        .query("profiles")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .unique(),
      ctx.db
        .query("routineDays")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      ctx.db
        .query("workoutLogs")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      ctx.db
        .query("customExercises")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
    ]);

    return {
      profile: profile ?? { language: "ar" as const },
      routineDays: routineDays.sort((a, b) => a.dayOfWeek - b.dayOfWeek),
      logs,
      customExercises,
    };
  },
});

export const updateLanguage = mutation({
  args: { language: v.union(v.literal("ar"), v.literal("en")) },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { language: args.language });
    } else {
      await ctx.db.insert("profiles", { userId, language: args.language });
    }
  },
});

export const saveRoutineDay = mutation({
  args: {
    dayOfWeek: v.number(),
    titleAr: v.string(),
    titleEn: v.string(),
    isRestDay: v.boolean(),
    exercises: v.array(exerciseValidator),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const existing = await ctx.db
      .query("routineDays")
      .withIndex("by_user_day", (q) =>
        q.eq("userId", userId).eq("dayOfWeek", args.dayOfWeek)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        titleAr: args.titleAr,
        titleEn: args.titleEn,
        isRestDay: args.isRestDay,
        exercises: args.exercises,
      });
    } else {
      await ctx.db.insert("routineDays", { userId, ...args });
    }
  },
});

export const applyPresetRoutine = mutation({
  args: { preset: v.union(v.literal("home"), v.literal("gym")) },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const existing = await ctx.db
      .query("routineDays")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    for (const day of existing) {
      await ctx.db.delete(day._id);
    }

    const homePlan: RoutineDayInput[] = [
      {
        dayOfWeek: 0,
        titleAr: "صدر وأكتاف وترايسبس",
        titleEn: "Push Day",
        isRestDay: false,
        exercises: [
          {
            id: "pushups",
            nameAr: "تمرين الضغط (Push-ups)",
            nameEn: "Push-ups",
            muscleAr: "الصدر",
            muscleEn: "Chest",
            sets: 4,
            targetReps: "12-15",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=IODxDxX7oi4",
            notesAr: "حافظ على استقامة الجسم وانزل ببطء حتى يقترب الصدر من الأرض.",
            notesEn: "Keep your body straight and lower with control.",
          },
          {
            id: "db-shoulder-press",
            nameAr: "ضغط أكتاف بالدامبل",
            nameEn: "Dumbbell Overhead Press",
            muscleAr: "الأكتاف",
            muscleEn: "Shoulders",
            sets: 3,
            targetReps: "10-12",
            restSeconds: 75,
            youtubeUrl: "https://www.youtube.com/watch?v=qEwKCR5JCog",
            notesAr: "شدّ البطن وادفع الدامبل للأعلى دون تقويس أسفل الظهر.",
            notesEn: "Brace your core and press overhead without arching.",
          },
          {
            id: "lateral-raises",
            nameAr: "رفرفة جانبية بالدامبل",
            nameEn: "Dumbbell Lateral Raises",
            muscleAr: "الأكتاف الجانبية",
            muscleEn: "Side Delts",
            sets: 3,
            targetReps: "12-15",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=3VcKaXpzqRo",
            notesAr: "ارفع حتى مستوى الكتف مع ثني خفيف في المرفق.",
            notesEn: "Raise to shoulder height with a slight elbow bend.",
          },
          {
            id: "tricep-ext",
            nameAr: "تمديد ترايسبس فوق الرأس",
            nameEn: "Overhead Tricep Extension",
            muscleAr: "الترايسبس",
            muscleEn: "Triceps",
            sets: 3,
            targetReps: "12",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=YbX7Wd8jQ-Q",
            notesAr: "ثبّت المرفقين بالقرب من الرأس وركّز على التمدد الكامل.",
            notesEn: "Keep elbows tucked close to your head and extend fully.",
          },
        ],
      },
      {
        dayOfWeek: 1,
        titleAr: "ظهر وبايسبس وسواعد",
        titleEn: "Pull Day",
        isRestDay: false,
        exercises: [
          {
            id: "db-row",
            nameAr: "تجديف بالدامبل",
            nameEn: "Dumbbell Bent-Over Row",
            muscleAr: "الظهر",
            muscleEn: "Back",
            sets: 4,
            targetReps: "10-12",
            restSeconds: 75,
            youtubeUrl: "https://www.youtube.com/watch?v=pYcpY20QaE8",
            notesAr: "اسحب المرفق نحو الخصر مع إبقاء الظهر مستقيماً.",
            notesEn: "Pull elbow toward your hip while keeping your back flat.",
          },
          {
            id: "bicep-curls",
            nameAr: "تبادل بايسبس بالدامبل",
            nameEn: "Dumbbell Bicep Curls",
            muscleAr: "البايسبس",
            muscleEn: "Biceps",
            sets: 3,
            targetReps: "12",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=ykJmrZ5v0Oo",
            notesAr: "تجنب مرجحة الجسم وأنزل الوزن بتحكم.",
            notesEn: "Avoid swinging and lower the dumbbells slowly.",
          },
          {
            id: "hammer-curls",
            nameAr: "هامر كيرل (بايسبس وسواعد)",
            nameEn: "Hammer Curls",
            muscleAr: "السواعد والبايسبس",
            muscleEn: "Forearms & Biceps",
            sets: 3,
            targetReps: "12-15",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=zC3nLlEvin4",
            notesAr: "اجعل قبضتك متقابلة طوال الحركة لاستهداف الساعد.",
            notesEn: "Keep a neutral grip throughout to target forearms.",
          },
        ],
      },
      {
        dayOfWeek: 2,
        titleAr: "يوم راحة واستشفاء",
        titleEn: "Rest Day",
        isRestDay: true,
        exercises: [],
      },
      {
        dayOfWeek: 3,
        titleAr: "أرجل وبطن (Core)",
        titleEn: "Legs & Core",
        isRestDay: false,
        exercises: [
          {
            id: "goblet-squat",
            nameAr: "سكوات بالدامبل",
            nameEn: "Goblet Squat",
            muscleAr: "الأرجل",
            muscleEn: "Legs",
            sets: 4,
            targetReps: "12",
            restSeconds: 90,
            youtubeUrl: "https://www.youtube.com/watch?v=MeIiIdhvXT4",
            notesAr: "أبقِ الصدر مرفوعاً وانزل حتى توازي الفخذ للأرض.",
            notesEn: "Keep chest up and squat to parallel.",
          },
          {
            id: "wall-sit",
            nameAr: "الجلوس على الحائط (ثبات)",
            nameEn: "Wall Sit",
            muscleAr: "الأفخاذ",
            muscleEn: "Quads",
            sets: 3,
            targetReps: "60-90s",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=y-wV4Venusw",
            notesAr: "اجعل الركبتين بزاوية 90 درجة وظهرك ملاصقاً للحائط.",
            notesEn: "Hold knees at 90 degrees with back flat against the wall.",
          },
          {
            id: "plank",
            nameAr: "تمرين البلانك (Plank)",
            nameEn: "Plank",
            muscleAr: "البطن",
            muscleEn: "Core",
            sets: 3,
            targetReps: "60-90s",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=ASdvN_XEl_c",
            notesAr: "حافظ على جسمك كخط مستقيم وشدّ عضلات البطن.",
            notesEn: "Keep a straight line from head to heels and brace core.",
          },
        ],
      },
      {
        dayOfWeek: 4,
        titleAr: "جزء علوي وسواعد",
        titleEn: "Upper Body",
        isRestDay: false,
        exercises: [
          {
            id: "floor-press",
            nameAr: "ضغط صدر أرضي بالدامبل",
            nameEn: "Dumbbell Floor Press",
            muscleAr: "الصدر",
            muscleEn: "Chest",
            sets: 4,
            targetReps: "10-12",
            restSeconds: 75,
            youtubeUrl: "https://www.youtube.com/watch?v=uUGDRwge4F8",
            notesAr: "توقف لحظة عند ملامسة المرفق للأرض ثم ادفع بقوة.",
            notesEn: "Pause briefly when elbows touch the floor, then press up.",
          },
          {
            id: "wrist-curls",
            nameAr: "تمرين معصم وسواعد بالدامبل",
            nameEn: "Dumbbell Wrist Curls",
            muscleAr: "السواعد",
            muscleEn: "Forearms",
            sets: 3,
            targetReps: "15-20",
            restSeconds: 45,
            youtubeUrl: "https://www.youtube.com/watch?v=3VLTzIrnb5g",
            notesAr: "اسند الساعد على الركبة وحرّك المعصم فقط.",
            notesEn: "Rest forearms on thighs and curl with your wrists only.",
          },
        ],
      },
      {
        dayOfWeek: 5,
        titleAr: "يوم عطلة / راحة",
        titleEn: "Rest Day",
        isRestDay: true,
        exercises: [],
      },
      {
        dayOfWeek: 6,
        titleAr: "أذرع وبطن",
        titleEn: "Arms & Core",
        isRestDay: false,
        exercises: [
          {
            id: "bicep-curls-2",
            nameAr: "بايسبس بالدامبل",
            nameEn: "Dumbbell Bicep Curls",
            muscleAr: "البايسبس",
            muscleEn: "Biceps",
            sets: 4,
            targetReps: "12",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=ykJmrZ5v0Oo",
            notesAr: "تركيز على العصر العضلي في الأعلى.",
            notesEn: "Squeeze at the top of each rep.",
          },
          {
            id: "tricep-ext-2",
            nameAr: "تمديد ترايسبس فوق الرأس",
            nameEn: "Overhead Tricep Extension",
            muscleAr: "الترايسبس",
            muscleEn: "Triceps",
            sets: 4,
            targetReps: "12",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=YbX7Wd8jQ-Q",
            notesAr: "انزل ببطء خلف الرأس ثم مدّ الذراعين بالكامل.",
            notesEn: "Lower slowly behind head and extend fully.",
          },
        ],
      },
    ];

    const gymPlan: RoutineDayInput[] = [
      {
        dayOfWeek: 0,
        titleAr: "دفع (صدر + أكتاف + ترايسبس)",
        titleEn: "Push Day",
        isRestDay: false,
        exercises: [
          {
            id: "bench-press",
            nameAr: "بنش بريس مستوي (Bench Press)",
            nameEn: "Barbell Bench Press",
            muscleAr: "الصدر",
            muscleEn: "Chest",
            sets: 4,
            targetReps: "8-10",
            restSeconds: 120,
            youtubeUrl: "https://www.youtube.com/watch?v=rT7DgCr-3pg",
            notesAr: "ثبّت القدمين بالأرض وأنزل البار إلى منتصف الصدر بتحكم.",
            notesEn: "Plant your feet and lower the bar to mid-chest with control.",
          },
          {
            id: "incline-db",
            nameAr: "ضغط صدر مائل بالدامبل",
            nameEn: "Incline Dumbbell Press",
            muscleAr: "الصدر العلوي",
            muscleEn: "Upper Chest",
            sets: 3,
            targetReps: "10-12",
            restSeconds: 90,
            youtubeUrl: "https://www.youtube.com/watch?v=8iPEnn-ltC8",
            notesAr: "اضبط المقعد على زاوية 30 درجة لتركيز أفضل على الصدر العلوي.",
            notesEn: "Set bench to 30 degrees to target upper chest.",
          },
          {
            id: "lateral-raises-g",
            nameAr: "رفرفة جانبية بالدامبل",
            nameEn: "Lateral Raises",
            muscleAr: "الأكتاف",
            muscleEn: "Shoulders",
            sets: 4,
            targetReps: "12-15",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=3VcKaXpzqRo",
            notesAr: "ارفع ببطء دون استخدام الزخم.",
            notesEn: "Lift with control and avoid momentum.",
          },
          {
            id: "tricep-pushdown",
            nameAr: "دفع ترايسبس بالكابل",
            nameEn: "Cable Tricep Pushdown",
            muscleAr: "الترايسبس",
            muscleEn: "Triceps",
            sets: 3,
            targetReps: "12-15",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=2-LAMcpzODU",
            notesAr: "ثبّت المرفقين بجانب الجسم وافتح الحبل في الأسفل.",
            notesEn: "Pin elbows to your sides and spread the rope at the bottom.",
          },
        ],
      },
      {
        dayOfWeek: 1,
        titleAr: "سحب (ظهر + بايسبس)",
        titleEn: "Pull Day",
        isRestDay: false,
        exercises: [
          {
            id: "lat-pulldown",
            nameAr: "سحب عالي للظهر (Lat Pulldown)",
            nameEn: "Lat Pulldown",
            muscleAr: "الظهر",
            muscleEn: "Back",
            sets: 4,
            targetReps: "10-12",
            restSeconds: 90,
            youtubeUrl: "https://www.youtube.com/watch?v=CAwf7n6Luuc",
            notesAr: "اسحب البار نحو أعلى الصدر مع عصر لوحي الكتف.",
            notesEn: "Pull bar to upper chest and squeeze shoulder blades.",
          },
          {
            id: "seated-row",
            nameAr: "تجديف أرضي بالكابل",
            nameEn: "Seated Cable Row",
            muscleAr: "وسط الظهر",
            muscleEn: "Mid Back",
            sets: 3,
            targetReps: "10-12",
            restSeconds: 90,
            youtubeUrl: "https://www.youtube.com/watch?v=GZbfZ033f74",
            notesAr: "أبقِ الظهر مستقيماً واسحب المقبض نحو البطن.",
            notesEn: "Keep torso upright and pull handle to your midsection.",
          },
          {
            id: "ez-curl",
            nameAr: "بايسبس بالبار المتعرج",
            nameEn: "EZ-Bar Bicep Curl",
            muscleAr: "البايسبس",
            muscleEn: "Biceps",
            sets: 3,
            targetReps: "10-12",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=kwG2ipFRgfo",
            notesAr: "ارفع البار دون تحريك الكتفين للأمام.",
            notesEn: "Curl smoothly without swinging your shoulders.",
          },
        ],
      },
      {
        dayOfWeek: 2,
        titleAr: "أرجل وبطن",
        titleEn: "Leg Day",
        isRestDay: false,
        exercises: [
          {
            id: "barbell-squat",
            nameAr: "سكوات بالبار (Squat)",
            nameEn: "Barbell Back Squat",
            muscleAr: "الأرجل",
            muscleEn: "Legs",
            sets: 4,
            targetReps: "8-10",
            restSeconds: 120,
            youtubeUrl: "https://www.youtube.com/watch?v=ultWZbUMPL8",
            notesAr: "شدّ البطن وادفع الركبتين للخارج قليلاً أثناء النزول.",
            notesEn: "Brace core and keep knees tracking over toes.",
          },
          {
            id: "leg-press",
            nameAr: "دفع أرجل بالجهاز (Leg Press)",
            nameEn: "Leg Press",
            muscleAr: "الأفخاذ",
            muscleEn: "Quads",
            sets: 3,
            targetReps: "12",
            restSeconds: 90,
            youtubeUrl: "https://www.youtube.com/watch?v=IZxyjW7MPJQ",
            notesAr: "لا تغلق الركبتين بالكامل عند الدفع للأعلى.",
            notesEn: "Do not lock out your knees at the top.",
          },
          {
            id: "rdl",
            nameAr: "رفعة ميتة رومانية (RDL)",
            nameEn: "Romanian Deadlift",
            muscleAr: "الخلفية",
            muscleEn: "Hamstrings",
            sets: 3,
            targetReps: "10-12",
            restSeconds: 90,
            youtubeUrl: "https://www.youtube.com/watch?v=JCXUYuzwNrM",
            notesAr: "ادفع الحوض للخلف مع ثني خفيف جداً في الركبة.",
            notesEn: "Hinge at the hips with a slight knee bend.",
          },
        ],
      },
      {
        dayOfWeek: 3,
        titleAr: "يوم راحة",
        titleEn: "Rest Day",
        isRestDay: true,
        exercises: [],
      },
      {
        dayOfWeek: 4,
        titleAr: "علوي (صدر + ظهر + أكتاف)",
        titleEn: "Upper Body",
        isRestDay: false,
        exercises: [
          {
            id: "incline-db-2",
            nameAr: "ضغط صدر مائل بالدامبل",
            nameEn: "Incline Dumbbell Press",
            muscleAr: "الصدر",
            muscleEn: "Chest",
            sets: 4,
            targetReps: "10",
            restSeconds: 90,
            youtubeUrl: "https://www.youtube.com/watch?v=8iPEnn-ltC8",
            notesAr: "تركيز على النزول البطيء.",
            notesEn: "Focus on a slow eccentric phase.",
          },
          {
            id: "lat-pulldown-2",
            nameAr: "سحب عالي للظهر",
            nameEn: "Lat Pulldown",
            muscleAr: "الظهر",
            muscleEn: "Back",
            sets: 4,
            targetReps: "10-12",
            restSeconds: 90,
            youtubeUrl: "https://www.youtube.com/watch?v=CAwf7n6Luuc",
            notesAr: "اسحب بالمرفقين لأسفل.",
            notesEn: "Drive elbows down toward your sides.",
          },
        ],
      },
      {
        dayOfWeek: 5,
        titleAr: "يوم عطلة / راحة",
        titleEn: "Rest Day",
        isRestDay: true,
        exercises: [],
      },
      {
        dayOfWeek: 6,
        titleAr: "أذرع وبطن",
        titleEn: "Arms & Core",
        isRestDay: false,
        exercises: [
          {
            id: "hammer-curls-g",
            nameAr: "هامر كيرل بالدامبل",
            nameEn: "Hammer Curls",
            muscleAr: "البايسبس والسواعد",
            muscleEn: "Biceps & Forearms",
            sets: 3,
            targetReps: "12",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=zC3nLlEvin4",
            notesAr: "حركة ثابتة بدون مرجحة.",
            notesEn: "Strict reps with no swinging.",
          },
          {
            id: "tricep-pushdown-2",
            nameAr: "دفع ترايسبس بالكابل",
            nameEn: "Cable Tricep Pushdown",
            muscleAr: "الترايسبس",
            muscleEn: "Triceps",
            sets: 3,
            targetReps: "12-15",
            restSeconds: 60,
            youtubeUrl: "https://www.youtube.com/watch?v=2-LAMcpzODU",
            notesAr: "عصر كامل في نهاية الحركة.",
            notesEn: "Full contraction at the bottom.",
          },
        ],
      },
    ];

    const plan = args.preset === "home" ? homePlan : gymPlan;
    for (const day of plan) {
      await ctx.db.insert("routineDays", { userId, ...day });
    }
  },
});

export const saveWorkoutLog = mutation({
  args: {
    date: v.string(),
    status: v.union(v.literal("completed"), v.literal("rest")),
    dayTitleAr: v.string(),
    dayTitleEn: v.string(),
    durationMinutes: v.optional(v.number()),
    entries: v.array(logEntryValidator),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const existing = await ctx.db
      .query("workoutLogs")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", userId).eq("date", args.date)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        status: args.status,
        dayTitleAr: args.dayTitleAr,
        dayTitleEn: args.dayTitleEn,
        durationMinutes: args.durationMinutes,
        entries: args.entries,
      });
    } else {
      await ctx.db.insert("workoutLogs", { userId, ...args });
    }
  },
});

export const deleteWorkoutLog = mutation({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    if (!userId) throw new Error("Unauthorized");

    const existing = await ctx.db
      .query("workoutLogs")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", userId).eq("date", args.date)
      )
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
    }
  },
});

export const addCustomExercise = mutation({
  args: {
    nameAr: v.string(),
    nameEn: v.string(),
    muscleAr: v.string(),
    muscleEn: v.string(),
    youtubeUrl: v.string(),
    notesAr: v.string(),
    notesEn: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    await ctx.db.insert("customExercises", { userId, ...args });
  },
});

export const deleteCustomExercise = mutation({
  args: { id: v.id("customExercises") },
  handler: async (ctx, args) => {
    const userId = await getUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    const doc = await ctx.db.get(args.id);
    if (doc && doc.userId === userId) {
      await ctx.db.delete(args.id);
    }
  },
});