"use client";

import { useEffect, useState } from "react";

const DEFAULT_STEPS = [
  "🤖 Menganalisa produk...",
  "✍️ Menulis konten...",
  "🔥 Membuat hook viral...",
  "🏷️ Menambahkan hashtag...",
  "✅ Hampir selesai...",
];

export default function LoadingOverlay({
  show,
  title = "AI Sedang Bekerja",
  steps = DEFAULT_STEPS,
}) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!show) {
      setCurrentStep(0);
      return;
    }

    let index = 0;

    const timer = setInterval(() => {
      index++;

      if (index < steps.length) {
        setCurrentStep(index);
      }
    }, 1800);

    return () => clearInterval(timer);
  }, [show, steps]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-center justify-center">

      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 w-[420px] max-w-[95%] shadow-2xl">

        <div className="flex justify-center mb-6">

          <div className="h-16 w-16 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>

        </div>

        <h2 className="text-center text-2xl font-bold text-white mb-2">
          {title}
        </h2>

        <p className="text-center text-slate-400 mb-8">
          Mohon tunggu sebentar...
        </p>

        <div className="space-y-3">

          {steps.map((step, index) => (

            <div
              key={index}
              className={`transition-all duration-300 rounded-lg px-3 py-2

              ${
                index < currentStep
                  ? "bg-emerald-600 text-white"
                  : index === currentStep
                  ? "bg-blue-600 text-white animate-pulse"
                  : "bg-slate-800 text-slate-500"
              }
              `}
            >
              {step}
            </div>

          ))}

        </div>

      </div>

    </div>
  );
}