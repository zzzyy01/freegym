"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Authenticated,
  AuthLoading,
  Unauthenticated,
  useMutation,
} from "convex/react";
import { SignInButton } from "@clerk/nextjs";
import {
  ArrowRight,
  CheckCircle2,
  Coffee,
  Dumbbell,
  Flame,
  Loader2,
  Sparkles,
  Upload,
} from "lucide-react";
import { api } from "../../convex/_generated/api";

interface ImportExercise {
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
}

interface ImportDay {
  dayOfWeek: number;
  dayNameAr: string;
  titleAr: string;
  titleEn: string;
  isRestDay: boolean;
  exercises: ImportExercise[];
}

const WARMUP_EXERCISES: ImportExercise[] = [
  {
    id: "warmup-cat-cow",
    nameAr: "إحماء: تمدد القطة-البقرة (Cat-Cow)",
    nameEn: "Warm-up: Cat-Cow Stretch",
    muscleAr: "إحماء أسفل الظهر",
    muscleEn: "Warm-up",
    sets: 1,
    targetReps: "10 ببطء",
    restSeconds: 30,
    notesAr: "10 تكرارات ببطء لتليين فقرات أسفل الظهر قبل التمرين.",
    notesEn: "10 slow reps to mobilize the lower back before training.",
  },
  {
    id: "warmup-hip-flexor",
    nameAr: "إحماء: إطالة ثنيات الورك (Hip Flexor Stretch)",
    nameEn: "Warm-up: Hip Flexor Stretch",
    muscleAr: "إحماء الورك",
    muscleEn: "Warm-up",
    sets: 1,
    targetReps: "60s/رجل",
    restSeconds: 30,
    notesAr: "دقيقة لكل رجل لفك الشد الناتج عن الجلوس الطويل.",
    notesEn: "1 minute per leg to release tightness from long sitting.",
  },
];

const CUSTOM_UPPER_LOWER_PLAN: ImportDay[] = [
  {
    dayOfWeek: 0,
    dayNameAr: "الأحد",
    titleAr: "الجزء العلوي (Upper Body A) + ساعد",
    titleEn: "Upper Body A + Forearms",
    isRestDay: false,
    exercises: [
      {
        id: "ul-floor-press",
        nameAr: "الضغط على الأرض بالدمبلز (Dumbbell Floor Press)",
        nameEn: "Dumbbell Floor Press",
        muscleAr: "الصدر والترايسبس",
        muscleEn: "Chest & Triceps",
        sets: 4,
        targetReps: "10-12",
        restSeconds: 75,
        youtubeUrl: "https://www.youtube.com/watch?v=uUGDRwge4F8",
        notesAr: "للصدر والترايسبس. توقف لحظة عند ملامسة المرفق للأرض ثم ادفع بقوة.",
        notesEn: "Targets chest and triceps. Pause briefly on the floor, then press up.",
      },
      {
        id: "ul-bent-rows",
        nameAr: "سحب الدمبلز منحنياً (Dumbbell Bent-over Rows)",
        nameEn: "Dumbbell Bent-Over Rows",
        muscleAr: "الظهر",
        muscleEn: "Back",
        sets: 4,
        targetReps: "10-12",
        restSeconds: 75,
        youtubeUrl: "https://www.youtube.com/watch?v=pYcpY20QaE8",
        notesAr: "لسمك وعرض الظهر. أبقِ الظهر مستقيماً واسحب المرفق نحو الخصر.",
        notesEn: "For back thickness and width. Keep back flat and pull elbows to hips.",
      },
      {
        id: "ul-ohp",
        nameAr: "الضغط العسكري للكتف بالدمبلز (Dumbbell Overhead Press)",
        nameEn: "Dumbbell Overhead Press",
        muscleAr: "الأكتاف",
        muscleEn: "Shoulders",
        sets: 3,
        targetReps: "10",
        restSeconds: 75,
        youtubeUrl: "https://www.youtube.com/watch?v=qEwKCR5JCog",
        notesAr: "للأكتاف. شدّ البطن وادفع للأعلى دون تقويس أسفل الظهر.",
        notesEn: "For shoulders. Brace core and press overhead without arching.",
      },
      {
        id: "ul-lat-raises",
        nameAr: "رفرفة جانبية بالدمبلز (Dumbbell Lateral Raises)",
        nameEn: "Dumbbell Lateral Raises",
        muscleAr: "الأكتاف الجانبية",
        muscleEn: "Side Delts",
        sets: 4,
        targetReps: "12-15",
        restSeconds: 60,
        youtubeUrl: "https://www.youtube.com/watch?v=3VcKaXpzqRo",
        notesAr: "لعرض الأكتاف وشكل الـ V. ارفع بتحكم دون مرجحة.",
        notesEn: "For shoulder width and V-taper. Lift smoothly with control.",
      },
      {
        id: "ul-superset-arms",
        nameAr: "ترايسبس خلف الرأس + بايسبس كيرل (Superset)",
        nameEn: "Overhead Tricep Ext + Bicep Curls (Superset)",
        muscleAr: "الذراعين (سوبر سيت)",
        muscleEn: "Arms (Superset)",
        sets: 3,
        targetReps: "12",
        restSeconds: 60,
        youtubeUrl: "https://www.youtube.com/watch?v=YbX7Wd8jQ-Q",
        notesAr: "3 مجموعات × 12 تكرار لكل تمرين بشكل متصل (سوبر سيت).",
        notesEn: "3 sets x 12 reps each back-to-back as a superset.",
      },
      {
        id: "ul-wrist-curls",
        nameAr: "عطف المعصم للأسفل (Dumbbell Wrist Curls)",
        nameEn: "Dumbbell Wrist Curls",
        muscleAr: "باطن الساعد",
        muscleEn: "Inner Forearms",
        sets: 3,
        targetReps: "15",
        restSeconds: 45,
        youtubeUrl: "https://www.youtube.com/watch?v=3VLTzIrnb5g",
        notesAr: "لتضخيم باطن الساعد. اسند الساعد وحرّك المعصم فقط.",
        notesEn: "For inner forearm hypertrophy. Move strictly at the wrists.",
      },
    ],
  },
  {
    dayOfWeek: 1,
    dayNameAr: "الاثنين",
    titleAr: "الجزء السفلي وتقوية الجذع (Lower Body & Core A)",
    titleEn: "Lower Body & Core A",
    isRestDay: false,
    exercises: [
      {
        id: "ul-goblet-squat",
        nameAr: "سكوات جووبلت بالدمبلز (Goblet Squat)",
        nameEn: "Goblet Squat",
        muscleAr: "الأرجل",
        muscleEn: "Legs",
        sets: 4,
        targetReps: "12",
        restSeconds: 90,
        youtubeUrl: "https://www.youtube.com/watch?v=MeIiIdhvXT4",
        notesAr: "أبقِ الصدر مرفوعاً وانزل حتى توازي الفخذ للأرض.",
        notesEn: "Keep chest upright and squat to parallel.",
      },
      {
        id: "ul-rdl-a",
        nameAr: "الرفعة الميتة الرومانية بالدمبلز (Dumbbell RDL)",
        nameEn: "Dumbbell RDL",
        muscleAr: "الأرجل الخلفية وأسفل الظهر",
        muscleEn: "Hamstrings & Lower Back",
        sets: 4,
        targetReps: "10-12",
        restSeconds: 90,
        youtubeUrl: "https://www.youtube.com/watch?v=JCXUYuzwNrM",
        notesAr: "للأرجل الخلفية وأسفل الظهر مع استقامة الظهر تماماً.",
        notesEn: "For hamstrings and lower back while keeping your back completely straight.",
      },
      {
        id: "ul-glute-bridges-a",
        nameAr: "الجسر للأرجل والمؤخرة بالدمبلز (Weighted Glute Bridges)",
        nameEn: "Weighted Glute Bridges",
        muscleAr: "المؤخرة والأرجل",
        muscleEn: "Glutes & Legs",
        sets: 3,
        targetReps: "15",
        restSeconds: 60,
        notesAr: "لتصحيح ميل الحوض وإزالة الضغط عن أسفل الظهر.",
        notesEn: "Helps correct pelvic tilt and relieve lower back stress.",
      },
      {
        id: "ul-bird-dog",
        nameAr: "تمرين الكلب-الطائر (Bird-Dog)",
        nameEn: "Bird-Dog",
        muscleAr: "ثبات الجذع وأسفل الظهر",
        muscleEn: "Core Stability",
        sets: 3,
        targetReps: "10/جانب",
        restSeconds: 45,
        notesAr: "10 تكرارات لكل جانب لثبات وتخفيف آلام أسفل الظهر.",
        notesEn: "10 reps per side for core stability and lower back relief.",
      },
      {
        id: "ul-plank-a",
        nameAr: "بلانك (Plank)",
        nameEn: "Plank",
        muscleAr: "البطن والجذع",
        muscleEn: "Core",
        sets: 3,
        targetReps: "45-60s",
        restSeconds: 60,
        youtubeUrl: "https://www.youtube.com/watch?v=ASdvN_XEl_c",
        notesAr: "3 جولات (45 إلى 60 ثانية بثبات تام).",
        notesEn: "3 sets holding 45-60 seconds with full core tension.",
      },
    ],
  },
  {
    dayOfWeek: 2,
    dayNameAr: "الثلاثاء",
    titleAr: "راحة تامة (Rest Day)",
    titleEn: "Rest Day",
    isRestDay: true,
    exercises: [],
  },
  {
    dayOfWeek: 3,
    dayNameAr: "الأربعاء",
    titleAr: "الجزء العلوي (Upper Body B) + ساعد",
    titleEn: "Upper Body B + Forearms",
    isRestDay: false,
    exercises: [
      {
        id: "ul-one-arm-row",
        nameAr: "سحب ذراع واحدة مستنداً (One-Arm Dumbbell Row)",
        nameEn: "One-Arm Dumbbell Row",
        muscleAr: "الظهر الجانبي",
        muscleEn: "Lats / Back",
        sets: 4,
        targetReps: "10/ذراع",
        restSeconds: 75,
        youtubeUrl: "https://www.youtube.com/watch?v=pYcpY20QaE8",
        notesAr: "10 تكرارات لكل ذراع لعضلات الظهر الجانبية.",
        notesEn: "10 reps per arm targeting the lats.",
      },
      {
        id: "ul-incline-press",
        nameAr: "ضغط الدمبلز المائل (Incline DB Press)",
        nameEn: "Incline Dumbbell Press",
        muscleAr: "الصدر العلوي",
        muscleEn: "Upper Chest",
        sets: 3,
        targetReps: "12",
        restSeconds: 75,
        youtubeUrl: "https://www.youtube.com/watch?v=8iPEnn-ltC8",
        notesAr: "أو الضغط على وسائد مرتفعة للجزء العلوي من الصدر.",
        notesEn: "On an incline bench or elevated pillows for upper chest.",
      },
      {
        id: "ul-rear-delt",
        nameAr: "رفرفة كتف خلفي (Rear Delt Flyes)",
        nameEn: "Rear Delt Flyes",
        muscleAr: "الكتف الخلفي",
        muscleEn: "Rear Delts",
        sets: 3,
        targetReps: "15",
        restSeconds: 60,
        notesAr: "لتحسين وضعية الكتفين والظهر.",
        notesEn: "Improves shoulder and upper-back posture.",
      },
      {
        id: "ul-arnold-press",
        nameAr: "ضغط أرنولد للكتف (Arnold Press)",
        nameEn: "Arnold Press",
        muscleAr: "الأكتاف",
        muscleEn: "Shoulders",
        sets: 3,
        targetReps: "10",
        restSeconds: 75,
        notesAr: "لتغطية جميع زوايا الكتف بتحكم كامل.",
        notesEn: "Covers all shoulder angles with smooth rotation.",
      },
      {
        id: "ul-deadbugs",
        nameAr: "تمرين Deadbugs",
        nameEn: "Deadbugs",
        muscleAr: "البطن العميق",
        muscleEn: "Deep Core",
        sets: 3,
        targetReps: "12",
        restSeconds: 45,
        notesAr: "للبطن العميق وحماية الفقرات؛ أبقِ أسفل الظهر ملاصقاً للأرض.",
        notesEn: "For deep core strength and spine protection; keep lower back flat.",
      },
      {
        id: "ul-reverse-wrist",
        nameAr: "عطف المعصم العكسي (Reverse Wrist Curls)",
        nameEn: "Reverse Wrist Curls",
        muscleAr: "الساعد العلوي",
        muscleEn: "Upper Forearms",
        sets: 3,
        targetReps: "15",
        restSeconds: 45,
        notesAr: "لتضخيم الجزء العلوي للساعد.",
        notesEn: "Targets the upper forearm muscles.",
      },
      {
        id: "ul-farmers-hold",
        nameAr: "الثبات بالأوزان الثقيلة (Farmer's Hold)",
        nameEn: "Farmer's Hold",
        muscleAr: "القبضة والسواعد",
        muscleEn: "Grip & Forearms",
        sets: 3,
        targetReps: "30-45s",
        restSeconds: 60,
        notesAr: "3 جولات لمدة 30-45 ثانية لقوة القبضة وسمك الأوتار.",
        notesEn: "Hold heavy dumbbells for 30-45s for grip strength and tendon thickness.",
      },
    ],
  },
  {
    dayOfWeek: 4,
    dayNameAr: "الخميس",
    titleAr: "الجزء السفلي وتقوية الجذع (Lower Body & Core B)",
    titleEn: "Lower Body & Core B",
    isRestDay: false,
    exercises: [
      {
        id: "ul-lunges",
        nameAr: "لنجز بالدمبلز (Dumbbell Lunges)",
        nameEn: "Dumbbell Lunges",
        muscleAr: "الأرجل",
        muscleEn: "Legs",
        sets: 3,
        targetReps: "10/رجل",
        restSeconds: 75,
        notesAr: "3 مجموعات لكل رجل × 10 تكرارات مع توازن كامل.",
        notesEn: "3 sets x 10 reps per leg with steady balance.",
      },
      {
        id: "ul-rdl-b",
        nameAr: "الرفعة الميتة الرومانية (Dumbbell RDL)",
        nameEn: "Dumbbell RDL",
        muscleAr: "الأرجل الخلفية",
        muscleEn: "Hamstrings",
        sets: 3,
        targetReps: "12",
        restSeconds: 75,
        youtubeUrl: "https://www.youtube.com/watch?v=JCXUYuzwNrM",
        notesAr: "ادفع الحوض للخلف مع الحفاظ على استقامة الظهر.",
        notesEn: "Hinge at the hips while keeping your back flat.",
      },
      {
        id: "ul-glute-bridges-b",
        nameAr: "الجسر للمؤخرة والأرجل (Glute Bridges)",
        nameEn: "Glute Bridges",
        muscleAr: "المؤخرة والأرجل",
        muscleEn: "Glutes & Legs",
        sets: 3,
        targetReps: "15",
        restSeconds: 60,
        notesAr: "اعصر عضلات المؤخرة في الأعلى لمدة ثانية.",
        notesEn: "Squeeze glutes at the top for a brief pause.",
      },
      {
        id: "ul-side-plank",
        nameAr: "بلانك جانبي (Side Plank)",
        nameEn: "Side Plank",
        muscleAr: "البطن الجانبي",
        muscleEn: "Obliques",
        sets: 3,
        targetReps: "30-45s/جهة",
        restSeconds: 45,
        notesAr: "3 جولات لكل جهة مع الحفاظ على استقامة الجسم.",
        notesEn: "3 sets per side keeping a straight body line.",
      },
    ],
  },
  {
    dayOfWeek: 5,
    dayNameAr: "الجمعة",
    titleAr: "راحة تامة (Rest Day)",
    titleEn: "Rest Day",
    isRestDay: true,
    exercises: [],
  },
  {
    dayOfWeek: 6,
    dayNameAr: "السبت",
    titleAr: "راحة تامة (Rest Day)",
    titleEn: "Rest Day",
    isRestDay: true,
    exercises: [],
  },
];

export default function ImportRoutinePage() {
  const router = useRouter();
  const saveRoutineDay = useMutation(api.gym.saveRoutineDay);

  const [includeWarmup, setIncludeWarmup] = useState(true);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showJsonBox, setShowJsonBox] = useState(false);
  const [jsonInput, setJsonInput] = useState("");

  const applyPlan = async (plan: ImportDay[], withWarmup: boolean) => {
    setSaving(true);
    setError(null);
    try {
      for (const day of plan) {
        const dayExercises =
          !day.isRestDay && withWarmup
            ? [
                ...WARMUP_EXERCISES.map((w) => ({
                  ...w,
                  id: `${w.id}-d${day.dayOfWeek}`,
                })),
                ...day.exercises,
              ]
            : day.exercises;

        await saveRoutineDay({
          dayOfWeek: day.dayOfWeek,
          titleAr: day.titleAr,
          titleEn: day.titleEn,
          isRestDay: day.isRestDay,
          exercises: day.isRestDay ? [] : dayExercises,
        });
      }
      setDone(true);
      setTimeout(() => {
        router.push("/");
      }, 1300);
    } catch {
      setError("حدث خطأ أثناء حفظ الجدول. تأكد من تسجيل الدخول وحاول مجدداً.");
    } finally {
      setSaving(false);
    }
  };

  const handleJsonImport = async () => {
    try {
      const parsed = JSON.parse(jsonInput) as ImportDay[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setError("صيغة JSON غير صحيحة؛ يجب أن تكون قائمة بأيام الأسبوع.");
        return;
      }
      await applyPlan(parsed, false);
    } catch {
      setError("تأكد من نسخ كود JSON بالكامل بدون نقص.");
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-zinc-950 text-zinc-100 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-zinc-100"
          >
            <ArrowRight className="w-4 h-4" />
            العودة إلى FreeGym
          </Link>
          <div className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-400" />
            <span className="font-extrabold">FreeGym Import</span>
          </div>
        </div>

        {/* Main Card */}
        <div className="p-6 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              تطبيق جدول جاهز بضغطة زر
            </span>
            <h1 className="text-2xl font-extrabold">
              جدول علوي / سفلي + سواعد وجذع (4 أيام تمرين)
            </h1>
            <p className="text-sm text-zinc-400">
              الأحد والاثنين تمرين • الثلاثاء راحة • الأربعاء والخميس تمرين • الجمعة والسبت راحة.
            </p>
          </div>

          {/* Warmup Toggle */}
          <label className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800 cursor-pointer">
            <input
              type="checkbox"
              checked={includeWarmup}
              onChange={(e) => setIncludeWarmup(e.target.checked)}
              className="w-4 h-4 mt-1 accent-emerald-500"
            />
            <div className="text-xs sm:text-sm">
              <div className="font-bold text-amber-400 flex items-center gap-1.5">
                <Flame className="w-4 h-4" />
                إضافة الإحماء الإجباري في بداية كل يوم تمرين
              </div>
              <p className="text-zinc-400 mt-0.5">
                تمدد القطة-البقرة (10 تكرارات) + إطالة ثنيات الورك (دقيقة لكل رجل).
              </p>
            </div>
          </label>

          {/* Weekly Preview */}
          <div className="grid sm:grid-cols-2 gap-2.5">
            {CUSTOM_UPPER_LOWER_PLAN.map((day) => (
              <div
                key={day.dayOfWeek}
                className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                  day.isRestDay
                    ? "bg-sky-500/10 border-sky-500/30"
                    : "bg-zinc-950/70 border-zinc-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm">{day.dayNameAr}</span>
                  {day.isRestDay ? (
                    <span className="text-sky-400 font-bold flex items-center gap-1">
                      <Coffee className="w-3.5 h-3.5" />
                      راحة
                    </span>
                  ) : (
                    <span className="text-emerald-400 font-bold">
                      {day.exercises.length + (includeWarmup ? 2 : 0)} تمارين
                    </span>
                  )}
                </div>
                <div className="text-zinc-300 font-semibold">{day.titleAr}</div>
                {!day.isRestDay && (
                  <ul className="text-zinc-500 space-y-0.5 pt-1 border-t border-zinc-800/80">
                    {day.exercises.map((ex) => (
                      <li key={ex.id}>
                        • {ex.nameAr} ({ex.sets} × {ex.targetReps})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold">
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <AuthLoading>
            <div className="py-3 text-center text-sm text-zinc-400">
              جاري التحقق من الحساب...
            </div>
          </AuthLoading>

          <Unauthenticated>
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-center space-y-3">
              <p className="text-sm text-zinc-300">
                سجّل الدخول إلى حسابك أولاً ليتم حفظ هذا الجدول مباشرة في ملفك.
              </p>
              <SignInButton mode="modal">
                <button className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm">
                  تسجيل الدخول لتطبيق الجدول
                </button>
              </SignInButton>
            </div>
          </Unauthenticated>

          <Authenticated>
            {done ? (
              <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-bold text-center flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                تم حفظ جدولك الكامل بنجاح! جاري تحويلك للتطبيق...
              </div>
            ) : (
              <button
                onClick={() => applyPlan(CUSTOM_UPPER_LOWER_PLAN, includeWarmup)}
                disabled={saving}
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-extrabold text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    جاري إضافة التمارين إلى حسابك...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    تطبيق هذا الجدول على حسابي الآن
                  </>
                )}
              </button>
            )}
          </Authenticated>
        </div>

        {/* Reusable JSON Importer for Future Routines */}
        <div className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
          <button
            onClick={() => setShowJsonBox((s) => !s)}
            className="text-sm font-bold text-zinc-300 hover:text-emerald-400 flex items-center gap-2"
          >
            <Upload className="w-4 h-4 text-emerald-400" />
            استيراد أي جدول مستقبلي آخر عبر لصق كود JSON
          </button>

          {showJsonBox && (
            <div className="space-y-3 pt-2">
              <textarea
                rows={5}
                dir="ltr"
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder='[{"dayOfWeek":0,"titleAr":"...","titleEn":"...","isRestDay":false,"exercises":[...]}]'
                className="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono outline-none focus:border-emerald-500"
              />
              <Authenticated>
                <button
                  onClick={handleJsonImport}
                  disabled={saving || !jsonInput.trim()}
                  className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-xs font-bold"
                >
                  تطبيق كود JSON
                </button>
              </Authenticated>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}