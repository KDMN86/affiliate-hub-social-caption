export async function POST(request) {
  try {
    const { description } = await request.json();

    const apiKey = process.env.GEMINI_API_KEY; // Membaca kunci rahasia Anda di Vercel/PC
    if (!apiKey) {
      return Response.json(
        { error: "Kunci API (GEMINI_API_KEY) belum terpasang!" },
        { status: 500 },
      );
    }

    // Perintah khusus ke AI agar menghasilkan teks bersih tanpa kode Markdown
    const prompt = `ANDA ADALAH TOP AFFILIATOR SHOPEE INDONESIA DENGAN PENGALAMAN MENJUAL RATUSAN JUTA HINGGA MILIARAN RUPIAH.

TUGAS UTAMA:

Ubah deskripsi produk berikut menjadi paket konten affiliate yang sangat menarik, emosional, persuasif, natural, tidak terasa seperti AI, dan mampu meningkatkan peluang klik serta checkout.

ATURAN WAJIB:

* Gunakan Bahasa Indonesia santai seperti kreator TikTok Indonesia.
* Jangan gunakan Markdown.
* Jangan gunakan simbol ** atau ###.
* Jangan gunakan tabel.
* Jangan gunakan format kode.
* Tulis dalam teks biasa yang rapi.
* Fokus pada manfaat produk, bukan hanya fitur.
* Gunakan psikologi penjualan:
  • Curiosity Gap
  • Pain Point
  • FOMO
  • Social Proof
  • Storytelling
  • Emotional Trigger

PENTING:

Jangan membuat kalimat generik seperti:

"Produk ini sangat bagus."
"Produk ini berkualitas."
"Yuk beli sekarang."

Gunakan kalimat yang terdengar alami seperti manusia.

Setiap script HARUS berbeda gaya dan sudut pandangnya.

==================================================

🔥 10 HOOK VIRAL

Buat 10 hook yang berbeda dan sangat kuat untuk menghentikan orang scrolling.

==================================================

🎯 TARGET PEMBELI

Siapa yang paling cocok membeli produk ini.

==================================================

💡 5 ANGLE KONTEN

1. Problem Solving
2. Storytelling
3. Review Jujur
4. FOMO
5. Soft Selling

==================================================

🎬 SCRIPT 1 - STORYTELLING

HOOK:

ISI:

CTA:

==================================================

🎬 SCRIPT 2 - PROBLEM SOLVING

HOOK:

ISI:

CTA:

==================================================

🎬 SCRIPT 3 - FOMO

HOOK:

ISI:

CTA:

==================================================

🛒 10 CTA ALTERNATIF

Buat 10 CTA yang berbeda.

==================================================

🏷 20 HASHTAG

Buat 20 hashtag yang relevan.

==================================================

🔥 VIRAL SCORE

Beri skor 1 sampai 100.

Jelaskan:

KELEBIHAN:

* ...

KEKURANGAN:

* ...

==================================================

DESKRIPSI PRODUK:
${description}`;

    // Memanggil server Google Gemini secara langsung
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "Gagal memproses data ke AI");
    }

    const generatedText = data.candidates[0].content.parts[0].text;
    return Response.json({ text: generatedText });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
