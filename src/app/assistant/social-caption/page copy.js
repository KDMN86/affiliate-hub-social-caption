"use client";

import { useState, useEffect } from "react";

// 👇 GANTI DENGAN URL APPS SCRIPT KAMU
const CLOUD_API_URL =
  "https://script.google.com/macros/s/AKfycbzdGZaLFeeN6HtwhvYrQex7qJCVcLceSj8oQnZj-bbO3ubknufuLZbtZd0JD2qGZ6tG/exec";

export default function SocialCaptionGenerator() {
  // Form state
  const [judulProduk, setJudulProduk] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [platform, setPlatform] = useState("instagram");
  const [angle, setAngle] = useState("edukasi");

  // Result state
  const [captions, setCaptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Tab Navigation
  const [activeTab, setActiveTab] = useState("generator"); // generator | cloud | local

  // Cloud State
  const [savedCaptions, setSavedCaptions] = useState([]);
  const [loadingCloud, setLoadingCloud] = useState(false);

  // Local State
  const [localCaptions, setLocalCaptions] = useState([]);

  // Search
  const [searchSaved, setSearchSaved] = useState("");

  // Load saved data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem("socialCaptionData");
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setJudulProduk(parsed.judulProduk || "");
        setDeskripsi(parsed.deskripsi || "");
        setPlatform(parsed.platform || "instagram");
        setAngle(parsed.angle || "edukasi");
        setCaptions(parsed.captions || []);
      } catch (e) {
        console.error("Error loading saved data:", e);
      }
    }

    // Load local captions
    const dataLokal = localStorage.getItem("localSocialCaptions");
    if (dataLokal) {
      setLocalCaptions(JSON.parse(dataLokal));
    }
  }, []);

  // Auto-save form to localStorage
  useEffect(() => {
    const dataToSave = {
      judulProduk,
      deskripsi,
      platform,
      angle,
      captions,
      lastSaved: new Date().toISOString(),
    };
    localStorage.setItem("socialCaptionData", JSON.stringify(dataToSave));
  }, [judulProduk, deskripsi, platform, angle, captions]);

  // Fetch cloud data when cloud tab is active
  useEffect(() => {
    if (activeTab === "cloud") {
      fetchCloudCaptions();
    }
  }, [activeTab]);

  const fetchCloudCaptions = async () => {
    setLoadingCloud(true);
    try {
      // Tambahkan parameter type=social-caption
      const response = await fetch(CLOUD_API_URL + "?type=social-caption");
      const data = await response.json();
      setSavedCaptions(data);
    } catch (error) {
      console.error("Gagal mengambil catatan cloud:", error);
      setError("Gagal mengambil data dari cloud");
    } finally {
      setLoadingCloud(false);
    }
  };

  const handleGenerate = async () => {
    if (!judulProduk.trim() || !deskripsi.trim()) {
      setError("Judul produk dan deskripsi harus diisi!");
      return;
    }

    setLoading(true);
    setError("");
    setCaptions([]);

    try {
      const response = await fetch("/api/generate/social-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judulProduk,
          deskripsi,
          platform,
          angle,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal generate caption");
      }

      // Parse JSON result
      let parsedCaptions;
      try {
        parsedCaptions = JSON.parse(data.result);
      } catch (e) {
        parsedCaptions = [
          {
            caption: data.result,
            hook: "Caption Generated",
            characterCount: data.result.length,
          },
        ];
      }

      setCaptions(parsedCaptions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (caption, index) => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  // =======================================
  // SAVE TO CLOUD (GOOGLE SHEETS)
  // =======================================
  const handleSaveCloud = async (captionData, index) => {
    if (!judulProduk.trim()) {
      return alert("Isi judul produk dulu ya 😊");
    }

    const captionBaru = {
      method: "POST",
      id: Date.now().toString(),
      type: "social-caption",
      title: `${judulProduk} - ${getPlatformName(platform)}`,
      link: "",
      tanggal: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      text: captionData.caption,
      metadata: JSON.stringify({
        platform,
        angle,
        hook: captionData.hook,
        produk: judulProduk,
        deskripsi,
      }),
    };

    alert("⏳ Sedang menyimpan ke Google Sheets...");

    try {
      await fetch(CLOUD_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(captionBaru),
      });

      alert("✅ Berhasil disimpan ke Cloud! Bisa dibuka di HP & PC.");
    } catch (error) {
      alert("❌ Gagal menyimpan ke cloud: " + error.message);
    }
  };

  const handleDeleteCloud = async (idHapus) => {
    if (
      confirm("Yakin ingin menghapus caption ini dari Cloud secara permanen?")
    ) {
      setSavedCaptions((prev) => prev.filter((item) => item.id !== idHapus));
      try {
        await fetch(CLOUD_API_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ method: "DELETE", id: idHapus }),
        });
      } catch (error) {
        alert("Gagal menghapus dari database Cloud!");
      }
    }
  };

  // =======================================
  // SAVE TO LOCAL STORAGE
  // =======================================
  const handleSaveLocal = (captionData, index) => {
    if (!judulProduk.trim()) {
      return alert("Isi judul produk dulu ya 😊");
    }

    const captionBaru = {
      id: Date.now().toString(),
      type: "social-caption",
      title: `${judulProduk} - ${getPlatformName(platform)}`,
      link: "",
      tanggal: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      text: captionData.caption,
      metadata: {
        platform,
        angle,
        hook: captionData.hook,
        produk: judulProduk,
        deskripsi,
      },
    };

    const dataTerbaru = [captionBaru, ...localCaptions];
    setLocalCaptions(dataTerbaru);
    localStorage.setItem("localSocialCaptions", JSON.stringify(dataTerbaru));

    alert("✅ Berhasil disimpan ke Penyimpanan Lokal (Browser ini)!");
  };

  const handleDeleteLocal = (idHapus) => {
    if (
      confirm(
        "Yakin ingin menghapus caption ini dari penyimpanan Lokal perangkat ini?",
      )
    ) {
      const dataTerbaru = localCaptions.filter((item) => item.id !== idHapus);
      setLocalCaptions(dataTerbaru);
      localStorage.setItem("localSocialCaptions", JSON.stringify(dataTerbaru));
    }
  };

  const handleClear = () => {
    if (
      confirm(
        "Mulai produk baru? Judul, deskripsi, dan hasil generate akan dikosongkan.",
      )
    ) {
      setJudulProduk("");
      setDeskripsi("");
      setCaptions([]);
      localStorage.removeItem("socialCaptionData");
    }
  };

  const getPlatformIcon = (p) => {
    const icons = {
      instagram: "📸",
      twitter: "🐦",
      facebook: "📘",
      whatsapp: "💬",
      tiktok: "🎵",
    };
    return icons[p] || "📱";
  };

  const getPlatformName = (p) => {
    const names = {
      instagram: "Instagram",
      twitter: "Twitter/X",
      facebook: "Facebook",
      whatsapp: "WhatsApp/Telegram",
      tiktok: "TikTok",
    };
    return names[p] || p;
  };

  const toggleExpandCloud = (id) => {
    setSavedCaptions(
      savedCaptions.map((item) =>
        item.id === id ? { ...item, expanded: !item.expanded } : item,
      ),
    );
  };

  const toggleExpandLocal = (id) => {
    setLocalCaptions(
      localCaptions.map((item) =>
        item.id === id ? { ...item, expanded: !item.expanded } : item,
      ),
    );
  };

  // Filter Pencarian
  const filteredCloud = savedCaptions.filter((item) =>
    item.title?.toLowerCase().includes(searchSaved.toLowerCase()),
  );
  const filteredLocal = localCaptions.filter((item) =>
    item.title?.toLowerCase().includes(searchSaved.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            📝 Social Caption Generator
          </h1>
          <p className="text-slate-400">
            Buat caption media sosial yang engaging dan nggak terlihat jualan
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-col sm:flex-row bg-slate-800 p-1 rounded-xl gap-1 mb-6">
          <button
            onClick={() => setActiveTab("generator")}
            className={`flex-1 py-2 font-bold text-sm rounded-lg transition ${
              activeTab === "generator"
                ? "bg-slate-700 shadow text-blue-400"
                : "text-slate-400 hover:bg-slate-700"
            }`}
          >
            ✨ Buat Caption
          </button>
          <button
            onClick={() => setActiveTab("cloud")}
            className={`flex-1 py-2 font-bold text-sm rounded-lg transition ${
              activeTab === "cloud"
                ? "bg-slate-700 shadow text-emerald-400"
                : "text-slate-400 hover:bg-slate-700"
            }`}
          >
            ☁️ Tersimpan Cloud
          </button>
          <button
            onClick={() => setActiveTab("local")}
            className={`flex-1 py-2 font-bold text-sm rounded-lg transition ${
              activeTab === "local"
                ? "bg-slate-700 shadow text-purple-400"
                : "text-slate-400 hover:bg-slate-700"
            }`}
          >
            💾 Tersimpan Lokal
          </button>
        </div>

        {/* =======================================
            TAB 1: GENERATOR 
        ======================================= */}
        {activeTab === "generator" && (
          <>
            {/* Input Form */}
            <div className="bg-slate-800 rounded-xl p-6 mb-6 shadow-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* Platform Selection */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-300">
                    📱 Platform Target
                  </label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="instagram">📸 Instagram</option>
                    <option value="twitter">🐦 Twitter/X</option>
                    <option value="facebook">📘 Facebook</option>
                    <option value="whatsapp">💬 WhatsApp/Telegram</option>
                    <option value="tiktok">🎵 TikTok</option>
                  </select>
                </div>

                {/* Angle Selection */}
                <div>
                  <label className="block text-sm font-medium mb-2 text-slate-300">
                    🎭 Gaya Penulisan
                  </label>
                  <select
                    value={angle}
                    onChange={(e) => setAngle(e.target.value)}
                    className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="edukasi">🎓 Edukasi/Tips</option>
                    <option value="storytelling">📖 Storytelling</option>
                    <option value="review">⭐ Review Jujur</option>
                    <option value="problem">🔧 Problem-Solution</option>
                    <option value="humor">😂 Santai/Humor</option>
                  </select>
                </div>
              </div>

              {/* Product Title */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-slate-300">
                  🏷️ Judul Produk
                </label>
                <input
                  type="text"
                  value={judulProduk}
                  onChange={(e) => setJudulProduk(e.target.value)}
                  placeholder="Contoh: Wireless Earbuds Bluetooth 5.0"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Product Description */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2 text-slate-300">
                  📄 Deskripsi Produk
                </label>
                <textarea
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Jelaskan fitur, keunggulan, dan manfaat produk secara singkat..."
                  rows={4}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <span>✨</span>
                      <span>Generate Caption</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleClear}
                  className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors duration-200"
                >
                  🗑️ Clear
                </button>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-200">
                  ⚠️ {error}
                </div>
              )}
            </div>

            {/* Results */}
            {captions.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-300">
                  📋 Hasil Generate ({captions.length} variasi)
                </h2>

                {captions.map((item, index) => (
                  <div
                    key={index}
                    className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700 hover:border-blue-500 transition-colors duration-200"
                  >
                    {/* Caption Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {getPlatformIcon(platform)}
                        </span>
                        <div>
                          <h3 className="font-semibold text-white">
                            Variasi #{index + 1}
                          </h3>
                          <p className="text-sm text-slate-400">
                            {getPlatformName(platform)} • {item.characterCount}{" "}
                            karakter
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleCopy(item.caption, `gen-${index}`)}
                        className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                          copiedIndex === `gen-${index}`
                            ? "bg-green-600 text-white"
                            : "bg-blue-600 hover:bg-blue-700 text-white"
                        }`}
                      >
                        {copiedIndex === `gen-${index}` ? (
                          <>
                            <span>✓</span>
                            <span>Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <span>📋</span>
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Hook Preview */}
                    {item.hook && (
                      <div className="mb-3 p-3 bg-slate-700/50 rounded-lg border-l-4 border-yellow-500">
                        <p className="text-sm text-slate-300">
                          <span className="text-yellow-500 font-semibold">
                            Hook:{" "}
                          </span>
                          {item.hook}
                        </p>
                      </div>
                    )}

                    {/* Caption Content */}
                    <div className="bg-slate-900/50 rounded-lg p-4 font-mono text-sm text-slate-200 whitespace-pre-wrap leading-relaxed mb-4">
                      {item.caption}
                    </div>

                    {/* Save Buttons */}
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => handleSaveLocal(item, index)}
                        className="text-xs bg-blue-900/50 text-blue-300 hover:bg-blue-900 border border-blue-700 px-3 py-1.5 rounded-lg font-bold transition"
                      >
                        💾 Simpan Lokal
                      </button>
                      <button
                        onClick={() => handleSaveCloud(item, index)}
                        className="text-xs bg-emerald-900/50 text-emerald-300 hover:bg-emerald-900 border border-emerald-700 px-3 py-1.5 rounded-lg font-bold transition"
                      >
                        ☁️ Simpan Cloud
                      </button>
                    </div>

                    {/* Character Counter */}
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                      <span>
                        {item.characterCount} karakter
                        {platform === "twitter" &&
                          item.characterCount > 280 && (
                            <span className="text-red-400 ml-2">
                              ⚠️ Melebihi limit Twitter!
                            </span>
                          )}
                      </span>
                      <span>Platform: {getPlatformName(platform)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {captions.length === 0 && !loading && (
              <div className="text-center py-12 text-slate-500">
                <div className="text-6xl mb-4">📝</div>
                <p className="text-lg">
                  Masukkan detail produk dan klik "Generate Caption" untuk
                  memulai
                </p>
                <p className="text-sm mt-2">
                  AI akan membuat 5 variasi caption yang engaging dan natural
                </p>
              </div>
            )}
          </>
        )}

        {/* =======================================
            TAB 2: CLOUD SYNC
        ======================================= */}
        {activeTab === "cloud" && (
          <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
            <input
              type="text"
              value={searchSaved}
              onChange={(e) => setSearchSaved(e.target.value)}
              placeholder="🔍 Cari di Cloud..."
              className="w-full mb-6 p-3 border border-slate-600 rounded-lg outline-none focus:border-emerald-500 text-sm shadow-sm bg-slate-700 text-white"
            />

            {loadingCloud ? (
              <div className="text-center py-12 text-emerald-400 font-bold animate-pulse">
                ☁️ Mengunduh dari Google Sheets...
              </div>
            ) : filteredCloud.length === 0 ? (
              <div className="text-center py-12 bg-slate-700 border border-slate-600 rounded-xl">
                <div className="text-4xl mb-3">📭</div>
                <h4 className="font-bold text-slate-300">
                  Belum Ada Catatan Cloud
                </h4>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {filteredCloud.map((item, index) => (
                  <div
                    key={item.id}
                    className="bg-slate-700 border border-emerald-700 rounded-xl p-5"
                  >
                    <div className="flex justify-between items-center gap-3">
                      <button
                        onClick={() => toggleExpandCloud(item.id)}
                        className="text-left flex-1 group"
                      >
                        <div className="font-bold text-slate-200 group-hover:text-emerald-400 transition">
                          ☁️ {item.title}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          {item.tanggal}
                        </div>
                      </button>
                      <button
                        onClick={() => handleDeleteCloud(item.id)}
                        className="text-xs bg-rose-900/50 text-rose-300 hover:bg-rose-900 border border-rose-700 px-3 py-1.5 rounded-lg font-bold transition"
                      >
                        🗑️ Hapus
                      </button>
                    </div>

                    {item.expanded && (
                      <div className="mt-4 border-t border-slate-600 pt-4 space-y-4">
                        {item.metadata && (
                          <div className="text-xs text-slate-400 bg-slate-900/50 p-3 rounded-lg">
                            {(() => {
                              try {
                                const meta =
                                  typeof item.metadata === "string"
                                    ? JSON.parse(item.metadata)
                                    : item.metadata;
                                return (
                                  <>
                                    <p>
                                      <span className="text-emerald-400">
                                        Platform:
                                      </span>{" "}
                                      {getPlatformName(meta.platform)}
                                    </p>
                                    <p>
                                      <span className="text-emerald-400">
                                        Gaya:
                                      </span>{" "}
                                      {meta.angle}
                                    </p>
                                  </>
                                );
                              } catch {
                                return null;
                              }
                            })()}
                          </div>
                        )}
                        <div className="whitespace-pre-line text-sm leading-relaxed text-slate-200 p-4 bg-slate-900/50 rounded-lg border border-slate-600">
                          {item.text}
                        </div>
                        <button
                          onClick={() =>
                            handleCopy(item.text, `cloud-${index}`)
                          }
                          className="w-full text-sm border py-2.5 rounded-lg font-bold transition bg-slate-700 text-slate-200 border-slate-600 hover:bg-slate-600"
                        >
                          {copiedIndex === `cloud-${index}`
                            ? "✅ Disalin!"
                            : "📋 Copy Caption"}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =======================================
            TAB 3: LOCAL STORAGE
        ======================================= */}
        {activeTab === "local" && (
          <div className="bg-slate-800 rounded-xl p-6 shadow-lg">
            <input
              type="text"
              value={searchSaved}
              onChange={(e) => setSearchSaved(e.target.value)}
              placeholder="🔍 Cari di Lokal..."
              className="w-full mb-6 p-3 border border-slate-600 rounded-lg outline-none focus:border-purple-500 text-sm shadow-sm bg-slate-700 text-white"
            />

            {filteredLocal.length === 0 ? (
              <div className="text-center py-12 bg-slate-700 border border-slate-600 rounded-xl">
                <div className="text-4xl mb-3">💾</div>
                <h4 className="font-bold text-slate-300">
                  Belum Ada Catatan Lokal
                </h4>
                <p className="text-sm text-slate-400 mt-1">
                  Caption lokal hanya tersimpan di perangkat ini.
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {filteredLocal.map((item, index) => (
                  <div
                    key={item.id}
                    className="bg-slate-700 border border-purple-700 rounded-xl p-5"
                  >
                    <div className="flex justify-between items-center gap-3">
                      <button
                        onClick={() => toggleExpandLocal(item.id)}
                        className="text-left flex-1 group"
                      >
                        <div className="font-bold text-slate-200 group-hover:text-purple-400 transition">
                          💾 {item.title}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          {item.tanggal}
                        </div>
                      </button>
                      <button
                        onClick={() => handleDeleteLocal(item.id)}
                        className="text-xs bg-rose-900/50 text-rose-300 hover:bg-rose-900 border border-rose-700 px-3 py-1.5 rounded-lg font-bold transition"
                      >
                        🗑️ Hapus
                      </button>
                    </div>

                    {item.expanded && (
                      <div className="mt-4 border-t border-slate-600 pt-4 space-y-4">
                        {item.metadata && (
                          <div className="text-xs text-slate-400 bg-slate-900/50 p-3 rounded-lg">
                            <p>
                              <span className="text-purple-400">Platform:</span>{" "}
                              {getPlatformName(item.metadata.platform)}
                            </p>
                            <p>
                              <span className="text-purple-400">Gaya:</span>{" "}
                              {item.metadata.angle}
                            </p>
                          </div>
                        )}
                        <div className="whitespace-pre-line text-sm leading-relaxed text-slate-200 p-4 bg-slate-900/50 rounded-lg border border-slate-600">
                          {item.text}
                        </div>
                        <button
                          onClick={() =>
                            handleCopy(item.text, `local-${index}`)
                          }
                          className="w-full text-sm border py-2.5 rounded-lg font-bold transition bg-slate-700 text-slate-200 border-slate-600 hover:bg-slate-600"
                        >
                          {copiedIndex === `local-${index}`
                            ? "✅ Disalin!"
                            : "📋 Copy Caption"}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
