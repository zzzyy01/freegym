"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Dumbbell,
  Globe,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sliders,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

type Lang = "ar" | "en";
type Tab = "today" | "calendar" | "routine" | "library";

interface DemoExercise {
  id: string;
  nameAr: string;
  nameEn: string;
  muscleAr: string;
  muscleEn: string;
  sets: number;
  targetReps: string;
  restSeconds: number;
  prevWeight: number;
  youtubeUrl?: string;
  notesAr?: string;
  notesEn?: string;
}

interface DemoDay {
  dayOfWeek: number;
  titleAr: string;
  titleEn: string;
  isRestDay: boolean;
  exercises: DemoExercise[];
}

interface SetLog {
  weight: string;
  reps: string;
  done: boolean;
}

interface DayLog {
  date: string;
  status: "completed" | "rest";
  titleAr: string;
  titleEn: string;
  setsCompleted: number;
}

const DAY_LABELS = [
  { ar: "الأحد", en: "Sun" },
  { ar: "الاثنين", en: "Mon" },
  { ar: "الثلاثاء", en: "Tue" },
  { ar: "الأربعاء", en: "Wed" },
  { ar: "الخميس", en: "Thu" },
  { ar: "الجمعة", en: "Fri" },
  { ar: "السبت", en: "Sat" },
];

const INITIAL_LIBRARY: DemoExercise[] = [
  {
    id: "db-floor-press",
    nameAr: "ضغط أرضي بالدمبلز",
    nameEn: "Dumbbell Floor Press",
    muscleAr: "الصدر والترايسبس",
    muscleEn: "Chest & Triceps",
    sets: 4,
    targetReps: "10-12",
    restSeconds: 60,
    prevWeight: 14,
    youtubeUrl: "https://www.youtube.com/watch?v=uUGDRwge4F8",
    notesAr: "توقف لحظة عند ملامسة المرفق للأرض ثم ادفع بقوة.",
    notesEn: "Pause briefly when elbows touch the floor, then press up smoothly.",
  },
  {
    id: "db-bent-row",
    nameAr: "سحب الدمبلز منحنياً",
    nameEn: "Dumbbell Bent-Over Rows",
    muscleAr: "الظهر",
    muscleEn: "Back",
    sets: 4,
    targetReps: "10-12",
    restSeconds: 60,
    prevWeight: 16,
    youtubeUrl: "https://www.youtube.com/watch?v=pYcpY20QaE8",
    notesAr: "أبقِ الظهر مستقيماً واسحب المرفق نحو الخصر.",
    notesEn: "Keep your back flat and drive your elbows toward your hips.",
  },
  {
    id: "db-lat-raise",
    nameAr: "رفرفة جانبية بالدمبلز",
    nameEn: "Dumbbell Lateral Raises",
    muscleAr: "الأكتاف",
    muscleEn: "Shoulders",
    sets: 3,
    targetReps: "12-15",
    restSeconds: 45,
    prevWeight: 8,
    youtubeUrl: "https://www.youtube.com/watch?v=3VcKaXpzqRo",
    notesAr: "ارفع بتحكم حتى مستوى الكتف دون مرجحة.",
    notesEn: "Lift under control to shoulder height without swinging.",
  },
  {
    id: "goblet-squat",
    nameAr: "سكوات جووبلت بالدمبلز",
    nameEn: "Goblet Squat",
    muscleAr: "الأرجل",
    muscleEn: "Legs",
    sets: 4,
    targetReps: "12",
    restSeconds: 90,
    prevWeight: 18,
    youtubeUrl: "https://www.youtube.com/watch?v=MeIiIdhvXT4",
    notesAr: "أبقِ الصدر مرفوعاً وانزل حتى توازي الفخذ للأرض.",
    notesEn: "Keep chest tall and squat to parallel with steady control.",
  },
  {
    id: "db-rdl",
    nameAr: "الرفعة الميتة الرومانية",
    nameEn: "Dumbbell RDL",
    muscleAr: "الأرجل الخلفية",
    muscleEn: "Hamstrings",
    sets: 3,
    targetReps: "10-12",
    restSeconds: 75,
    prevWeight: 16,
    youtubeUrl: "https://www.youtube.com/watch?v=JCXUYuzwNrM",
    notesAr: "ادفع الحوض للخلف مع الحفاظ على استقامة الظهر.",
    notesEn: "Hinge at the hips while keeping your spine neutral.",
  },
  {
    id: "plank",
    nameAr: "بلانك (Plank)",
    nameEn: "Plank Hold",
    muscleAr: "البطن والجذع",
    muscleEn: "Core",
    sets: 3,
    targetReps: "60s",
    restSeconds: 45,
    prevWeight: 0,
    youtubeUrl: "https://www.youtube.com/watch?v=ASdvN_XEl_c",
    notesAr: "شد البطن والأرداف وحافظ على استقامة الجسم.",
    notesEn: "Brace core and glutes in one straight line.",
  },
  {
    id: "incline-db-press",
    nameAr: "ضغط مائل بالدمبلز",
    nameEn: "Incline Dumbbell Press",
    muscleAr: "الصدر العلوي",
    muscleEn: "Upper Chest",
    sets: 3,
    targetReps: "10-12",
    restSeconds: 75,
    prevWeight: 16,
    youtubeUrl: "https://www.youtube.com/watch?v=8iPEnn-ltC8",
    notesAr: "تحكم في النزول وادفع للأعلى بمسار ثابت.",
    notesEn: "Lower with control and press up cleanly.",
  },
  {
    id: "overhead-tricep",
    nameAr: "ترايسبس خلف الرأس",
    nameEn: "Overhead Tricep Extension",
    muscleAr: "الذراعين",
    muscleEn: "Arms",
    sets: 3,
    targetReps: "12",
    restSeconds: 60,
    prevWeight: 12,
    youtubeUrl: "https://www.youtube.com/watch?v=YbX7Wd8jQ-Q",
    notesAr: "ثبّت المرفقين قرب الرأس ومدّ الذراعين للأعلى.",
    notesEn: "Keep elbows tucked and extend fully overhead.",
  },
];

const HOME_PRESET: DemoDay[] = [
  {
    dayOfWeek: 0,
    titleAr: "الجزء العلوي A (منزلي)",
    titleEn: "Upper Body A (Home)",
    isRestDay: false,
    exercises: [INITIAL_LIBRARY[0], INITIAL_LIBRARY[1], INITIAL_LIBRARY[2]],
  },
  {
    dayOfWeek: 1,
    titleAr: "الجزء السفلي والجذع",
    titleEn: "Lower Body & Core",
    isRestDay: false,
    exercises: [INITIAL_LIBRARY[3], INITIAL_LIBRARY[4], INITIAL_LIBRARY[5]],
  },
  {
    dayOfWeek: 2,
    titleAr: "يوم راحة واستشفاء",
    titleEn: "Rest & Recovery",
    isRestDay: true,
    exercises: [],
  },
  {
    dayOfWeek: 3,
    titleAr: "الجزء العلوي B (منزلي)",
    titleEn: "Upper Body B (Home)",
    isRestDay: false,
    exercises: [INITIAL_LIBRARY[6], INITIAL_LIBRARY[1], INITIAL_LIBRARY[7]],
  },
  {
    dayOfWeek: 4,
    titleAr: "أرجل وبطن",
    titleEn: "Legs & Core",
    isRestDay: false,
    exercises: [INITIAL_LIBRARY[3], INITIAL_LIBRARY[5]],
  },
  {
    dayOfWeek: 5,
    titleAr: "يوم راحة",
    titleEn: "Rest Day",
    isRestDay: true,
    exercises: [],
  },
  {
    dayOfWeek: 6,
    titleAr: "جسم كامل سريع",
    titleEn: "Full Body Express",
    isRestDay: false,
    exercises: [INITIAL_LIBRARY[0], INITIAL_LIBRARY[3], INITIAL_LIBRARY[5]],
  },
];

const GYM_PRESET: DemoDay[] = [
  {
    dayOfWeek: 0,
    titleAr: "دفع (صدر + أكتاف + تراي)",
    titleEn: "Push Day (Chest, Shoulders, Triceps)",
    isRestDay: false,
    exercises: [INITIAL_LIBRARY[6], INITIAL_LIBRARY[2], INITIAL_LIBRARY[7]],
  },
  {
    dayOfWeek: 1,
    titleAr: "سحب (ظهر + بايسبس)",
    titleEn: "Pull Day (Back & Arms)",
    isRestDay: false,
    exercises: [INITIAL_LIBRARY[1], INITIAL_LIBRARY[2]],
  },
  {
    dayOfWeek: 2,
    titleAr: "أرجل وجذع",
    titleEn: "Legs & Core",
    isRestDay: false,
    exercises: [INITIAL_LIBRARY[3], INITIAL_LIBRARY[4], INITIAL_LIBRARY[5]],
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
    titleAr: "علوي شامل",
    titleEn: "Upper Body Power",
    isRestDay: false,
    exercises: [INITIAL_LIBRARY[0], INITIAL_LIBRARY[1], INITIAL_LIBRARY[7]],
  },
  {
    dayOfWeek: 5,
    titleAr: "سفلي شامل",
    titleEn: "Lower Body Power",
    isRestDay: false,
    exercises: [INITIAL_LIBRARY[3], INITIAL_LIBRARY[4]],
  },
  {
    dayOfWeek: 6,
    titleAr: "يوم راحة",
    titleEn: "Rest Day",
    isRestDay: true,
    exercises: [],
  },
];

function formatDateISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getYoutubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export default function DemoPage() {
  const [mounted, setMounted] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [tab, setTab] = useState<Tab>("today");

  const [routine, setRoutine] = useState<DemoDay[]>(HOME_PRESET);
  const [library, setLibrary] = useState<DemoExercise[]>(INITIAL_LIBRARY);
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [routineEditDay, setRoutineEditDay] = useState<number>(0);

  const [exSetLogs, setExSetLogs] = useState<Record<string, SetLog[]>>({});
  const [savedBanner, setSavedBanner] = useState(false);

  // Rest timer
  const [timerSec, setTimerSec] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Date & Calendar state (populated strictly in useEffect to stay prerender-safe)
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11);
  const [todayISO, setTodayISO] = useState("2026-12-20");
  const [trackingStartISO, setTrackingStartISO] = useState("2026-12-17");
  const [logs, setLogs] = useState<Record<string, DayLog>>({});
  const [selectedDateISO, setSelectedDateISO] = useState<string>("2026-12-20");

  // Library & Video modal
  const [search, setSearch] = useState("");
  const [videoEx, setVideoEx] = useState<DemoExercise | null>(null);
  const [newExName, setNewExName] = useState("");
  const [newExMuscle, setNewExMuscle] = useState("");

  useEffect(() => {
    const isAr =
      typeof navigator !== "undefined" &&
      navigator.language?.toLowerCase().startsWith("ar");
    setLang(isAr ? "ar" : "en");

    const clientNow = new Date();
    const todayDow = clientNow.getDay();
    const initialDow = HOME_PRESET[todayDow].isRestDay ? 0 : todayDow;
    setSelectedDay(initialDow);
    setRoutineEditDay(initialDow);

    const y = clientNow.getFullYear();
    const m = clientNow.getMonth();
    const dayNum = clientNow.getDate();
    const currentTodayISO = formatDateISO(clientNow);
    const startISO = formatDateISO(new Date(y, m, Math.max(1, dayNum - 3)));

    setCalYear(y);
    setCalMonth(m);
    setTodayISO(currentTodayISO);
    setTrackingStartISO(startISO);
    setSelectedDateISO(currentTodayISO);

    const seedLogs: Record<string, DayLog> = {};
    for (let offset = 3; offset >= 1; offset--) {
      const d = new Date(y, m, dayNum - offset);
      if (d.getMonth() !== m) continue;
      const iso = formatDateISO(d);
      seedLogs[iso] =
        offset === 2
          ? {
              date: iso,
              status: "rest",
              titleAr: "يوم راحة واستشفاء",
              titleEn: "Rest & Recovery",
              setsCompleted: 0,
            }
          : {
              date: iso,
              status: "completed",
              titleAr: "تمرين مكتمل",
              titleEn: "Completed Workout",
              setsCompleted: 10,
            };
    }
    setLogs(seedLogs);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const ar = lang === "ar";
  const currentPlan =
    routine.find((d) => d.dayOfWeek === selectedDay) ?? routine[0];
  const editPlan =
    routine.find((d) => d.dayOfWeek === routineEditDay) ?? routine[0];

  const getExerciseSets = (ex: DemoExercise): SetLog[] => {
    const key = `${selectedDay}-${ex.id}`;
    if (exSetLogs[key]) return exSetLogs[key];
    return Array.from({ length: ex.sets }, () => ({
      weight: ex.prevWeight > 0 ? String(ex.prevWeight) : "",
      reps: ex.targetReps.split("-")[0],
      done: false,
    }));
  };

  const updateSet = (
    ex: DemoExercise,
    idx: number,
    patch: Partial<SetLog>
  ) => {
    const key = `${selectedDay}-${ex.id}`;
    const existing = getExerciseSets(ex);
    const updated = existing.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    setExSetLogs((prev) => ({ ...prev, [key]: updated }));

    if (patch.done === true) {
      setTimerSec(ex.restSeconds);
      setTimerRunning(true);
    }
  };

  const finishDemoWorkout = () => {
    let completedSets = 0;
    for (const ex of currentPlan.exercises) {
      completedSets += getExerciseSets(ex).filter((s) => s.done).length;
    }
    setLogs((prev) => ({
      ...prev,
      [todayISO]: {
        date: todayISO,
        status: currentPlan.isRestDay ? "rest" : "completed",
        titleAr: currentPlan.titleAr,
        titleEn: currentPlan.titleEn,
        setsCompleted: completedSets || currentPlan.exercises.length * 3,
      },
    }));
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const toggleRestDay = (dow: number) => {
    setRoutine((prev) =>
      prev.map((d) =>
        d.dayOfWeek === dow ? { ...d, isRestDay: !d.isRestDay } : d
      )
    );
  };

  const addExToDay = (dow: number, ex: DemoExercise) => {
    setRoutine((prev) =>
      prev.map((d) => {
        if (d.dayOfWeek !== dow) return d;
        if (d.exercises.some((e) => e.id === ex.id)) return d;
        return { ...d, isRestDay: false, exercises: [...d.exercises, ex] };
      })
    );
  };

  const removeExFromDay = (dow: number, exId: string) => {
    setRoutine((prev) =>
      prev.map((d) =>
        d.dayOfWeek === dow
          ? { ...d, exercises: d.exercises.filter((e) => e.id !== exId) }
          : d
      )
    );
  };

  const updateExInDay = (dow: number, exId: string, patch: Partial<DemoExercise>) => {
    setRoutine((prev) => prev.map((d) => d.dayOfWeek === dow ? { ...d, exercises: d.exercises.map((e) => (e.id === exId ? { ...e, ...patch } : e)) } : d));
    setExSetLogs((prev) => { const next = { ...prev }; delete next[dow + '-' + exId]; return next; });
  };

  const handleAddCustomExercise = () => {
    if (!newExName.trim()) return;
    const created: DemoExercise = {
      id: `custom-${Date.now()}`,
      nameAr: newExName.trim(),
      nameEn: newExName.trim(),
      muscleAr: newExMuscle.trim() || "مخصص",
      muscleEn: newExMuscle.trim() || "Custom",
      sets: 3,
      targetReps: "12",
      restSeconds: 60,
      prevWeight: 10,
      notesAr: "تمرين مخصص أُضيف في الوضع التجريبي.",
      notesEn: "Custom exercise added in Demo Mode.",
    };
    setLibrary((prev) => [created, ...prev]);
    setNewExName("");
    setNewExMuscle("");
  };

  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstWeekday = new Date(calYear, calMonth, 1).getDay();

  const calendarStats = useMemo(() => {
    let completed = 0;
    let rest = 0;
    let missed = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(calYear, calMonth, day);
      const iso = formatDateISO(d);
      if (iso < trackingStartISO || iso > todayISO) continue;
      const log = logs[iso];
      const plan = routine[d.getDay()];
      if (log?.status === "completed") completed++;
      else if (log?.status === "rest" || plan?.isRestDay) rest++;
      else if (iso < todayISO) missed++;
    }
    const denom = completed + missed;
    const adherence = denom > 0 ? Math.round((completed / denom) * 100) : 100;
    return { completed, rest, missed, adherence };
  }, [calMonth, calYear, daysInMonth, logs, routine, todayISO, trackingStartISO]);

  const filteredLibrary = library.filter((ex) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      ex.nameEn.toLowerCase().includes(q) ||
      ex.nameAr.includes(q) ||
      ex.muscleEn.toLowerCase().includes(q) ||
      ex.muscleAr.includes(q)
    );
  });

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center text-sm">
        Loading FreeGym Demo...
      </div>
    );
  }

  return (
    <div dir={ar ? "rtl" : "ltr"} className="min-h-screen bg-zinc-950 text-zinc-100 pb-16">
      <div className="bg-emerald-500/15 border-b border-emerald-500/30 px-4 py-2.5">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-emerald-300 font-bold">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {ar
                ? "وضع التجربة الحية (بدون حساب) — جرّب كل المميزات بحرية قبل التسجيل."
                : "Live Interactive Demo (No Sign-Up) — test everything freely right here."}
            </span>
          </div>
          <Link
            href="/"
            className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold transition"
          >
            {ar ? "أنشئ حساباً مجانياً لحفظ بياناتك" : "Create Free Account to Sync"}
          </Link>
        </div>
      </div>

      <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur border-b border-zinc-800/80">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300"
              title={ar ? "العودة للرئيسية" : "Back Home"}
            >
              <ArrowLeft className={`w-4 h-4 ${ar ? "rotate-180" : ""}`} />
            </Link>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Dumbbell className="w-4 h-4" />
            </div>
            <div>
              <div className="font-extrabold text-sm leading-tight">
                FreeGym <span className="text-emerald-400 text-xs font-bold">DEMO</span>
              </div>
              <div className="text-[11px] text-zinc-400">
                {ar ? "تجربة تفاعلية فورية" : "Interactive Sandbox"}
              </div>
            </div>
          </div>

          <button
            onClick={() => setLang((l) => (l === "ar" ? "en" : "ar"))}
            className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold flex items-center gap-1.5"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            {ar ? "EN" : "العربية"}
          </button>
        </div>

        <div className="max-w-4xl mx-auto px-4 pb-3">
          <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-zinc-900 border border-zinc-800">
            {[
              { id: "today" as Tab, icon: Dumbbell, ar: "تمرين اليوم", en: "Today" },
              { id: "calendar" as Tab, icon: Calendar, ar: "التقويم", en: "Calendar" },
              { id: "routine" as Tab, icon: Sliders, ar: "جدولي", en: "Routine" },
              { id: "library" as Tab, icon: BookOpen, ar: "التمارين", en: "Library" },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`py-2 px-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                    active
                      ? "bg-emerald-500 text-zinc-950"
                      : "text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="truncate">{ar ? item.ar : item.en}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-5 space-y-5">
        {tab === "today" && (
          <div className="space-y-4">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {DAY_LABELS.map((lbl, idx) => {
                const isRest = routine[idx]?.isRestDay;
                const active = selectedDay === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedDay(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 border transition ${
                      active
                        ? "bg-emerald-500 text-zinc-950 border-emerald-400"
                        : isRest
                        ? "bg-sky-500/10 text-sky-300 border-sky-500/30"
                        : "bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    {ar ? lbl.ar : lbl.en}
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <Clock className="w-4 h-4" />
                  {ar
                    ? "مؤقت الراحة والثبات (يبدأ تلقائياً عند ✓)"
                    : "Auto Rest & Hold Timer (starts on ✓)"}
                </div>
                <div className="flex gap-1.5 pt-1">
                  {[30, 60, 90, 120].map((sec) => (
                    <button
                      key={sec}
                      onClick={() => {
                        setTimerSec(sec);
                        setTimerRunning(true);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-zinc-300"
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="font-mono text-2xl font-black text-emerald-400 min-w-[78px] text-center">
                  {formatTimer(timerSec)}
                </span>
                <button
                  onClick={() => setTimerRunning((r) => !r)}
                  className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
                >
                  {timerRunning ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSec(60);
                  }}
                  className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {currentPlan.isRestDay ? (
              <div className="p-8 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-center space-y-3">
                <Coffee className="w-10 h-10 text-sky-400 mx-auto" />
                <h2 className="text-lg font-extrabold">
                  {ar ? "اليوم هو يوم راحة واستشفاء" : "Today is a Rest & Recovery Day"}
                </h2>
                <p className="text-sm text-zinc-400 max-w-md mx-auto">
                  {ar
                    ? "اختر أي يوم تمرين من الأعلى لتجربة تسجيل الجولات والمؤقت، أو سجّل اليوم كيوم راحة."
                    : "Pick any workout day above to test set logging & the timer, or log today as a rest day."}
                </p>
                <button
                  onClick={finishDemoWorkout}
                  className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-extrabold text-xs"
                >
                  {ar ? "تسجيل اليوم كراحة في التقويم" : "Log Rest Day in Calendar"}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold">
                    {ar ? currentPlan.titleAr : currentPlan.titleEn}
                  </h2>
                  <span className="text-xs text-zinc-400">
                    {currentPlan.exercises.length} {ar ? "تمارين" : "exercises"}
                  </span>
                </div>

                {currentPlan.exercises.map((ex) => {
                  const sets = getExerciseSets(ex);
                  return (
                    <div
                      key={ex.id}
                      className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-extrabold text-sm sm:text-base">
                            {ar ? ex.nameAr : ex.nameEn}
                          </h3>
                          <div className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                            <span className="text-emerald-400 font-semibold">
                              {ar ? ex.muscleAr : ex.muscleEn}
                            </span>
                            <span>•</span>
                            <span>
                              {ex.sets} × {ex.targetReps}
                            </span>
                            {ex.prevWeight > 0 && (
                              <>
                                <span>•</span>
                                <span>
                                  {ar
                                    ? `آخر مرة: ${ex.prevWeight} كغم`
                                    : `Prev: ${ex.prevWeight} kg`}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {ex.youtubeUrl && (
                          <button
                            onClick={() => setVideoEx(ex)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 text-xs font-bold flex items-center gap-1"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            {ar ? "فيديو وشرح" : "Form Video"}
                          </button>
                        )}
                      </div>

                      <div className="space-y-2">
                        {sets.map((s, idx) => (
                          <div
                            key={idx}
                            className={`grid grid-cols-12 items-center gap-2 p-2 rounded-xl border text-xs transition ${
                              s.done
                                ? "bg-emerald-500/15 border-emerald-500/40"
                                : "bg-zinc-950/80 border-zinc-800"
                            }`}
                          >
                            <span className="col-span-2 font-bold text-zinc-400 text-center">
                              #{idx + 1}
                            </span>
                            <input
                              type="number"
                              value={s.weight}
                              onChange={(e) =>
                                updateSet(ex, idx, { weight: e.target.value })
                              }
                              placeholder="kg"
                              className="col-span-4 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-center font-bold outline-none focus:border-emerald-500"
                            />
                            <input
                              type="text"
                              value={s.reps}
                              onChange={(e) =>
                                updateSet(ex, idx, { reps: e.target.value })
                              }
                              placeholder="reps"
                              className="col-span-4 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-center font-bold outline-none focus:border-emerald-500"
                            />
                            <button
                              onClick={() =>
                                updateSet(ex, idx, { done: !s.done })
                              }
                              className={`col-span-2 h-8 rounded-lg flex items-center justify-center font-bold transition ${
                                s.done
                                  ? "bg-emerald-500 text-zinc-950"
                                  : "bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                              }`}
                              aria-label="Complete set"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {savedBanner && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-bold flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      {ar
                        ? "تم حفظ تمرين اليوم وتحديث التقويم!"
                        : "Workout saved! Check the Calendar tab to see today turn green."}
                    </span>
                    <button
                      onClick={() => setTab("calendar")}
                      className="underline font-extrabold"
                    >
                      {ar ? "عرض التقويم" : "View Calendar"}
                    </button>
                  </div>
                )}

                <button
                  onClick={finishDemoWorkout}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {ar
                    ? "حفظ وإنهاء تمرين اليوم (تجريبي)"
                    : "Finish & Save Workout (Demo)"}
                </button>
              </div>
            )}
          </div>
        )}

        {tab === "calendar" && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-center">
                <div className="text-xl font-black text-emerald-400">
                  {calendarStats.completed}
                </div>
                <div className="text-[11px] text-zinc-400 font-bold">
                  {ar ? "تمارين مكتملة" : "Completed"}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-center">
                <div className="text-xl font-black text-sky-400">
                  {calendarStats.rest}
                </div>
                <div className="text-[11px] text-zinc-400 font-bold">
                  {ar ? "أيام راحة" : "Rest Days"}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-center">
                <div className="text-xl font-black text-zinc-100">
                  {calendarStats.adherence}%
                </div>
                <div className="text-[11px] text-zinc-400 font-bold">
                  {ar ? "نسبة الالتزام" : "Adherence"}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3">
              <div className="text-xs text-zinc-400">
                {ar
                  ? "ملاحظة: الأيام السابقة لتاريخ بدايتك تبقى داكنة عادية ولا تُحسب كأيام فائتة."
                  : "Note: Days before your start date stay neutral and never count as missed."}
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-zinc-500">
                {DAY_LABELS.map((d, i) => (
                  <div key={i}>{ar ? d.ar : d.en}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: firstWeekday }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const dayNum = i + 1;
                  const dateObj = new Date(calYear, calMonth, dayNum);
                  const iso = formatDateISO(dateObj);
                  const log = logs[iso];
                  const plan = routine[dateObj.getDay()];
                  const isToday = iso === todayISO;
                  const isSelected = iso === selectedDateISO;

                  let cls = "bg-zinc-950/70 border-zinc-800/80 text-zinc-400";
                  if (log?.status === "completed") {
                    cls =
                      "bg-emerald-500/20 border-emerald-500/60 text-emerald-300";
                  } else if (
                    log?.status === "rest" ||
                    (plan?.isRestDay && iso >= trackingStartISO)
                  ) {
                    cls = "bg-sky-500/15 border-sky-500/40 text-sky-300";
                  } else if (
                    iso >= trackingStartISO &&
                    iso < todayISO &&
                    !plan?.isRestDay
                  ) {
                    cls = "bg-rose-500/15 border-rose-500/40 text-rose-300";
                  }

                  return (
                    <button
                      key={iso}
                      onClick={() => setSelectedDateISO(iso)}
                      className={`h-11 rounded-xl border text-xs font-extrabold transition ${cls} ${
                        isToday ? "ring-2 ring-emerald-400" : ""
                      } ${isSelected ? "scale-[1.03]" : ""}`}
                    >
                      {dayNum}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-4 pt-2 text-[11px] text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  {ar ? "تمرين مكتمل" : "Completed"}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                  {ar ? "يوم راحة" : "Rest Day"}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  {ar ? "يوم فائت" : "Missed"}
                </span>
              </div>
            </div>

            {selectedDateISO && (
              <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-mono text-zinc-400">
                    {selectedDateISO}
                  </div>
                  <div className="font-extrabold text-sm mt-0.5">
                    {logs[selectedDateISO]
                      ? ar
                        ? logs[selectedDateISO].titleAr
                        : logs[selectedDateISO].titleEn
                      : ar
                      ? "لا يوجد سجل محفوظ لهذا اليوم"
                      : "No workout logged for this date"}
                  </div>
                </div>
                <button
                  onClick={() =>
                    setLogs((prev) => ({
                      ...prev,
                      [selectedDateISO]: {
                        date: selectedDateISO,
                        status: "rest",
                        titleAr: "يوم راحة",
                        titleEn: "Rest Day",
                        setsCompleted: 0,
                      },
                    }))
                  }
                  className="px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-300 font-bold"
                >
                  {ar ? "تعيين كراحة" : "Mark Rest"}
                </button>
              </div>
            )}
          </div>
        )}

        {tab === "routine" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-extrabold text-sm">
                  {ar ? "قوالب جاهزة بضغطة واحدة" : "One-Click Starter Presets"}
                </h2>
                <p className="text-xs text-zinc-400">
                  {ar
                    ? "بدّل بين القالب المنزلي وقالب الجيم أو عدّل أي يوم بالأسفل."
                    : "Switch between Home & Gym presets or customize any day below."}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setRoutine(HOME_PRESET)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold"
                >
                  {ar ? "🏠 قالب منزلي" : "🏠 Home Preset"}
                </button>
                <button
                  onClick={() => setRoutine(GYM_PRESET)}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-xs font-extrabold"
                >
                  {ar ? "🏋️ قالب جيم" : "🏋️ Gym Preset"}
                </button>
              </div>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {DAY_LABELS.map((lbl, idx) => (
                <button
                  key={idx}
                  onClick={() => setRoutineEditDay(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 border ${
                    routineEditDay === idx
                      ? "bg-emerald-500 text-zinc-950 border-emerald-400"
                      : "bg-zinc-900 text-zinc-300 border-zinc-800"
                  }`}
                >
                  {ar ? lbl.ar : lbl.en}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-extrabold">
                    {ar ? editPlan.titleAr : editPlan.titleEn}
                  </div>
                  <div className="text-xs text-zinc-400">
                    {editPlan.isRestDay
                      ? ar
                        ? "مضبوط كيوم راحة"
                        : "Currently set as a Rest Day"
                      : `${editPlan.exercises.length} ${ar ? "تمارين" : "exercises"}`}
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer bg-zinc-950 px-3 py-2 rounded-xl border border-zinc-800">
                  <input
                    type="checkbox"
                    checked={editPlan.isRestDay}
                    onChange={() => toggleRestDay(routineEditDay)}
                    className="accent-sky-400"
                  />
                  {ar ? "يوم عطلة / راحة" : "Rest Day"}
                </label>
              </div>

              {!editPlan.isRestDay && (
                <>
                  <div className="space-y-2">
                    {editPlan.exercises.map((ex) => (
                      <div
                        key={ex.id}
                        className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold">
                            {ar ? ex.nameAr : ex.nameEn}
                          </div>
                          <div className="text-zinc-400">
                            {ex.sets} × {ex.targetReps} •{" "}
                            {ar ? ex.muscleAr : ex.muscleEn}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input type="number" min={1} max={12} value={ex.sets} onChange={(e) => updateExInDay(routineEditDay, ex.id, { sets: Math.max(1, Number(e.target.value) || 1) })} className="w-11 px-1.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-center font-bold outline-none focus:border-emerald-500" aria-label="Sets" />
                          <span className="text-zinc-500 font-bold">x</span>
                          <input type="text" value={ex.targetReps} onChange={(e) => updateExInDay(routineEditDay, ex.id, { targetReps: e.target.value })} className="w-14 px-1.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-center font-bold outline-none focus:border-emerald-500" aria-label="Reps" />
                          <button onClick={() => removeExFromDay(routineEditDay, ex.id)} className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400" aria-label="Remove exercise"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-zinc-800 space-y-2">
                    <div className="text-xs font-bold text-zinc-400">
                      {ar
                        ? "أضف تمريناً سريعاً لهذا اليوم:"
                        : "Quick-add an exercise to this day:"}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {library.map((ex) => (
                        <button
                          key={ex.id}
                          onClick={() => addExToDay(routineEditDay, ex)}
                          className="px-2.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-emerald-500/15 border border-zinc-800 hover:border-emerald-500/40 text-xs font-semibold flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3 text-emerald-400" />
                          {ar ? ex.nameAr : ex.nameEn}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {tab === "library" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3">
              <div className="font-extrabold text-sm">
                {ar
                  ? "أضف تمرينك الخاص (تجريبي)"
                  : "Add a Custom Exercise (Demo)"}
              </div>
              <div className="grid sm:grid-cols-3 gap-2">
                <input
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  placeholder={ar ? "اسم التمرين..." : "Exercise name..."}
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-emerald-500"
                />
                <input
                  value={newExMuscle}
                  onChange={(e) => setNewExMuscle(e.target.value)}
                  placeholder={
                    ar ? "العضلة المستهدفة (مثل: الصدر)" : "Target muscle (e.g. Chest)"
                  }
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs outline-none focus:border-emerald-500"
                />
                <button
                  onClick={handleAddCustomExercise}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {ar ? "إضافة للمكتبة" : "Add to Library"}
                </button>
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute top-3 start-3.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  ar
                    ? "ابحث عن تمرين أو عضلة..."
                    : "Search exercises or muscles..."
                }
                className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {filteredLibrary.map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="font-extrabold text-sm">
                      {ar ? ex.nameAr : ex.nameEn}
                    </div>
                    <div className="text-xs text-emerald-400 font-semibold mt-0.5">
                      {ar ? ex.muscleAr : ex.muscleEn}
                    </div>
                    {(ex.notesAr || ex.notesEn) && (
                      <p className="text-xs text-zinc-400 mt-1.5">
                        {ar ? ex.notesAr : ex.notesEn}
                      </p>
                    )}
                  </div>
                  {ex.youtubeUrl && (
                    <button
                      onClick={() => setVideoEx(ex)}
                      className="self-start px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 text-xs font-bold flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {ar ? "مشاهدة شرح الأداء" : "Watch Form Video"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {videoEx && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setVideoEx(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
              <div className="font-extrabold text-sm">
                {ar ? videoEx.nameAr : videoEx.nameEn}
              </div>
              <button
                onClick={() => setVideoEx(null)}
                className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {getYoutubeEmbedUrl(videoEx.youtubeUrl) && (
              <div className="aspect-video bg-black">
                <iframe
                  src={getYoutubeEmbedUrl(videoEx.youtubeUrl) ?? ""}
                  title={videoEx.nameEn}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
            {(videoEx.notesAr || videoEx.notesEn) && (
              <div className="p-4 text-xs text-zinc-300">
                {ar ? videoEx.notesAr : videoEx.notesEn}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}