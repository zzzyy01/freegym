"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Dumbbell,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  X,
} from "lucide-react";
import { getYoutubeEmbedUrl } from "./exercisesData";

const TUTORIAL_VIDEO_URL = "";
const STEP_DURATION_MS = 6000;

interface TutorialButtonProps {
  lang: "ar" | "en";
}

export default function TutorialButton({ lang }: TutorialButtonProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const ar = lang === "ar";

  const slides = [
    {
      badgeAr: "الخطوة 1 من 5",
      badgeEn: "Step 1 of 5",
      titleAr: "اختر جدولك أو خصّصه كما تحب",
      titleEn: "Pick or Customize Your Weekly Plan",
      descAr:
        "من تبويب (جدولي) يمكنك تفعيل القالب المنزلي أو قالب الجيم بضغطة واحدة، أو اختيار أيام التمرين وأيام الراحة وإضافة تمارينك الخاصة.",
      descEn:
        "In the Routine tab, apply the Home or Gym template in one click, set your rest days, and add or remove any exercises.",
      icon: Sliders,
      visual: (
        <div className="w-full max-w-sm mx-auto space-y-2.5 text-xs">
          <div className="flex gap-2 justify-center">
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold">
              {ar ? "🏠 قالب منزلي" : "🏠 Home Plan"}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 font-bold">
              {ar ? "🏋️ قالب جيم" : "🏋️ Gym Plan"}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
            <span className="font-bold">
              {ar ? "الأحد — صدر وأكتاف" : "Sun — Push Day"}
            </span>
            <span className="text-emerald-400 font-bold">
              {ar ? "4 تمارين" : "4 exercises"}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-between">
            <span className="font-bold text-sky-300">
              {ar ? "الجمعة — يوم راحة" : "Fri — Rest Day"}
            </span>
            <Coffee className="w-4 h-4 text-sky-400" />
          </div>
        </div>
      ),
    },
    {
      badgeAr: "الخطوة 2 من 5",
      badgeEn: "Step 2 of 5",
      titleAr: "سجّل تمرين اليوم واستخدم المؤقت",
      titleEn: "Log Today's Sets & Auto Rest Timer",
      descAr:
        "في تبويب (تمرين اليوم) اكتب الوزن والتكرار واضغط علامة ✓ بعد كل جولة ليبدأ مؤقت الراحة تلقائياً، وعند الانتهاء اضغط «حفظ وإنهاء تمرين اليوم».",
      descEn:
        "Enter your weight and reps, tap ✓ to start the rest timer automatically, then hit Finish & Save Workout when done.",
      icon: Dumbbell,
      visual: (
        <div className="w-full max-w-sm mx-auto space-y-2.5 text-xs">
          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold text-zinc-300">
              <Clock className="w-4 h-4 text-emerald-400" />
              {ar ? "مؤقت الراحة" : "Rest Timer"}
            </span>
            <span className="font-mono text-lg font-extrabold text-emerald-400">
              01:00
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-between">
            <span className="font-bold">{ar ? "الجولة #1" : "Set #1"}</span>
            <span className="text-zinc-300">12 kg × 12</span>
            <span className="w-6 h-6 rounded-md bg-emerald-500 text-zinc-950 flex items-center justify-center">
              <Check className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      ),
    },
    {
      badgeAr: "الخطوة 3 من 5",
      badgeEn: "Step 3 of 5",
      titleAr: "فهم ألوان التقويم الشهري بسهولة",
      titleEn: "Understand Calendar Colors Instantly",
      descAr:
        "الأخضر يعني تمريناً مكتملاً، الأزرق يعني يوم راحة وعطلة، والأحمر يعني يوم تمرين فائت (يُحسب فقط من تاريخ بدايتك). اضغط أي يوم لعرض تفاصيله.",
      descEn:
        "Green = Completed workout, Blue = Rest day, Red = Missed workout (counted only after you start). Tap any date to inspect it.",
      icon: Calendar,
      visual: (
        <div className="w-full max-w-sm mx-auto grid grid-cols-3 gap-2.5 text-center text-xs font-bold">
          <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300">
            <div className="text-lg mb-1">18</div>
            <div>{ar ? "تمرين مكتمل" : "Completed"}</div>
          </div>
          <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-500/40 text-sky-300">
            <div className="text-lg mb-1">19</div>
            <div>{ar ? "يوم راحة" : "Rest Day"}</div>
          </div>
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300">
            <div className="text-lg mb-1">20</div>
            <div>{ar ? "يوم فائت" : "Missed"}</div>
          </div>
        </div>
      ),
    },
    {
      badgeAr: "الخطوة 4 من 5",
      badgeEn: "Step 4 of 5",
      titleAr: "شاهد فيديوهات الشرح وأضف تمارينك",
      titleEn: "Watch Form Videos & Add Custom Moves",
      descAr:
        "اضغط زر «فيديو وشرح» بجانب أي تمرين لمشاهدة طريقة الأداء الصحيحة داخل الموقع، أو افتح تبويب (التمارين) للبحث وإضافة تمارينك الخاصة.",
      descEn:
        "Tap Video & Guide next to any exercise to watch form demos inside the app, or open Exercises to add your own.",
      icon: BookOpen,
      visual: (
        <div className="w-full max-w-sm mx-auto p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold">
              {ar ? "تمرين الضغط (Push-ups)" : "Push-ups"}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/30 text-red-400 font-bold flex items-center gap-1">
              <Play className="w-3 h-3 fill-current" />
              {ar ? "فيديو وشرح" : "Video"}
            </span>
          </div>
          <p className="text-zinc-400">
            {ar
              ? "حافظ على استقامة الجسم وانزل ببطء حتى يقترب الصدر من الأرض."
              : "Keep your body straight and lower under full control."}
          </p>
        </div>
      ),
    },
    {
      badgeAr: "الخطوة 5 من 5",
      badgeEn: "Step 5 of 5",
      titleAr: "ثبّت FreeGym كتطبيق على هاتفك",
      titleEn: "Install FreeGym on iPhone or Android",
      descAr:
        "على الآيفون (Safari): اضغط زر المشاركة ← إضافة إلى الشاشة الرئيسية. على الأندرويد (Chrome): اضغط قائمة النقاط الثلاث (⋮) ← تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.",
      descEn:
        "On iPhone (Safari): tap Share → Add to Home Screen. On Android (Chrome): tap the three-dot menu (⋮) → Install app / Add to Home screen.",
      icon: Sparkles,
      visual: (
        <div className="w-full max-w-sm mx-auto space-y-3 text-xs">
          <div className="flex items-center justify-center gap-2.5">
            <div className="w-11 h-11 rounded-xl bg-zinc-950 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 font-black text-lg shadow-lg shadow-emerald-500/20">
              FG
            </div>
            <div className="text-start">
              <div className="font-extrabold text-zinc-100">FreeGym PWA</div>
              <div className="text-zinc-400">
                {ar ? "يعمل بملء الشاشة بدون متجر" : "Full-screen app, no store bloat"}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-start">
            <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
              <div className="font-extrabold text-emerald-400">
                iPhone (Safari)
              </div>
              <div className="text-zinc-300 leading-snug">
                {ar
                  ? "مشاركة (Share) ← إضافة إلى الشاشة الرئيسية"
                  : "Share → Add to Home Screen"}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
              <div className="font-extrabold text-sky-400">
                Android (Chrome)
              </div>
              <div className="text-zinc-300 leading-snug">
                {ar
                  ? "القائمة (⋮) ← تثبيت التطبيق / الشاشة الرئيسية"
                  : "Menu (⋮) → Install app / Add to Home screen"}
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  useEffect(() => {
    if (!open || !playing || TUTORIAL_VIDEO_URL) return;
    const tick = 100;
    const id = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (tick / STEP_DURATION_MS) * 100;
        if (next >= 100) {
          setStep((s) => {
            if (s < slides.length - 1) return s + 1;
            setPlaying(false);
            return s;
          });
          return 0;
        }
        return next;
      });
    }, tick);
    return () => clearInterval(id);
  }, [open, playing, slides.length]);

  const openModal = () => {
    setStep(0);
    setProgress(0);
    setPlaying(true);
    setOpen(true);
  };

  const goTo = (index: number) => {
    setStep(Math.max(0, Math.min(slides.length - 1, index)));
    setProgress(0);
  };

  const current = slides[step];
  const Icon = current.icon;
  const ytEmbed = getYoutubeEmbedUrl(TUTORIAL_VIDEO_URL);

  return (
    <>
      <button
        onClick={openModal}
        className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5 transition"
      >
        <Play className="w-3.5 h-3.5 fill-current" />
        <span>{ar ? "شرح الموقع" : "Guide"}</span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setOpen(false)}
          >
            <div
              dir={ar ? "rtl" : "ltr"}
              className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl my-auto text-zinc-100"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </div>
                  <h3 className="font-extrabold text-sm sm:text-base">
                    {ar
                      ? "كيف يعمل FreeGym في دقيقة واحدة"
                      : "How FreeGym Works in 1 Minute"}
                  </h3>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {TUTORIAL_VIDEO_URL ? (
                <div className="aspect-video bg-black">
                  {ytEmbed ? (
                    <iframe
                      src={ytEmbed}
                      title="FreeGym Tutorial"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={TUTORIAL_VIDEO_URL}
                      controls
                      autoPlay
                      className="w-full h-full"
                    />
                  )}
                </div>
              ) : (
                <div className="p-5 space-y-5">
                  <div className="grid grid-cols-5 gap-1.5">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => goTo(idx)}
                        className="h-1.5 rounded-full bg-zinc-800 overflow-hidden"
                        aria-label={`Step ${idx + 1}`}
                      >
                        <div
                          className="h-full bg-emerald-400 transition-all duration-100"
                          style={{
                            width:
                              idx < step
                                ? "100%"
                                : idx === step
                                ? `${progress}%`
                                : "0%",
                          }}
                        />
                      </button>
                    ))}
                  </div>

                  <div className="min-h-[210px] rounded-2xl bg-zinc-950/90 border border-zinc-800/90 p-5 flex flex-col items-center justify-center gap-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] font-bold">
                      <Icon className="w-3.5 h-3.5" />
                      {ar ? current.badgeAr : current.badgeEn}
                    </div>
                    {current.visual}
                  </div>

                  <div className="text-center space-y-1.5 px-2">
                    <h4 className="font-extrabold text-lg text-zinc-100">
                      {ar ? current.titleAr : current.titleEn}
                    </h4>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      {ar ? current.descAr : current.descEn}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                    <button
                      onClick={() => goTo(step - 1)}
                      disabled={step === 0}
                      className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-xs font-bold flex items-center gap-1"
                    >
                      {ar ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronLeft className="w-4 h-4" />
                      )}
                      {ar ? "السابق" : "Prev"}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (
                            !playing &&
                            step === slides.length - 1 &&
                            progress >= 95
                          ) {
                            setStep(0);
                            setProgress(0);
                          }
                          setPlaying((p) => !p);
                        }}
                        className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center gap-1.5"
                      >
                        {playing ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            {ar ? "إيقاف" : "Pause"}
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            {ar ? "تشغيل" : "Play"}
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setStep(0);
                          setProgress(0);
                          setPlaying(true);
                        }}
                        className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                        title={ar ? "إعادة من البداية" : "Replay"}
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>

                    {step < slides.length - 1 ? (
                      <button
                        onClick={() => goTo(step + 1)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold flex items-center gap-1"
                      >
                        {ar ? "التالي" : "Next"}
                        {ar ? (
                          <ChevronLeft className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                    ) : (
                      <Link
                        href="/demo"
                        onClick={() => setOpen(false)}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold"
                      >
                        {ar ? "جرّب بدون حساب" : "Try Live Demo"}
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}