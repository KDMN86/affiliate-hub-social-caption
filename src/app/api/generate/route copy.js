import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request) {
  // Mengambil nama produk dari halaman web
  const { produk } = await request.json();

  // Membuka brankas kunci rahasia
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

  // Perintah khusus untuk AI
  const prompt = `Kamu adalah pakar marketing affiliate Shopee dan TikTok. 
  Buatkan ide konten untuk produk berikut: "${produk}".
  Tolong berikan format ini:
  1. 3 pilihan Hook (kalimat pancingan 3 detik pertama) yang sangat viral dan catchy untuk TikTok.
  2. 1 Script video pendek (durasi 15-30 detik) yang santai dan natural.
  3. 1 Caption menarik untuk Shopee Video / TikTok lengkap dengan Call to Action (CTA) dan 5 hashtag relevan.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return Response.json({ result: text });
  } catch (error) {
    // Baris ini akan mencetak error asli ke terminal VS Code Anda
    console.error("🚨 DETAIL ERROR DARI GOOGLE:", error);

    return Response.json(
      { error: "Coba cek terminal VS Code kamu untuk melihat error aslinya!" },
      { status: 500 },
    );
  }
}
