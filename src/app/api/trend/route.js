import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request) {
  const { kategori } = await request.json();

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  // PERBAIKAN 1: Kita gunakan model "Lite" yang super cepat agar tidak Timeout
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

  // PERBAIKAN 2: Perintah diperbarui agar AI menjawab dengan lebih ringkas
  const prompt = `Kamu adalah pakar riset pasar e-commerce di Shopee dan TikTok.
  Berikan "Top 5 Ide Produk Paling Potensial" minggu ini untuk kategori: "${kategori}".
  
  PENTING: Jawab dengan sangat SINGKAT, PADAT, dan LANGSUNG PADA INTINYA. Maksimal 2-3 kalimat per poin.
  Format wajib untuk setiap produk:
  1. **Nama Produk Spesifik**: (contoh: "Jas Hujan Sepatu Silikon")
  2. **Target Audiens**: (Siapa yang paling butuh)
  3. **Alasan Laku**: (Masalah apa yang diselesaikan)
  4. **Angle Promosi**: (Saran konten video 1 kalimat)`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return Response.json({ result: text });
  } catch (error) {
    console.error("🚨 DETAIL ERROR TREND:", error);
    return Response.json(
      {
        error:
          "Gagal memanggil AI. Waktu habis (Timeout) karena AI berpikir terlalu lama.",
      },
      { status: 500 },
    );
  }
}
