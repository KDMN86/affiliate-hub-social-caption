"use client";

import { useEffect } from "react";

export default function Toast({
  show,
  message,
  type = "success",
  duration = 3000,
  onClose,
}) {
  useEffect(() => {
    if (!show) return;

    const timer = setTimeout(() => {
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [show, duration, onClose]);

  if (!show) return null;

  const styles = {
    success: {
      bg: "bg-emerald-600",
      icon: "✅",
    },

    error: {
      bg: "bg-red-600",
      icon: "❌",
    },

    warning: {
      bg: "bg-yellow-500",
      icon: "⚠️",
    },

    info: {
      bg: "bg-blue-600",
      icon: "ℹ️",
    },
  };

  const current = styles[type] || styles.success;

  return (
    <div className="fixed top-5 right-5 z-[9999] animate-in slide-in-from-right duration-300">
      <div
        className={`
          ${current.bg}
          flex
          items-center
          gap-3
          rounded-xl
          shadow-xl
          px-5
          py-4
          min-w-[320px]
          max-w-[420px]
          text-white
        `}
      >
        <div className="text-xl">{current.icon}</div>

        <div className="flex-1">{message}</div>

        <button
          onClick={onClose}
          className="opacity-70 hover:opacity-100 text-lg"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
