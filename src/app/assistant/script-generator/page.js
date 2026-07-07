"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

// 👇 URL Web App dari Google Apps Script Anda (Penyimpanan Cloud)
const CLOUD_API_URL =
  "https://script.google.com/macros/s/AKfycbwd_hfgkIw4AWnqXAL-Ryepeywyu4LcJwsuwrtKhEL2sv126I_BzbVD6hGhON1I7wy6/exec";

export default function ScriptGenerator() {
  const [description, setDescription] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  // State untuk navigasi Tab
  const [activeTab, setActiveTab] = useState("generator"); // "generator" | "cloud" | "local"

  // State untuk Cloud
  const [savedScripts, setSavedScripts] = useState([]);
  const [loadingCloud, setLoadingCloud] = useState(false);

  // State untuk Lokal
  const [localScripts, setLocalScripts] = useState([]);

  // Form Input
  const [scriptTitle, setScriptTitle] = useState("");
  const [shopeeLink, setShopeeLink] = useState("");
  const [searchSaved, setSearchSaved] = useState("");

  useEffect(() => {
    localStorage.setItem("draftTitle", scriptTitle);
  }, [scriptTitle]);

  useEffect(() => {
    localStorage.setItem("draftLink", shopeeLink);
  }, [shopeeLink]);

  // Mengambil data Lokal saat aplikasi dimuat
  useEffect(() => {
    const dataLokal = localStorage.getItem("localAffiliateScripts");

    if (dataLokal) {
      setLocalScripts(JSON.parse(dataLokal));
    }

    const savedTitle = localStorage.getItem("draftTitle");
    const savedLink = localStorage.getItem("draftLink");

    if (savedTitle) {
      setScriptTitle(savedTitle);
    }

    if (savedLink) {
      setShopeeLink(savedLink);
    }
  }, []);
  // Mengambil data Cloud saat tab Cloud dibuka
  useEffect(() => {
    if (activeTab === "cloud") {
      fetchCloudScripts();
    }
  }, [activeTab]);

  const fetchCloudScripts = async () => {
    setLoadingCloud(true);
    try {
      const response = await fetch(CLOUD_API_URL);
      const data = await response.json();
      setSavedScripts(data);
    } catch (error) {
      console.error("Gagal mengambil catatan cloud:", error);
    } finally {
      setLoadingCloud(false);
    }
  };

  // =======================================
  // FUNGSI PENYIMPANAN CLOUD
  // =======================================
  const handleSaveCloud = async (teksScript) => {
    if (!scriptTitle.trim()) {
      return alert("Isi judul script dulu ya 😊");
    }

    const catatanBaru = {
      method: "POST",
      id: Date.now().toString(),
      title: scriptTitle,
      link: shopeeLink,
      tanggal: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      text: teksScript,
    };

    alert("⏳ Sedang menyimpan ke Google Sheets...");

    try {
      await fetch(CLOUD_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(catatanBaru),
      });

      // JANGAN HAPUS JUDUL & LINK
      alert("✅ Berhasil disimpan ke Cloud! Bisa dibuka di HP & PC.");
    } catch (error) {
      alert("❌ Gagal menyimpan ke awan: " + error.message);
    }
  };

  const handleDeleteCloud = async (idHapus) => {
    if (
      confirm("Yakin ingin menghapus script ini dari Cloud secara permanen?")
    ) {
      setSavedScripts((prev) => prev.filter((item) => item.id !== idHapus));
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
  // FUNGSI PENYIMPANAN LOKAL
  // =======================================
  const handleSaveLocal = (teksScript) => {
    if (!scriptTitle.trim()) {
      return alert("Isi judul script dulu ya 😊");
    }

    const catatanBaru = {
      id: Date.now().toString(),
      title: scriptTitle,
      link: shopeeLink,
      tanggal: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      text: teksScript,
    };

    const dataTerbaru = [catatanBaru, ...localScripts];

    setLocalScripts(dataTerbaru);

    localStorage.setItem("localAffiliateScripts", JSON.stringify(dataTerbaru));

    // JANGAN HAPUS JUDUL & LINK
    alert("✅ Berhasil disimpan ke Penyimpanan Lokal (Browser ini)!");
  };

  const handleDeleteLocal = (idHapus) => {
    if (
      confirm(
        "Yakin ingin menghapus script ini dari penyimpanan Lokal perangkat ini?",
      )
    ) {
      const dataTerbaru = localScripts.filter((item) => item.id !== idHapus);
      setLocalScripts(dataTerbaru);
      localStorage.setItem(
        "localAffiliateScripts",
        JSON.stringify(dataTerbaru),
      );
    }
  };

  // =======================================
  // FUNGSI GENERATOR & UTILITY
  // =======================================
  const handleGenerate = async () => {
    if (!description.trim()) {
      return alert("Silakan tempel deskripsi produk Shopee dulu ya");
    }
    setLoading(true);
    try {
      const response = await fetch("/api/copywriting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setResults((prev) => [data.text, ...prev]);
    } catch (error) {
      alert("Gagal generate: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  const handleClearAll = () => {
    if (confirm("Yakin hapus hasil di layar?")) setResults([]);
  };

  const toggleExpandCloud = (id) => {
    setSavedScripts(
      savedScripts.map((item) =>
        item.id === id ? { ...item, expanded: !item.expanded } : item,
      ),
    );
  };

  const toggleExpandLocal = (id) => {
    setLocalScripts(
      localScripts.map((item) =>
        item.id === id ? { ...item, expanded: !item.expanded } : item,
      ),
    );
  };

  // Filter Pencarian
  const filteredCloud = savedScripts.filter((item) =>
    item.title?.toLowerCase().includes(searchSaved.toLowerCase()),
  );
  const filteredLocal = localScripts.filter((item) =>
    item.title?.toLowerCase().includes(searchSaved.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-8 flex flex-col items-center font-sans">
      <div className="w-full max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 mb-6 text-sm font-bold transition shadow-sm bg-white border text-slate-600 border-slate-200 rounded-xl hover:bg-slate-50 hover:text-emerald-600"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="w-full bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
          {/* HEADER & TABS */}
          <div className="p-6 md:p-8 border-b bg-white">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
              <div>
                <h1 className="text-2xl font-bold text-orange-500">
                  📝 Shopee Script Generator
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Ubah deskripsi jadi script video affiliate.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row bg-slate-100 p-1 rounded-xl gap-1">
              <button
                onClick={() => setActiveTab("generator")}
                className={`flex-1 py-2 font-bold text-sm rounded-lg transition ${
                  activeTab === "generator"
                    ? "bg-white shadow text-orange-600"
                    : "text-slate-500 hover:bg-slate-200"
                }`}
              >
                ✨ Buat Script
              </button>
              <button
                onClick={() => setActiveTab("cloud")}
                className={`flex-1 py-2 font-bold text-sm rounded-lg transition ${
                  activeTab === "cloud"
                    ? "bg-white shadow text-emerald-600"
                    : "text-slate-500 hover:bg-slate-200"
                }`}
              >
                ☁️ Tersimpan Cloud
              </button>
              <button
                onClick={() => setActiveTab("local")}
                className={`flex-1 py-2 font-bold text-sm rounded-lg transition ${
                  activeTab === "local"
                    ? "bg-white shadow text-blue-600"
                    : "text-slate-500 hover:bg-slate-200"
                }`}
              >
                💾 Tersimpan Lokal
              </button>
            </div>
          </div>

          {/* =======================================
              TAB 1: GENERATOR 
          ======================================= */}
          {activeTab === "generator" && (
            <div className="p-6 space-y-6 bg-slate-50/50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-sm font-bold text-slate-600">
                    Judul Script (Wajib)
                  </label>
                  <input
                    type="text"
                    value={scriptTitle}
                    onChange={(e) => setScriptTitle(e.target.value)}
                    placeholder="Contoh: Sepatu Sneakers Pria"
                    className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-orange-400 text-sm"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-bold text-slate-600">
                    Link Produk (Opsional)
                  </label>
                  <input
                    type="text"
                    value={shopeeLink}
                    onChange={(e) => setShopeeLink(e.target.value)}
                    placeholder="https://shopee.co.id/..."
                    className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:border-orange-400 text-sm"
                  />
                </div>
              </div>

              <textarea
                className="w-full h-44 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-400 outline-none resize-none text-sm shadow-inner bg-white"
                placeholder="Tempel deskripsi produk di sini..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white rounded-xl py-3.5 font-bold shadow-sm transition"
                >
                  {loading ? "⏳ Merangkai Kata..." : "✨ Generate AI Script"}
                </button>
                {results.length > 0 && (
                  <button
                    onClick={handleClearAll}
                    className="px-5 border border-slate-200 rounded-xl font-bold text-slate-500 hover:text-rose-500 bg-white shadow-sm"
                  >
                    🗑️ Bersihkan
                  </button>
                )}
              </div>

              <button
                onClick={() => {
                  if (
                    confirm(
                      "Mulai produk baru? Judul, link, deskripsi dan hasil generate akan dikosongkan.",
                    )
                  ) {
                    setScriptTitle("");
                    setShopeeLink("");
                    setDescription("");
                    setResults([]);

                    localStorage.removeItem("draftTitle");
                    localStorage.removeItem("draftLink");
                  }
                }}
                className="px-5 bg-slate-700 hover:bg-slate-800 text-white rounded-xl font-bold shadow-sm"
              >
                🧹 Produk Baru
              </button>

              {results.length > 0 && (
                <div className="space-y-6 mt-6 border-t pt-6">
                  {results.map((script, index) => (
                    <div
                      key={index}
                      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
                    >
                      <div className="flex flex-wrap gap-2 mb-4 pb-3 border-b border-slate-100 justify-end">
                        <button
                          onClick={() => handleSaveLocal(script)}
                          className="text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg font-bold shadow-sm transition"
                        >
                          💾 Simpan Lokal
                        </button>
                        <button
                          onClick={() => handleSaveCloud(script)}
                          className="text-xs bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold shadow-sm transition"
                        >
                          ☁️ Simpan Cloud
                        </button>
                        <button
                          onClick={() => handleCopy(script, `gen-${index}`)}
                          className={`text-xs border px-3 py-1.5 rounded-lg font-bold shadow-sm transition ${
                            copiedIndex === `gen-${index}`
                              ? "bg-slate-800 text-white border-slate-800"
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {copiedIndex === `gen-${index}`
                            ? "✅ Disalin!"
                            : "📋 Copy"}
                        </button>
                      </div>
                      <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 font-medium">
                        {script}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =======================================
              TAB 2: CLOUD SYNC
          ======================================= */}
          {activeTab === "cloud" && (
            <div className="p-6 md:p-8 bg-emerald-50/30">
              <input
                type="text"
                value={searchSaved}
                onChange={(e) => setSearchSaved(e.target.value)}
                placeholder="🔍 Cari di Cloud..."
                className="w-full mb-6 p-3 border border-emerald-200 rounded-xl outline-none focus:border-emerald-500 text-sm shadow-sm bg-white"
              />

              {loadingCloud ? (
                <div className="text-center py-12 text-emerald-600 font-bold animate-pulse">
                  ☁️ Mengunduh dari Google Sheets...
                </div>
              ) : filteredCloud.length === 0 ? (
                <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl shadow-sm">
                  <div className="text-4xl mb-3">📭</div>
                  <h4 className="font-bold text-slate-700">
                    Belum Ada Catatan Cloud
                  </h4>
                </div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {filteredCloud.map((item, index) => (
                    <div
                      key={item.id}
                      className="bg-white border border-emerald-200 rounded-2xl p-5 shadow-sm"
                    >
                      <div className="flex justify-between items-center gap-3">
                        <button
                          onClick={() => toggleExpandCloud(item.id)}
                          className="text-left flex-1 group"
                        >
                          <div className="font-bold text-slate-800 group-hover:text-emerald-600 transition">
                            ☁️ {item.title}
                          </div>
                          <div className="text-xs text-slate-400 mt-1">
                            {item.tanggal}
                          </div>
                        </button>
                        <button
                          onClick={() => handleDeleteCloud(item.id)}
                          className="text-xs bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-lg font-bold transition shadow-sm"
                        >
                          🗑️ Hapus
                        </button>
                      </div>

                      {item.expanded && (
                        <div className="mt-4 border-t border-slate-100 pt-4 space-y-4">
                          {item.link && (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-emerald-600 hover:text-emerald-700 font-bold text-sm underline block bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 w-fit"
                            >
                              🔗 Buka Link Produk
                            </a>
                          )}
                          <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 font-medium p-4 bg-slate-50 rounded-xl border border-slate-100">
                            {item.text}
                          </div>
                          <button
                            onClick={() =>
                              handleCopy(item.text, `cloud-${index}`)
                            }
                            className="w-full text-sm border py-2.5 rounded-xl font-bold shadow-sm transition bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                          >
                            {copiedIndex === `cloud-${index}`
                              ? "✅ Disalin!"
                              : "📋 Copy Naskah"}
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
            <div className="p-6 md:p-8 bg-blue-50/30">
              <input
                type="text"
                value={searchSaved}
                onChange={(e) => setSearchSaved(e.target.value)}
                placeholder="🔍 Cari di Lokal..."
                className="w-full mb-6 p-3 border border-blue-200 rounded-xl outline-none focus:border-blue-500 text-sm shadow-sm bg-white"
              />

              {filteredLocal.length === 0 ? (
                <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl shadow-sm">
                  <div className="text-4xl mb-3">💾</div>
                  <h4 className="font-bold text-slate-700">
                    Belum Ada Catatan Lokal
                  </h4>
                  <p className="text-sm text-slate-500 mt-1">
                    Catatan lokal hanya tersimpan di perangkat ini.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {filteredLocal.map((item, index) => (
                    <div
                      key={item.id}
                      className="bg-white border border-blue-200 rounded-2xl p-5 shadow-sm"
                    >
                      <div className="flex justify-between items-center gap-3">
                        <button
                          onClick={() => toggleExpandLocal(item.id)}
                          className="text-left flex-1 group"
                        >
                          <div className="font-bold text-slate-800 group-hover:text-blue-600 transition">
                            💾 {item.title}
                          </div>
                          <div className="text-xs text-slate-400 mt-1">
                            {item.tanggal}
                          </div>
                        </button>
                        <button
                          onClick={() => handleDeleteLocal(item.id)}
                          className="text-xs bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-lg font-bold transition shadow-sm"
                        >
                          🗑️ Hapus
                        </button>
                      </div>

                      {item.expanded && (
                        <div className="mt-4 border-t border-slate-100 pt-4 space-y-4">
                          {item.link && (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 hover:text-blue-700 font-bold text-sm underline block bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 w-fit"
                            >
                              🔗 Buka Link Produk
                            </a>
                          )}
                          <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 font-medium p-4 bg-slate-50 rounded-xl border border-slate-100">
                            {item.text}
                          </div>
                          <button
                            onClick={() =>
                              handleCopy(item.text, `local-${index}`)
                            }
                            className="w-full text-sm border py-2.5 rounded-xl font-bold shadow-sm transition bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                          >
                            {copiedIndex === `local-${index}`
                              ? "✅ Disalin!"
                              : "📋 Copy Naskah"}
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
    </div>
  );
}
