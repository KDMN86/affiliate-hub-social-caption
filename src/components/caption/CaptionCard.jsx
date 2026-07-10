"use client";

import Button from "@/components/ui/Button";
import SaveButtons from "./SaveButtons";

export default function CaptionCard({
  item,
  index,
  platform,
  copied,
  onCopy,
  onSaveCloud,
  onSaveLocal,
}) {
  const platformIcon = {
    instagram: "📸",
    facebook: "📘",
    twitter: "🐦",
    whatsapp: "💬",
    tiktok: "🎵",
  };

  const platformName = {
    instagram: "Instagram",
    facebook: "Facebook",
    twitter: "Twitter / X",
    whatsapp: "WhatsApp",
    tiktok: "TikTok",
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700 hover:border-blue-500 transition">
      {/* Header */}

      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{platformIcon[platform]}</span>

          <div>
            <h3 className="font-bold text-white">Variasi #{index + 1}</h3>

            <p className="text-xs text-slate-400">{platformName[platform]}</p>
          </div>
        </div>

        <Button
          size="sm"
          icon={copied ? "✅" : "📋"}
          onClick={() => onCopy(item.caption, `gen-${index}`)}
        >
          {copied ? "Tersalin" : "Copy"}
        </Button>
      </div>

      {/* Hook */}

      {item.hook && (
        <div className="mb-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30 p-3">
          <div className="text-yellow-400 text-sm font-bold mb-1">🎯 Hook</div>

          <div className="text-slate-200">{item.hook}</div>
        </div>
      )}

      {/* Caption */}

      <div className="rounded-xl bg-slate-900 border border-slate-700 p-4 whitespace-pre-wrap leading-7 text-slate-200">
        {item.caption}
      </div>

      {/* Footer */}

      <div className="flex justify-between items-center mt-5">
        <div className="text-xs text-slate-400">
          {item.characterCount ?? item.caption.length} karakter
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            icon="💾"
            onClick={() => onSaveLocal(item, index)}
          >
            Lokal
          </Button>

          <Button
            size="sm"
            variant="success"
            icon="☁️"
            onClick={() => onSaveCloud(item, index)}
          >
            Cloud
          </Button>
        </div>
      </div>
    </div>
  );
}
