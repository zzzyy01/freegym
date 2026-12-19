"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Authenticated,
  AuthLoading,
  Unauthenticated,
  useMutation,
  useQuery,
} from "convex/react";
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import {
  BookOpen,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Dumbbell,
  Flame,
  Globe,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sliders,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import Link from "next/link";
import TutorialButton from "./TutorialModal";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import {
  BUILTIN_EXERCISES,
  DAYS_INFO,
  formatDateISO,
  getYoutubeEmbedUrl,
} from "./exercisesData";

type Lang = "ar" | "en";
type Tab = "today" | "calendar" | "routine" | "exercises";

interface RoutineExercise {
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

interface LogSet {
  weight: number;
  reps: number;
  completed: boolean;
}

interface LogEntry {
  exerciseId: string;
  nameAr: string;
  nameEn: string;
  sets: LogSet[];
}

interface VideoPreview {
  title: string;
  muscle: string;
  youtubeUrl?: string;
  notes?: string;
}

function playBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.value = 0.12;
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, 300);
  } catch {
    // Ignore audio restrictions
  }
}

export default function HomePage() {
  const [guestLang, setGuestLang] = useState<Lang>("en");
  useEffect(() => { const isAr = typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("ar"); setGuestLang(isAr ? "ar" : "en"); }, []);

  useEffect(() => {
    document.documentElement.dir = guestLang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = guestLang;
  }, [guestLang]);

  return (
    <>
      <AuthLoading>
        <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-300">
          <div className="flex flex-col items-center gap-3">
            <Dumbbell className="w-10 h-10 text-emerald-400 animate-pulse" />
            <p className="text-sm">FreeGym...</p>
          </div>
        </div>
      </AuthLoading>

      <Unauthenticated>
        <LandingPage lang={guestLang} setLang={setGuestLang} />
      </Unauthenticated>

      <Authenticated>
        <Dashboard />
      </Authenticated>
    </>
  );
}

function LandingPage({
  lang,
  setLang,
}: {
  lang: Lang;
  setLang: (l: Lang) => void;
}) {
  const ar = lang === "ar";

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="border-b border-zinc-800/80 sticky top-0 bg-zinc-950/85 backdrop-blur z-20">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="font-extrabold text-lg leading-none">FreeGym</div>
              <div className="text-[11px] text-zinc-400">Free Gym For All</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/demo" className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold transition">{lang === "ar" ? "جرب بدون حساب" : "Try Demo"}</Link>
            <TutorialButton lang={lang} />
            <button
              onClick={() => setLang(ar ? "en" : "ar")}
              className="px-3 py-1.5 rounded-lg border border-zinc-800 hover:bg-zinc-900 text-xs font-semibold flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              {ar ? "EN" : "عربي"}
            </button>
            <SignInButton mode="modal">
              <button className="px-3.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-sm font-semibold">
                {ar ? "دخول" : "Sign In"}
              </button>
            </SignInButton>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-4 py-14 flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          {ar ? "مجاني بالكامل • عربي وإنجليزي" : "100% Free • Arabic & English"}
        </span>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight max-w-2xl leading-tight mb-5">
          {ar
            ? "نظّم تمارينك، تابع تقويمك الشهري، وطوّر أرقامك مجاناً"
            : "Organize Workouts, Track Your Monthly Calendar & Progress For Free"}
        </h1>

        <p className="text-zinc-400 max-w-xl text-base sm:text-lg mb-8">
          {ar
            ? "ضع جدولك الأسبوعي وأيام عطلِتك، سجّل أوزانك وتكراراتك مع مؤقت راحة مدمج، وشاهد شرح التمارين بالفيديو في مكان واحد."
            : "Build your weekly split and rest days, log weights and reps with a built-in timer, and watch exercise video guides in one place."}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-16">
          <SignUpButton mode="modal">
            <button className="px-7 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-base shadow-lg shadow-emerald-500/20 transition">
              {ar ? "ابدأ مجاناً الآن" : "Start Free Now"}
            </button>
          </SignUpButton>
          <SignInButton mode="modal">
            <button className="px-7 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 font-semibold text-base transition">
              {ar ? "لدي حساب بالفعل" : "I Have an Account"}
            </button>
          </SignInButton>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full text-start">
          {[
            {
              icon: Dumbbell,
              title: ar ? "تمرين اليوم والمؤقت" : "Today's Workout & Timer",
              desc: ar
                ? "سجّل الأوزان والتكرارات وقارنها بآخر جلسة مع مؤقت راحة وثبات مدمج."
                : "Log sets, weights, and reps with previous session comparison and a built-in timer.",
            },
            {
              icon: CalendarIcon,
              title: ar ? "التقويم الشهري الذكي" : "Smart Monthly Calendar",
              desc: ar
                ? "ألوان واضحة لأيام التمرين والعطلة، مع حساب نسبة الالتزام وسلسلة الأيام."
                : "Color-coded workout and rest days with automatic monthly adherence and streaks.",
            },
            {
              icon: Sliders,
              title: ar ? "جدول مرن وقوالب جاهزة" : "Flexible Routine Builder",
              desc: ar
                ? "ابدأ بقالب منزلي أو جيم جاهز، أو خصّص كل يوم وأيام راحتك كما تريد."
                : "Start with a Home or Gym preset or customize every training and rest day.",
            },
            {
              icon: BookOpen,
              title: ar ? "فيديوهات وشرح التمارين" : "Video Exercise Library",
              desc: ar
                ? "شاهد طريقة الأداء الصحيحة بالفيديو داخل التطبيق وأضف تمارينك الخاصة."
                : "Watch embedded YouTube demos and tips inside the app, plus add custom exercises.",
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800/80"
            >
              <item.icon className="w-6 h-6 text-emerald-400 mb-3" />
              <h3 className="font-bold text-base mb-1.5">{item.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function Dashboard() {
  const data = useQuery(api.gym.getDashboardData);
  const updateLanguage = useMutation(api.gym.updateLanguage);
  const applyPreset = useMutation(api.gym.applyPresetRoutine);
  const saveRoutineDay = useMutation(api.gym.saveRoutineDay);
  const saveWorkoutLog = useMutation(api.gym.saveWorkoutLog);
  const deleteWorkoutLog = useMutation(api.gym.deleteWorkoutLog);
  const addCustomExercise = useMutation(api.gym.addCustomExercise);
  const deleteCustomExercise = useMutation(api.gym.deleteCustomExercise);

  const [tab, setTab] = useState<Tab>("today");
  const [lang, setLang] = useState<Lang>("ar");
  const [langSynced, setLangSynced] = useState(false);
  const [videoModal, setVideoModal] = useState<VideoPreview | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Timer state
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Today workout state
  const todayISO = useMemo(() => formatDateISO(new Date()), []);
  const todayDayIndex = useMemo(() => new Date().getDay(), []);
  const [selectedRoutineDay, setSelectedRoutineDay] = useState<number>(todayDayIndex);
  const [activeEntries, setActiveEntries] = useState<LogEntry[]>([]);
  const [loadedDayKey, setLoadedDayKey] = useState<string>("");

  // Calendar state
  const now = useMemo(() => new Date(), []);
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [selectedCalDate, setSelectedCalDate] = useState<string>(todayISO);

  // Routine editor state
  const [editDayIdx, setEditDayIdx] = useState<number>(0);
  const [editTitleAr, setEditTitleAr] = useState("");
  const [editTitleEn, setEditTitleEn] = useState("");
  const [editIsRest, setEditIsRest] = useState(false);
  const [editExercises, setEditExercises] = useState<RoutineExercise[]>([]);
  const [routineEditorKey, setRoutineEditorKey] = useState("");
  const [showPicker, setShowPicker] = useState(false);

  // Exercises library state
  const [searchTerm, setSearchTerm] = useState("");
  const [muscleFilter, setMuscleFilter] = useState("ALL");
  const [newExNameAr, setNewExNameAr] = useState("");
  const [newExNameEn, setNewExNameEn] = useState("");
  const [newExMuscleAr, setNewExMuscleAr] = useState("الصدر");
  const [newExMuscleEn, setNewExMuscleEn] = useState("Chest");
  const [newExYt, setNewExYt] = useState("");
  const [newExNotesAr, setNewExNotesAr] = useState("");

  const ar = lang === "ar";

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    if (data && !langSynced) {
      if (data.profile && "_id" in data.profile) setLang(data.profile.language);
      else setLang(typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("ar") ? "ar" : "en");
      setLangSynced(true);
    }
  }, [data, langSynced]);

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (!timerRunning) return;
    if (timerSeconds <= 0) {
      setTimerRunning(false);
      playBeep();
      showToast(ar ? "انتهى وقت المؤقت!" : "Timer finished!");
      return;
    }
    const id = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerSeconds, ar]);

  const toggleLang = async () => {
    const next: Lang = lang === "ar" ? "en" : "ar";
    setLang(next);
    try {
      await updateLanguage({ language: next });
    } catch {
      // Ignore error
    }
  };

  const routineMap = useMemo(() => {
    const map = new Map<
      number,
      {
        dayOfWeek: number;
        titleAr: string;
        titleEn: string;
        isRestDay: boolean;
        exercises: RoutineExercise[];
      }
    >();
    if (data?.routineDays) {
      for (const r of data.routineDays) {
        map.set(r.dayOfWeek, r);
      }
    }
    return map;
  }, [data]);

  const logsByDate = useMemo(() => {
    const map = new Map<string, NonNullable<typeof data>["logs"][number]>();
    if (data?.logs) {
      for (const l of data.logs) {
        map.set(l.date, l);
      }
    }
    return map;
  }, [data]);

  // Previous best / last log per exercise (excluding today)
  const lastExercisePerformance = useMemo(() => {
    const map = new Map<string, { date: string; summary: string }>();
    if (!data?.logs) return map;
    const sorted = [...data.logs]
      .filter((l) => l.status === "completed" && l.date !== todayISO)
      .sort((a, b) => b.date.localeCompare(a.date));

    for (const log of sorted) {
      for (const entry of log.entries) {
        if (!map.has(entry.exerciseId) && entry.sets.length > 0) {
          const best = entry.sets.reduce((acc, s) =>
            s.weight > acc.weight || (s.weight === acc.weight && s.reps > acc.reps)
              ? s
              : acc
          );
          map.set(entry.exerciseId, {
            date: log.date,
            summary: `${best.weight}kg × ${best.reps}`,
          });
        }
      }
    }
    return map;
  }, [data, todayISO]);

  // Load Today's entries when routine or selected day changes
  const currentDayPlan = routineMap.get(selectedRoutineDay);
  const todayExistingLog = logsByDate.get(todayISO);

  useEffect(() => {
    if (!data) return;
    const key = `${selectedRoutineDay}-${data.routineDays.length}-${todayExistingLog?._id ?? "none"}`;
    if (key === loadedDayKey) return;

    if (
      todayExistingLog &&
      selectedRoutineDay === todayDayIndex &&
      todayExistingLog.entries.length > 0
    ) {
      setActiveEntries(todayExistingLog.entries);
    } else if (currentDayPlan && !currentDayPlan.isRestDay) {
      setActiveEntries(
        currentDayPlan.exercises.map((ex) => ({
          exerciseId: ex.id,
          nameAr: ex.nameAr,
          nameEn: ex.nameEn,
          sets: Array.from({ length: Math.max(1, ex.sets) }, () => ({
            weight: 0,
            reps: parseInt(ex.targetReps, 10) || 10,
            completed: false,
          })),
        }))
      );
    } else {
      setActiveEntries([]);
    }
    setLoadedDayKey(key);
  }, [data, selectedRoutineDay, currentDayPlan, todayExistingLog, todayDayIndex, loadedDayKey]);

  // Sync Routine Editor when editDayIdx changes
  useEffect(() => {
    if (!data) return;
    const r = routineMap.get(editDayIdx);
    const key = `${editDayIdx}-${r ? `${r.titleAr}-${r.isRestDay}-${r.exercises.length}` : "empty"}`;
    if (key === routineEditorKey) return;

    if (r) {
      setEditTitleAr(r.titleAr);
      setEditTitleEn(r.titleEn);
      setEditIsRest(r.isRestDay);
      setEditExercises(r.exercises);
    } else {
      setEditTitleAr(DAYS_INFO[editDayIdx].ar);
      setEditTitleEn(DAYS_INFO[editDayIdx].en);
      setEditIsRest(false);
      setEditExercises([]);
    }
    setRoutineEditorKey(key);
  }, [data, editDayIdx, routineMap, routineEditorKey]);

  // Combined exercise library
  const allLibraryExercises = useMemo(() => {
    const custom = (data?.customExercises ?? []).map((c) => ({
      id: `custom-${c._id}`,
      dbId: c._id as Id<"customExercises">,
      isCustom: true,
      nameAr: c.nameAr,
      nameEn: c.nameEn,
      muscleAr: c.muscleAr,
      muscleEn: c.muscleEn,
      defaultSets: 3,
      defaultReps: "12",
      defaultRest: 60,
      youtubeUrl: c.youtubeUrl,
      notesAr: c.notesAr,
      notesEn: c.notesEn,
    }));
    const builtin = BUILTIN_EXERCISES.map((b) => ({
      ...b,
      dbId: undefined as Id<"customExercises"> | undefined,
      isCustom: false,
    }));
    return [...custom, ...builtin];
  }, [data]);

  // Monthly calendar stats & grid
  const trackingStartISO = useMemo(() => { if (!data) return todayISO; const d: string[] = []; if (data.profile && '_creationTime' in data.profile) d.push(formatDateISO(new Date(data.profile._creationTime))); for (const r of data.routineDays) d.push(formatDateISO(new Date(r._creationTime))); for (const l of data.logs) d.push(l.date); return d.length ? d.sort()[0] : todayISO; }, [data, todayISO]);
  const calendarStats = useMemo(() => {
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const firstWeekday = new Date(calYear, calMonth, 1).getDay();
    let completed = 0;
    let rest = 0;
    let scheduledSoFar = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(calYear, calMonth, d);
      const iso = formatDateISO(dateObj);
      const log = logsByDate.get(iso);
      if (log?.status === "completed") completed++;
      if (log?.status === "rest") rest++;

      if (iso >= trackingStartISO && iso <= todayISO) {
        const plan = routineMap.get(dateObj.getDay());
        if (plan && !plan.isRestDay && log?.status !== "rest") {
          scheduledSoFar++;
        }
      }
    }

    const adherence =
      scheduledSoFar > 0
        ? Math.min(100, Math.round((completed / scheduledSoFar) * 100))
        : completed > 0
        ? 100
        : 0;

    // Calculate current streak (workouts completed, rest days don't break streak)
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 90; i++) {
      const iso = formatDateISO(cursor);
      const log = logsByDate.get(iso);
      const plan = routineMap.get(cursor.getDay());

      if (log?.status === "completed") {
        streak++;
      } else if (log?.status === "rest" || plan?.isRestDay) {
        // Rest day keeps streak alive
      } else if (i === 0) {
        // Today not finished yet, check yesterday
      } else {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
    }

    return { daysInMonth, firstWeekday, completed, rest, adherence, streak };
  }, [calYear, calMonth, logsByDate, routineMap, todayISO, trackingStartISO]);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400">
        <Dumbbell className="w-8 h-8 text-emerald-400 animate-pulse" />
      </div>
    );
  }

  const updateSetField = (
    exIdx: number,
    setIdx: number,
    field: "weight" | "reps" | "completed",
    val: number | boolean
  ) => {
    setActiveEntries((prev) =>
      prev.map((entry, i) => {
        if (i !== exIdx) return entry;
        return {
          ...entry,
          sets: entry.sets.map((s, j) =>
            j === setIdx ? { ...s, [field]: val } : s
          ),
        };
      })
    );
    if (field === "completed" && val === true) {
      const rest = currentDayPlan?.exercises[exIdx]?.restSeconds ?? 60;
      setTimerSeconds(rest);
      setTimerRunning(true);
    }
  };

  const addSetToEntry = (exIdx: number) => {
    setActiveEntries((prev) =>
      prev.map((entry, i) => {
        if (i !== exIdx) return entry;
        const last = entry.sets[entry.sets.length - 1] ?? {
          weight: 0,
          reps: 10,
          completed: false,
        };
        return {
          ...entry,
          sets: [...entry.sets, { ...last, completed: false }],
        };
      })
    );
  };

  const handleSaveTodayWorkout = async (status: "completed" | "rest") => {
    await saveWorkoutLog({
      date: todayISO,
      status,
      dayTitleAr:
        status === "rest"
          ? "يوم راحة"
          : currentDayPlan?.titleAr ?? "تمرين اليوم",
      dayTitleEn:
        status === "rest"
          ? "Rest Day"
          : currentDayPlan?.titleEn ?? "Today's Workout",
      entries: status === "rest" ? [] : activeEntries,
    });
    showToast(
      status === "completed"
        ? ar
          ? "تم حفظ تمرين اليوم في التقويم بنجاح!"
          : "Workout saved to calendar!"
        : ar
        ? "تم تسجيل اليوم كراحة في التقويم"
        : "Marked today as Rest Day"
    );
  };

  const handleSaveRoutineDay = async () => {
    await saveRoutineDay({
      dayOfWeek: editDayIdx,
      titleAr: editTitleAr.trim() || DAYS_INFO[editDayIdx].ar,
      titleEn: editTitleEn.trim() || DAYS_INFO[editDayIdx].en,
      isRestDay: editIsRest,
      exercises: editIsRest ? [] : editExercises,
    });
    setLoadedDayKey("");
    showToast(ar ? "تم حفظ تعديلات اليوم بنجاح" : "Routine day saved!");
  };

  const handleApplyPreset = async (preset: "home" | "gym") => {
    await applyPreset({ preset });
    setLoadedDayKey("");
    setRoutineEditorKey("");
    showToast(
      preset === "home"
        ? ar
          ? "تم تفعيل جدول التمرين المنزلي!"
          : "Home workout routine applied!"
        : ar
        ? "تم تفعيل جدول النادي الرياضي!"
        : "Gym workout routine applied!"
    );
  };

  const handleAddCustomExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExNameAr.trim() && !newExNameEn.trim()) return;
    await addCustomExercise({
      nameAr: newExNameAr.trim() || newExNameEn.trim(),
      nameEn: newExNameEn.trim() || newExNameAr.trim(),
      muscleAr: newExMuscleAr.trim() || "عام",
      muscleEn: newExMuscleEn.trim() || "General",
      youtubeUrl: newExYt.trim(),
      notesAr: newExNotesAr.trim(),
      notesEn: newExNotesAr.trim(),
    });
    setNewExNameAr("");
    setNewExNameEn("");
    setNewExYt("");
    setNewExNotesAr("");
    showToast(ar ? "تمت إضافة التمرين إلى مكتبتك" : "Custom exercise added!");
  };

  const muscles = Array.from(
    new Set(allLibraryExercises.map((e) => (ar ? e.muscleAr : e.muscleEn)))
  );

  const filteredLibrary = allLibraryExercises.filter((ex) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      ex.nameAr.toLowerCase().includes(q) ||
      ex.nameEn.toLowerCase().includes(q) ||
      ex.muscleAr.toLowerCase().includes(q) ||
      ex.muscleEn.toLowerCase().includes(q);
    const matchesMuscle =
      muscleFilter === "ALL" ||
      (ar ? ex.muscleAr : ex.muscleEn) === muscleFilter;
    return matchesSearch && matchesMuscle;
  });

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const monthName = new Date(calYear, calMonth, 1).toLocaleDateString(
    ar ? "ar-IQ" : "en-US",
    { month: "long", year: "numeric" }
  );

  const selectedCalLog = logsByDate.get(selectedCalDate);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-24 sm:pb-12">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="font-extrabold text-base leading-none">FreeGym</div>
              <div className="text-[10px] text-zinc-400">Free Gym For All</div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-1 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
            {(
              [
                { id: "today", icon: Dumbbell, label: ar ? "تمرين اليوم" : "Today" },
                { id: "calendar", icon: CalendarIcon, label: ar ? "التقويم" : "Calendar" },
                { id: "routine", icon: Sliders, label: ar ? "جدولي" : "Routine" },
                { id: "exercises", icon: BookOpen, label: ar ? "التمارين" : "Exercises" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition ${
                  tab === item.id
                    ? "bg-emerald-500 text-zinc-950"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleLang}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-800 hover:bg-zinc-900 text-xs font-bold flex items-center gap-1"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              {ar ? "EN" : "عربي"}
            </button>
            <TutorialButton lang={lang} />
            <UserButton />
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 inset-x-4 sm:inset-x-auto sm:end-6 z-50 flex justify-center">
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-sm shadow-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </div>
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {/* Quick Onboarding Banner if no routine yet */}
        {data.routineDays.length === 0 && (
          <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/15 via-zinc-900 to-zinc-900 border border-emerald-500/30">
            <h2 className="text-xl font-extrabold mb-1.5">
              {ar ? "أهلاً بك في FreeGym! لنجهّز جدولك في ثوانٍ" : "Welcome to FreeGym! Set up your plan in seconds"}
            </h2>
            <p className="text-sm text-zinc-400 mb-4">
              {ar
                ? "اختر قالباً جاهزاً لتبدأ فوراً (ويمكنك تعديل أي تمرين أو يوم عطلة لاحقاً من تبويب جدولي):"
                : "Choose a ready-made template to start immediately (you can customize everything later):"}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handleApplyPreset("home")}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm"
              >
                {ar ? "🏠 جدول منزلي (دامبل + وزن الجسم)" : "🏠 Home Plan (Dumbbells + Bodyweight)"}
              </button>
              <button
                onClick={() => handleApplyPreset("gym")}
                className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 font-bold text-sm"
              >
                {ar ? "🏋️ جدول نادي رياضي (Gym)" : "🏋️ Full Gym Plan"}
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: TODAY'S WORKOUT */}
        {tab === "today" && (
          <div className="space-y-6">
            {/* Timer + Day Picker Bar */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Rest & Hold Timer */}
              <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-zinc-300">
                    <Clock className="w-4 h-4 text-emerald-400" />
                    {ar ? "مؤقت الراحة والثبات" : "Rest & Hold Timer"}
                  </div>
                  <div className="text-2xl font-mono font-extrabold text-emerald-400">
                    {formatTimer(timerSeconds)}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {[30, 60, 90, 120].map((sec) => (
                      <button
                        key={sec}
                        onClick={() => {
                          setTimerSeconds(sec);
                          setTimerRunning(false);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold"
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setTimerRunning((r) => !r)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center gap-1"
                    >
                      {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {timerRunning ? (ar ? "إيقاف" : "Pause") : ar ? "ابدأ" : "Start"}
                    </button>
                    <button
                      onClick={() => {
                        setTimerRunning(false);
                        setTimerSeconds(60);
                      }}
                      className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                      title="Reset"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Today Summary & Day Selector */}
              <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-zinc-400">{todayISO}</div>
                    <h2 className="text-lg font-extrabold">
                      {currentDayPlan
                        ? ar
                          ? currentDayPlan.titleAr
                          : currentDayPlan.titleEn
                        : ar
                        ? "لم يتم تحديد جدول لهذا اليوم"
                        : "No routine set for this day"}
                    </h2>
                  </div>
                  {todayExistingLog && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      {todayExistingLog.status === "completed"
                        ? ar
                          ? "تم التمرين ✓"
                          : "Done ✓"
                        : ar
                        ? "يوم راحة"
                        : "Rest"}
                    </span>
                  )}
                </div>

                <div className="flex gap-1 overflow-x-auto pb-1">
                  {DAYS_INFO.map((d) => (
                    <button
                      key={d.index}
                      onClick={() => setSelectedRoutineDay(d.index)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 transition ${
                        selectedRoutineDay === d.index
                          ? "bg-emerald-500 text-zinc-950"
                          : "bg-zinc-800/80 text-zinc-400 hover:text-zinc-100"
                      }`}
                    >
                      {ar ? d.shortAr : d.shortEn}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Rest Day Card OR Exercises List */}
            {currentDayPlan?.isRestDay ? (
              <div className="p-8 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center space-y-3">
                <Coffee className="w-10 h-10 text-sky-400 mx-auto" />
                <h3 className="text-xl font-bold">
                  {ar ? "اليوم هو يوم راحة واستشفاء عضلي" : "Today is a Rest & Recovery Day"}
                </h3>
                <p className="text-sm text-zinc-400 max-w-md mx-auto">
                  {ar
                    ? "الراحة جزء أساسي من بناء العضلات. يمكنك تسجيل اليوم كراحة في التقويم، أو اختيار تمرين يوم آخر من الأعلى."
                    : "Recovery is key to muscle growth. Log today as a rest day or pick another day above."}
                </p>
                <button
                  onClick={() => handleSaveTodayWorkout("rest")}
                  className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-bold text-sm"
                >
                  {ar ? "تسجيل اليوم كراحة في التقويم" : "Log Rest Day in Calendar"}
                </button>
              </div>
            ) : activeEntries.length === 0 ? (
              <div className="p-8 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center space-y-3">
                <p className="text-zinc-400 text-sm">
                  {ar
                    ? "لا توجد تمارين مضافة لهذا اليوم بعد. أضف تمارينك من تبويب (جدولي)."
                    : "No exercises for this day yet. Add them in the Routine tab."}
                </p>
                <button
                  onClick={() => setTab("routine")}
                  className="px-5 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-sm"
                >
                  {ar ? "الذهاب إلى جدولي" : "Go to Routine"}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {activeEntries.map((entry, exIdx) => {
                  const meta = currentDayPlan?.exercises[exIdx];
                  const prevPerf = lastExercisePerformance.get(entry.exerciseId);
                  return (
                    <div
                      key={`${entry.exerciseId}-${exIdx}`}
                      className="p-4 sm:p-5 rounded-2xl bg-zinc-900/75 border border-zinc-800 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-base sm:text-lg">
                              {ar ? entry.nameAr : entry.nameEn}
                            </h3>
                            {meta && (
                              <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 text-xs">
                                {ar ? meta.muscleAr : meta.muscleEn}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-zinc-400">
                            {meta && (
                              <span>
                                {ar ? "الهدف:" : "Target:"} {meta.sets} × {meta.targetReps}
                              </span>
                            )}
                            {prevPerf && (
                              <span className="text-emerald-400 font-semibold">
                                {ar ? "السابق:" : "Last:"} {prevPerf.summary}
                              </span>
                            )}
                          </div>
                        </div>

                        {meta?.youtubeUrl && (
                          <button
                            onClick={() =>
                              setVideoModal({
                                title: ar ? entry.nameAr : entry.nameEn,
                                muscle: ar ? meta.muscleAr : meta.muscleEn,
                                youtubeUrl: meta.youtubeUrl,
                                notes: ar ? meta.notesAr : meta.notesEn,
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 text-xs font-bold flex items-center gap-1.5"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            {ar ? "فيديو وشرح" : "Video & Guide"}
                          </button>
                        )}
                      </div>

                      {/* Sets Table */}
                      <div className="space-y-2">
                        <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-zinc-500 px-1">
                          <div className="col-span-2">{ar ? "الجولة" : "Set"}</div>
                          <div className="col-span-4">{ar ? "الوزن (كغ)" : "Weight (kg)"}</div>
                          <div className="col-span-4">{ar ? "التكرارات" : "Reps"}</div>
                          <div className="col-span-2 text-center">{ar ? "تم" : "Done"}</div>
                        </div>

                        {entry.sets.map((s, setIdx) => (
                          <div
                            key={setIdx}
                            className={`grid grid-cols-12 gap-2 items-center p-1.5 rounded-xl transition ${
                              s.completed ? "bg-emerald-500/10" : "bg-zinc-950/60"
                            }`}
                          >
                            <div className="col-span-2 text-xs font-bold text-zinc-400 px-2">
                              #{setIdx + 1}
                            </div>
                            <div className="col-span-4">
                              <input
                                type="number"
                                min={0}
                                step="0.5"
                                value={s.weight}
                                onChange={(e) =>
                                  updateSetField(
                                    exIdx,
                                    setIdx,
                                    "weight",
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm focus:border-emerald-500 outline-none"
                              />
                            </div>
                            <div className="col-span-4">
                              <input
                                type="number"
                                min={0}
                                value={s.reps}
                                onChange={(e) =>
                                  updateSetField(
                                    exIdx,
                                    setIdx,
                                    "reps",
                                    parseInt(e.target.value, 10) || 0
                                  )
                                }
                                className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm focus:border-emerald-500 outline-none"
                              />
                            </div>
                            <div className="col-span-2 flex justify-center">
                              <button
                                onClick={() =>
                                  updateSetField(exIdx, setIdx, "completed", !s.completed)
                                }
                                className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${
                                  s.completed
                                    ? "bg-emerald-500 text-zinc-950"
                                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                                }`}
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => addSetToEntry(exIdx)}
                        className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {ar ? "إضافة جولة أخرى" : "Add Set"}
                      </button>
                    </div>
                  );
                })}

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => handleSaveTodayWorkout("completed")}
                    className="flex-1 min-w-[200px] py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20"
                  >
                    {ar ? "✓ حفظ وإنهاء تمرين اليوم" : "✓ Finish & Save Workout"}
                  </button>
                  <button
                    onClick={() => handleSaveTodayWorkout("rest")}
                    className="px-5 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 font-bold text-sm text-sky-400"
                  >
                    {ar ? "تسجيل اليوم كعطلة / راحة" : "Mark as Rest Day"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SMART MONTHLY CALENDAR */}
        {tab === "calendar" && (
          <div className="space-y-6">
            {/* Monthly Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  icon: CheckCircle2,
                  color: "text-emerald-400",
                  value: calendarStats.completed,
                  label: ar ? "تمارين هذا الشهر" : "Workouts This Month",
                },
                {
                  icon: Coffee,
                  color: "text-sky-400",
                  value: calendarStats.rest,
                  label: ar ? "أيام راحة مسجلة" : "Logged Rest Days",
                },
                {
                  icon: Trophy,
                  color: "text-amber-400",
                  value: `${calendarStats.adherence}%`,
                  label: ar ? "نسبة الالتزام" : "Adherence Rate",
                },
                {
                  icon: Flame,
                  color: "text-orange-400",
                  value: calendarStats.streak,
                  label: ar ? "سلسلة الالتزام" : "Active Streak",
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800"
                >
                  <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
                  <div className="text-2xl font-extrabold">{stat.value}</div>
                  <div className="text-xs text-zinc-400 mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="p-4 sm:p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    if (calMonth === 0) {
                      setCalMonth(11);
                      setCalYear((y) => y - 1);
                    } else setCalMonth((m) => m - 1);
                  }}
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700"
                >
                  {ar ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                </button>
                <h2 className="text-lg font-extrabold">{monthName}</h2>
                <button
                  onClick={() => {
                    if (calMonth === 11) {
                      setCalMonth(0);
                      setCalYear((y) => y + 1);
                    } else setCalMonth((m) => m + 1);
                  }}
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700"
                >
                  {ar ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-zinc-500">
                {DAYS_INFO.map((d) => (
                  <div key={d.index} className="py-1">
                    {ar ? d.shortAr : d.shortEn}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: calendarStats.firstWeekday }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: calendarStats.daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const dateObj = new Date(calYear, calMonth, dayNum);
                  const iso = formatDateISO(dateObj);
                  const log = logsByDate.get(iso);
                  const plan = routineMap.get(dateObj.getDay());
                  const isToday = iso === todayISO;
                  const isSelected = iso === selectedCalDate;
                  const isMissed =
                    !log && iso >= trackingStartISO && iso < todayISO && plan && !plan.isRestDay;

                  let bgClass = "bg-zinc-950/70 border-zinc-800 text-zinc-300";
                  if (log?.status === "completed") {
                    bgClass =
                      "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-bold";
                  } else if (log?.status === "rest" || (plan?.isRestDay && iso >= trackingStartISO)) {
                    bgClass = "bg-sky-500/10 border-sky-500/30 text-sky-300";
                  } else if (isMissed) {
                    bgClass = "bg-rose-500/10 border-rose-500/30 text-rose-300";
                  }

                  return (
                    <button
                      key={iso}
                      onClick={() => setSelectedCalDate(iso)}
                      className={`h-12 sm:h-14 rounded-xl border flex flex-col items-center justify-center text-sm transition relative ${bgClass} ${
                        isSelected ? "ring-2 ring-emerald-400" : ""
                      } ${isToday ? "underline decoration-emerald-400 underline-offset-4" : ""}`}
                    >
                      <span>{dayNum}</span>
                      {log?.status === "completed" && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-0.5" />
                      )}
                      {log?.status === "rest" && (
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 pt-2 text-xs text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-500/40 border border-emerald-500" />
                  {ar ? "تمرين مكتمل" : "Completed"}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-sky-500/25 border border-sky-500/50" />
                  {ar ? "يوم عطلة / راحة" : "Rest Day"}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-rose-500/20 border border-rose-500/40" />
                  {ar ? "يوم فائت" : "Missed"}
                </span>
              </div>
            </div>

            {/* Selected Day Details */}
            <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-zinc-400">{selectedCalDate}</div>
                  <h3 className="font-bold text-base">
                    {selectedCalLog
                      ? ar
                        ? selectedCalLog.dayTitleAr
                        : selectedCalLog.dayTitleEn
                      : ar
                      ? "لا يوجد سجل لهذا اليوم"
                      : "No log for this date"}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={async () => {
                      await saveWorkoutLog({
                        date: selectedCalDate,
                        status: "rest",
                        dayTitleAr: "يوم راحة",
                        dayTitleEn: "Rest Day",
                        entries: [],
                      });
                      showToast(ar ? "تم تعيينه كيوم راحة" : "Marked as Rest Day");
                    }}
                    className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 text-xs font-bold"
                  >
                    {ar ? "تعيين كراحة" : "Mark Rest"}
                  </button>
                  {selectedCalLog && (
                    <button
                      onClick={async () => {
                        await deleteWorkoutLog({ date: selectedCalDate });
                        showToast(ar ? "تم حذف سجل اليوم" : "Log deleted");
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-xs font-bold"
                    >
                      {ar ? "حذف السجل" : "Delete Log"}
                    </button>
                  )}
                </div>
              </div>

              {selectedCalLog && selectedCalLog.entries.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  {selectedCalLog.entries.map((entry, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center justify-between gap-2 text-sm bg-zinc-950/60 px-3 py-2 rounded-xl"
                    >
                      <span className="font-semibold">
                        {ar ? entry.nameAr : entry.nameEn}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {entry.sets
                          .map((s) => `${s.weight}kg×${s.reps}`)
                          .join(" | ")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ROUTINE BUILDER */}
        {tab === "routine" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold">
                {ar ? "جدول التمارين الأسبوعي وأيام العطلة" : "Weekly Routine & Rest Days"}
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => handleApplyPreset("home")}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold"
                >
                  {ar ? "🏠 قالب منزلي" : "🏠 Home Preset"}
                </button>
                <button
                  onClick={() => handleApplyPreset("gym")}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold"
                >
                  {ar ? "🏋️ قالب جيم" : "🏋️ Gym Preset"}
                </button>
              </div>
            </div>

            {/* Day Tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {DAYS_INFO.map((d) => {
                const plan = routineMap.get(d.index);
                return (
                  <button
                    key={d.index}
                    onClick={() => {
                      setEditDayIdx(d.index);
                      setRoutineEditorKey("");
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 border transition ${
                      editDayIdx === d.index
                        ? "bg-emerald-500 text-zinc-950 border-emerald-400"
                        : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800"
                    }`}
                  >
                    <div>{ar ? d.ar : d.en}</div>
                    <div className="text-[10px] opacity-75">
                      {plan?.isRestDay
                        ? ar
                          ? "راحة"
                          : "Rest"
                        : `${plan?.exercises.length ?? 0} ${ar ? "تمرين" : "ex"}`}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Day Editor Card */}
            <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    {ar ? "عنوان اليوم (عربي)" : "Day Title (Arabic)"}
                  </label>
                  <input
                    value={editTitleAr}
                    onChange={(e) => setEditTitleAr(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">
                    {ar ? "عنوان اليوم (إنجليزي)" : "Day Title (English)"}
                  </label>
                  <input
                    value={editTitleEn}
                    onChange={(e) => setEditTitleEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editIsRest}
                  onChange={(e) => setEditIsRest(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500"
                />
                <span className="text-sm font-bold text-sky-400">
                  {ar ? "اجعل هذا اليوم يوم عطلة / راحة" : "Set this day as a Rest Day"}
                </span>
              </label>

              {!editIsRest && (
                <div className="space-y-3 pt-2 border-t border-zinc-800">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm">
                      {ar ? "تمارين هذا اليوم" : "Exercises for this day"} ({editExercises.length})
                    </h3>
                    <button
                      onClick={() => setShowPicker((p) => !p)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-xs font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {ar ? "إضافة تمرين" : "Add Exercise"}
                    </button>
                  </div>

                  {showPicker && (
                    <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 max-h-60 overflow-y-auto space-y-1.5">
                      {allLibraryExercises.map((ex) => (
                        <button
                          key={ex.id}
                          onClick={() => {
                            setEditExercises((prev) => [
                              ...prev,
                              {
                                id: `${ex.id}-${Date.now()}`,
                                nameAr: ex.nameAr,
                                nameEn: ex.nameEn,
                                muscleAr: ex.muscleAr,
                                muscleEn: ex.muscleEn,
                                sets: ex.defaultSets,
                                targetReps: ex.defaultReps,
                                restSeconds: ex.defaultRest,
                                youtubeUrl: ex.youtubeUrl,
                                notesAr: ex.notesAr,
                                notesEn: ex.notesEn,
                              },
                            ]);
                            setShowPicker(false);
                          }}
                          className="w-full text-start px-3 py-2 rounded-lg hover:bg-zinc-900 flex items-center justify-between text-xs"
                        >
                          <span className="font-semibold">
                            {ar ? ex.nameAr : ex.nameEn}
                          </span>
                          <span className="text-zinc-500">
                            {ar ? ex.muscleAr : ex.muscleEn}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {editExercises.map((ex, idx) => (
                    <div
                      key={ex.id}
                      className="p-3 rounded-xl bg-zinc-950/70 border border-zinc-800/80 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-bold text-sm">
                          {ar ? ex.nameAr : ex.nameEn}
                        </div>
                        <div className="text-xs text-zinc-500">
                          {ar ? ex.muscleAr : ex.muscleEn}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          value={ex.sets}
                          onChange={(e) =>
                            setEditExercises((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, sets: parseInt(e.target.value, 10) || 1 }
                                  : item
                              )
                            )
                          }
                          className="w-14 px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-center"
                          title={ar ? "الجولات" : "Sets"}
                        />
                        <span className="text-xs text-zinc-500">×</span>
                        <input
                          value={ex.targetReps}
                          onChange={(e) =>
                            setEditExercises((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, targetReps: e.target.value } : item
                              )
                            )
                          }
                          className="w-16 px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-center"
                          title={ar ? "التكرارات" : "Reps"}
                        />
                        <button
                          onClick={() =>
                            setEditExercises((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={handleSaveRoutineDay}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm"
              >
                {ar ? "حفظ تعديلات اليوم" : "Save Day Routine"}
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: EXERCISE LIBRARY */}
        {tab === "exercises" && (
          <div className="space-y-6">
            {/* Search & Filter */}
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-zinc-500 absolute top-3 start-3" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={ar ? "ابحث عن تمرين أو عضلة..." : "Search exercise or muscle..."}
                  className="w-full ps-9 pe-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <select
                value={muscleFilter}
                onChange={(e) => setMuscleFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm outline-none"
              >
                <option value="ALL">{ar ? "كل العضلات" : "All Muscles"}</option>
                {muscles.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Add Custom Exercise Form */}
            <form
              onSubmit={handleAddCustomExercise}
              className="p-4 sm:p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-3"
            >
              <h3 className="font-bold text-sm flex items-center gap-1.5 text-emerald-400">
                <Plus className="w-4 h-4" />
                {ar ? "إضافة تمرينك الخاص مع رابط فيديو YouTube" : "Add Your Custom Exercise & YouTube Link"}
              </h3>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <input
                  value={newExNameAr}
                  onChange={(e) => setNewExNameAr(e.target.value)}
                  placeholder={ar ? "اسم التمرين (عربي)" : "Exercise Name (Arabic)"}
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                />
                <input
                  value={newExNameEn}
                  onChange={(e) => setNewExNameEn(e.target.value)}
                  placeholder={ar ? "اسم التمرين (إنجليزي)" : "Exercise Name (English)"}
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                />
                <input
                  value={newExMuscleAr}
                  onChange={(e) => {
                    setNewExMuscleAr(e.target.value);
                    setNewExMuscleEn(e.target.value);
                  }}
                  placeholder={ar ? "العضلة المستهدفة" : "Target Muscle"}
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                />
                <input
                  value={newExYt}
                  onChange={(e) => setNewExYt(e.target.value)}
                  placeholder={ar ? "رابط فيديو يوتيوب (اختياري)" : "YouTube URL (optional)"}
                  className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
                />
              </div>
              <input
                value={newExNotesAr}
                onChange={(e) => setNewExNotesAr(e.target.value)}
                placeholder={ar ? "شرح أو ملاحظات الأداء (اختياري)" : "Form tips / notes (optional)"}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs"
              >
                {ar ? "حفظ التمرين في المكتبة" : "Save Custom Exercise"}
              </button>
            </form>

            {/* Exercises Grid */}
            <div className="grid sm:grid-cols-2 gap-3">
              {filteredLibrary.map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 rounded-2xl bg-zinc-900/75 border border-zinc-800 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-base">
                        {ar ? ex.nameAr : ex.nameEn}
                      </h4>
                      <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-xs text-zinc-300 shrink-0">
                        {ar ? ex.muscleAr : ex.muscleEn}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                      {ar ? ex.notesAr : ex.notesEn}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800/70">
                    {ex.youtubeUrl ? (
                      <button
                        onClick={() =>
                          setVideoModal({
                            title: ar ? ex.nameAr : ex.nameEn,
                            muscle: ar ? ex.muscleAr : ex.muscleEn,
                            youtubeUrl: ex.youtubeUrl,
                            notes: ar ? ex.notesAr : ex.notesEn,
                          })
                        }
                        className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 text-xs font-bold flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {ar ? "مشاهدة الشرح" : "Watch Video"}
                      </button>
                    ) : (
                      <span className="text-xs text-zinc-500">
                        {ar ? "بدون فيديو" : "No video"}
                      </span>
                    )}

                    {ex.isCustom && ex.dbId && (
                      <button
                        onClick={async () => {
                          await deleteCustomExercise({ id: ex.dbId! });
                          showToast(ar ? "تم حذف التمرين" : "Deleted");
                        }}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur px-2 py-2 grid grid-cols-4 gap-1">
        {(
          [
            { id: "today", icon: Dumbbell, label: ar ? "اليوم" : "Today" },
            { id: "calendar", icon: CalendarIcon, label: ar ? "التقويم" : "Calendar" },
            { id: "routine", icon: Sliders, label: ar ? "جدولي" : "Routine" },
            { id: "exercises", icon: BookOpen, label: ar ? "التمارين" : "Library" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`py-1.5 rounded-xl flex flex-col items-center gap-0.5 text-[11px] font-bold ${
              tab === item.id ? "text-emerald-400 bg-emerald-500/10" : "text-zinc-500"
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
      </nav>

      {/* Video & Instructions Modal */}
      {videoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setVideoModal(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">{videoModal.title}</h3>
                <p className="text-xs text-emerald-400">{videoModal.muscle}</p>
              </div>
              <button
                onClick={() => setVideoModal(null)}
                className="p-1.5 rounded-lg hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {getYoutubeEmbedUrl(videoModal.youtubeUrl) ? (
              <div className="aspect-video bg-black">
                <iframe
                  src={getYoutubeEmbedUrl(videoModal.youtubeUrl)!}
                  title={videoModal.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-zinc-400">
                {ar ? "رابط الفيديو غير صالح للعرض المدمج." : "Video URL cannot be embedded."}
              </div>
            )}
            {videoModal.notes && (
              <div className="p-4 text-sm text-zinc-300 bg-zinc-950/60">
                <span className="font-bold text-emerald-400">
                  {ar ? "نصائح الأداء: " : "Form Tips: "}
                </span>
                {videoModal.notes}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}