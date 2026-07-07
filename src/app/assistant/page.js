"use client";
import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import Link from "next/link";

export default function AssistantPage() {
  const [password, setPassword] = useState("");
  const [isLocked, setIsLocked] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  // State Trend Explorer
  const [kategori, setKategori] = useState("");
  const [hasilTrend, setHasilTrend] = useState("");
  const [loadingTrend, setLoadingTrend] = useState(false);

  // State Content Assistant & Voiceover
  const [produk, setProduk] = useState("");
  const [riwayat, setRiwayat] = useState([]);
  const [loadingAI, setLoadingAI] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(null);
  const [pilihanSuara, setPilihanSuara] = useState("pNInz6obpgDQGcFmaJgB");

  // State Upload Gambar
  const [fileGambar, setFileGambar] = useState(null);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [urlGambar, setUrlGambar] = useState("");

  // State Link Builder
  const [domainUtama, setDomainUtama] = useState(
    "https://affiliate-hub-lemon.vercel.app",
  );
  const [platform, setPlatform] = useState("tiktok");
  const linkPelacak = `${domainUtama}/?utm_source=${platform}`;

  // Cek Bypass URL
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("bypass") === "true") {
        setIsLocked(false);
        window.history.replaceState(null, "", "/assistant");
      }
    }
    setIsReady(true);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === "rahasia123" || password === "cuan") {
      setIsLocked(false);
    } else {
      alert("Teeet! Password salah!");
      setPassword("");
    }
  };

  const copyTeks = (teks) => {
    navigator.clipboard.writeText(teks);
    alert("Teks berhasil disalin! 📋");
  };

  // API Asli: /api/trend
  const generateTrend = async () => {
    if (!kategori) return alert("Masukkan kategori pasar dulu ya!");
    setLoadingTrend(true);
    setHasilTrend("");
    try {
      const res = await fetch("/api/trend", {
        method: "POST",
        body: JSON.stringify({ kategori }),
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      setHasilTrend(data.result || data.error);
    } catch (error) {
      setHasilTrend("Terjadi kesalahan sistem saat memanggil API Trend.");
    }
    setLoadingTrend(false);
  };

  // API Asli: /api/generate
  const generateAI = async () => {
    if (!produk) return alert("Masukkan nama produk dulu ya!");
    setLoadingAI(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({ produk }),
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      setRiwayat((prev) => [
        {
          id: Date.now(),
          namaProduk: produk,
          teks: data.result || data.error,
          teksVoiceover: "",
          audioUrl: null,
        },
        ...prev,
      ]);
      setProduk("");
    } catch (error) {
      alert("Terjadi kesalahan sistem saat memanggil API Generate.");
    }
    setLoadingAI(false);
  };

  const ubahTeksVoiceover = (id, teksBaru) => {
    setRiwayat((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, teksVoiceover: teksBaru } : item,
      ),
    );
  };

  // API Asli: /api/tts
  const generateSuara = async (idRiwayat, teksVoice) => {
    if (!teksVoice || teksVoice.trim() === "")
      return alert("Silakan paste teks yang ingin disuarakan!");
    setLoadingAudio(idRiwayat);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        body: JSON.stringify({ text: teksVoice, voiceId: pilihanSuara }),
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Gagal memanggil API TTS");
      const blob = await res.blob();
      setRiwayat((prev) =>
        prev.map((item) =>
          item.id === idRiwayat
            ? { ...item, audioUrl: URL.createObjectURL(blob) }
            : item,
        ),
      );
    } catch (error) {
      alert("Gagal membuat suara.");
    }
    setLoadingAudio(null);
  };

  // API Asli: /api/upload
  const uploadGambar = async () => {
    if (!fileGambar)
      return alert("Pilih gambar dari perangkat Anda terlebih dahulu!");
    setLoadingUpload(true);
    setUrlGambar("");
    const formData = new FormData();
    formData.append("image", fileGambar);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        setUrlGambar(data.url);
      } else {
        alert("Upload Gagal: " + data.error);
      }
    } catch (error) {
      alert("Terjadi kesalahan sistem saat mengunggah.");
    }
    setLoadingUpload(false);
  };

  const MarkdownKomponen = {
    h1: ({ node, ...props }) => (
      <h1 className="text-2xl font-bold mt-4 mb-2" {...props} />
    ),
    h2: ({ node, ...props }) => (
      <h2 className="text-xl font-bold mt-4 mb-2 text-gray-800" {...props} />
    ),
    h3: ({ node, ...props }) => (
      <h3 className="text-lg font-bold mt-4 mb-2 text-gray-900" {...props} />
    ),
    strong: ({ node, ...props }) => (
      <strong className="font-bold text-black" {...props} />
    ),
    p: ({ node, ...props }) => (
      <p className="mb-4 text-gray-700 leading-relaxed" {...props} />
    ),
    ul: ({ node, ...props }) => (
      <ul className="list-disc pl-5 mb-4 text-gray-700" {...props} />
    ),
    ol: ({ node, ...props }) => (
      <ol className="list-decimal pl-5 mb-4 text-gray-700" {...props} />
    ),
  };

  if (!isReady) return <div className="min-h-screen bg-gray-50"></div>;

  if (isLocked) {
    return (
      <main className="min-h-screen bg-gray-100 flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-sm bg-white p-8 rounded-3xl shadow-2xl text-center border border-gray-200">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Area Admin</h1>
          <form onSubmit={handleLogin} className="flex flex-col gap-4 mt-6">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan Password..."
              className="border-2 border-gray-200 p-4 rounded-xl text-center text-gray-800 outline-none focus:border-gray-500"
            />
            <button
              type="submit"
              className="bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-black transition-all"
            >
              Buka Kunci
            </button>
          </form>
        </div>
      </main>
    );
  }

  const menuItems = [
    {
      id: "trend",
      label: "AI Trend Explorer",
      icon: "📈",
      color: "bg-purple-50 text-purple-600 border-purple-200",
    },
    {
      id: "content",
      label: "Content & Voiceover",
      icon: "🤖",
      color: "bg-blue-50 text-blue-600 border-blue-200",
    },
    {
      id: "upload",
      label: "Upload Foto Produk",
      icon: "🖼️",
      color: "bg-pink-50 text-pink-600 border-pink-200",
    },
    {
      id: "link",
      label: "A/B Link Builder",
      icon: "🔗",
      color: "bg-emerald-50 text-emerald-600 border-emerald-200",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-4 md:p-8 font-sans pb-20">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        {/* Header Navigation */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-200 gap-4">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            🤖 Area Admin
          </h1>
          <div className="flex gap-3 w-full md:w-auto">
            {activeTab !== "dashboard" ? (
              <button
                onClick={() => setActiveTab("dashboard")}
                className="flex-1 md:flex-none bg-gray-100 text-gray-700 font-bold py-2 px-4 rounded-lg hover:bg-gray-200 transition-all shadow-sm text-sm"
              >
                ⬅️ Kembali
              </button>
            ) : (
              <a
                href="https://analytics.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 md:flex-none bg-gray-900 text-white font-semibold py-2 px-4 rounded-lg hover:bg-black transition-all shadow text-sm flex items-center justify-center"
              >
                📊 Lihat Analitik
              </a>
            )}
            <button
              onClick={() => setIsLocked(true)}
              className="flex-1 md:flex-none border border-red-500 text-red-500 hover:bg-red-50 font-semibold py-2 px-4 rounded-lg text-sm transition-all"
            >
              🔒 Kunci
            </button>
          </div>
        </div>

        {/* --- GRID UTAMA --- */}
        {activeTab === "dashboard" && (
          <div className="space-y-8 animate-fadeIn">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                Fitur Konsol Utama
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className="flex flex-col items-center justify-center p-5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 group text-center"
                  >
                    <span
                      className={`text-3xl p-3 rounded-xl mb-3 ${item.color.split(" ")[0]} group-hover:scale-110 transition-transform`}
                    >
                      {item.icon}
                    </span>
                    <span className="text-xs font-bold text-gray-700 tracking-tight">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                Alat Generator Kreatif (Baru)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Link
                  href="/assistant/script-generator"
                  className="flex flex-col items-center justify-center p-5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 group text-center"
                >
                  <span className="text-3xl p-3 bg-orange-50 text-orange-600 rounded-xl mb-3 group-hover:scale-110 transition-transform">
                    📝
                  </span>
                  <span className="text-xs font-bold text-gray-700 tracking-tight">
                    Shopee Video Script
                  </span>
                </Link>
                <Link
                  href="/assistant/social-caption"
                  className="flex flex-col items-center justify-center p-5 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 group text-center"
                >
                  <span className="text-3xl p-3 bg-indigo-50 text-indigo-600 rounded-xl mb-3 group-hover:scale-110 transition-transform">
                    💬
                  </span>
                  <span className="text-xs font-bold text-gray-700 tracking-tight">
                    Social Caption
                  </span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* --- KONTEN TAB FEATURE --- */}
        {activeTab === "trend" && (
          <div className="w-full bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-purple-100 animate-fadeIn">
            <h2 className="text-2xl font-bold text-purple-800 mb-2">
              📈 AI Trend Explorer
            </h2>
            <p className="text-gray-500 mb-6 font-semibold text-sm">
              Ketik kategori, dan temukan produk viral minggu ini!
            </p>
            <input
              type="text"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              placeholder="Contoh: Fashion Pria"
              className="w-full border-2 border-purple-100 p-4 rounded-xl mb-4 text-gray-800 outline-none focus:border-purple-400"
            />
            <button
              onClick={generateTrend}
              disabled={loadingTrend}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl shadow-md disabled:bg-purple-300 transition-all"
            >
              {loadingTrend
                ? "🕵️‍♂️ Menganalisa Data..."
                : "🔍 Riset Top 5 Produk!"}
            </button>
            {hasilTrend && (
              <div className="mt-8 p-6 bg-purple-50 border border-purple-100 rounded-xl relative shadow-sm">
                <div className="flex justify-between items-center mb-4 border-b border-purple-200 pb-3">
                  <h3 className="font-bold text-purple-800">📊 Hasil Riset</h3>
                  <button
                    onClick={() => copyTeks(hasilTrend)}
                    className="bg-white border text-gray-700 py-1 px-3 rounded-lg text-sm shadow-sm"
                  >
                    📋 Salin Teks
                  </button>
                </div>
                <div className="text-gray-800 text-sm">
                  <ReactMarkdown components={MarkdownKomponen}>
                    {hasilTrend}
                  </ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "content" && (
          <div className="w-full bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-blue-100 animate-fadeIn">
            <h2 className="text-2xl font-bold text-blue-800 mb-2">
              ✍️ AI Content Assistant
            </h2>
            <p className="text-gray-500 mb-6 font-semibold text-sm">
              Ubah nama produk menjadi Hook, Script, dan Voiceover.
            </p>
            <input
              type="text"
              value={produk}
              onChange={(e) => setProduk(e.target.value)}
              placeholder="Contoh: Skincare Somethinc"
              className="w-full border-2 border-blue-100 p-4 rounded-xl mb-4 text-gray-800 outline-none focus:border-blue-400"
            />
            <button
              onClick={generateAI}
              disabled={loadingAI}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-md disabled:bg-blue-300 transition-all"
            >
              {loadingAI ? "🧠 Sedang Berpikir..." : "✨ Buat Hook & Script!"}
            </button>

            <div className="mt-8 flex flex-col gap-6">
              {riwayat.map((item) => (
                <div
                  key={item.id}
                  className="p-6 bg-blue-50 border border-blue-100 rounded-xl relative shadow-sm"
                >
                  <div className="flex justify-between items-center mb-4 border-b border-blue-200 pb-3">
                    <h3 className="font-bold text-blue-800">
                      🎯 {item.namaProduk}
                    </h3>
                    <button
                      onClick={() => copyTeks(item.teks)}
                      className="bg-white border text-gray-700 py-1 px-3 rounded-lg text-sm shadow-sm"
                    >
                      📋 Salin Teks
                    </button>
                  </div>
                  <div className="text-gray-800 text-sm mb-6">
                    <ReactMarkdown components={MarkdownKomponen}>
                      {item.teks}
                    </ReactMarkdown>
                  </div>

                  {/* Sistem Voiceover Internal Anda */}
                  <div className="mt-4 p-5 bg-white rounded-xl border border-blue-100">
                    <h4 className="font-bold text-blue-800 mb-3">
                      🎙️ Voiceover
                    </h4>
                    <textarea
                      value={item.teksVoiceover}
                      onChange={(e) =>
                        ubahTeksVoiceover(item.id, e.target.value)
                      }
                      placeholder="Paste teks di sini..."
                      className="w-full border p-3 text-sm text-gray-800 mb-4 rounded-lg outline-none focus:border-blue-400"
                      rows="3"
                    />
                    <div className="flex gap-2 mb-3">
                      <select
                        value={pilihanSuara}
                        onChange={(e) => setPilihanSuara(e.target.value)}
                        className="flex-1 border p-2 text-sm rounded-lg bg-white outline-none"
                      >
                        <option value="pNInz6obpgDQGcFmaJgB">
                          Pria - Dewasa (Adam)
                        </option>
                        <option value="N2lVS1w4EtoT3dr4eOWO">
                          Pria - Santai (Callum)
                        </option>
                        <option value="21m00Tcm4TlvDq8ikWAM">
                          Wanita - Ceria (Rachel)
                        </option>
                      </select>
                      <button
                        onClick={() =>
                          generateSuara(item.id, item.teksVoiceover)
                        }
                        disabled={loadingAudio === item.id}
                        className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg text-sm"
                      >
                        {loadingAudio === item.id ? "Memproses..." : "▶️ Buat"}
                      </button>
                    </div>
                    {item.audioUrl && (
                      <audio
                        controls
                        src={item.audioUrl}
                        className="w-full mt-2"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "upload" && (
          <div className="w-full bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-pink-100 animate-fadeIn">
            <h2 className="text-2xl font-bold text-pink-600 mb-2">
              🖼️ Pengunggah Foto Produk
            </h2>
            <p className="text-gray-500 mb-6 font-semibold text-sm">
              Upload foto dari HP/PC, dapatkan linknya, dan paste ke kolom
              Gambar di Google Sheets.
            </p>
            <div className="flex flex-col gap-4">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFileGambar(e.target.files[0])}
                className="w-full border border-gray-300 p-3 rounded-lg text-sm text-gray-800"
              />
              <button
                onClick={uploadGambar}
                disabled={loadingUpload || !fileGambar}
                className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-md disabled:bg-gray-300"
              >
                {loadingUpload
                  ? "⏳ Sedang Mengunggah..."
                  : "📤 Upload & Dapatkan Link"}
              </button>
            </div>
            {urlGambar && (
              <div className="mt-6 p-4 bg-pink-50 border border-pink-200 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="w-full overflow-hidden">
                  <p className="text-xs font-bold text-pink-800 mb-1">
                    Link Gambar Siap Pakai:
                  </p>
                  <p className="text-sm font-mono text-gray-800 break-all">
                    {urlGambar}
                  </p>
                </div>
                <button
                  onClick={() => copyTeks(urlGambar)}
                  className="w-full sm:w-auto bg-pink-600 text-white font-bold py-2 px-6 rounded-lg whitespace-nowrap"
                >
                  📋 Salin
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "link" && (
          <div className="w-full bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-emerald-100 animate-fadeIn">
            <h2 className="text-2xl font-bold text-emerald-700 mb-2">
              🔗 A/B Testing Link Builder
            </h2>
            <div className="flex flex-col gap-4 mb-6">
              <input
                type="text"
                value={domainUtama}
                onChange={(e) => setDomainUtama(e.target.value)}
                className="w-full border p-3 rounded-lg text-sm outline-none focus:border-emerald-500"
              />
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full border p-3 rounded-lg text-sm bg-white outline-none focus:border-emerald-500"
              >
                <option value="tiktok">🎵 TikTok Bio</option>
                <option value="shopee">🧡 Shopee Video / Bio</option>
                <option value="instagram">📸 Instagram Bio</option>
              </select>
            </div>
            <div className="p-4 bg-emerald-50 border rounded-xl flex justify-between items-center gap-4">
              <p className="text-sm font-mono text-gray-800 break-all">
                {linkPelacak}
              </p>
              <button
                onClick={() => copyTeks(linkPelacak)}
                className="bg-emerald-600 text-white font-bold py-2 px-6 rounded-lg whitespace-nowrap"
              >
                📋 Salin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
