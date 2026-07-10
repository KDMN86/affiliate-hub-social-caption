import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request) {
  const { judulProduk, deskripsi, platform, angle } = await request.json();

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

  // Platform-specific instructions
  const platformGuide = {
    instagram: "Instagram (visual, emoji banyak, hashtag, max 2200 karakter)",
    twitter:
      "Twitter/X (singkat, punchy, max 280 karakter, tanpa hashtag berlebihan)",
    facebook: "Facebook (storytelling, lebih panjang, natural, 1-3 hashtag)",
    whatsapp: "WhatsApp/Telegram (personal, seperti chat teman, tidak kaku)",
    tiktok: "TikTok (hook kuat di awal, casual, Gen Z friendly, 3-5 hashtag)",
  };

  // Angle-specific instructions
  const angleGuide = {
    edukasi:
      "Edukasi/Tips - berikan value, ajarkan sesuatu, format '3 hal yang...'",
    storytelling: "Storytelling - cerita pengalaman pribadi, 'awalnya gue...'",
    review: "Review Jujur - sebutkan kelebihan & kekurangan secara seimbang",
    problem: "Problem-Solution - identifikasi masalah, tawarkan solusi",
    humor: "Santai/Humor - gunakan bahasa gaul, jokes, relatable",
  };

  const prompt = `Kamu adalah social media specialist dan affiliate marketer profesional.

Tugasmu: Buat 5 variasi caption media sosial yang MENJUAL tapi TIDAK TERLALU JUALAN, terkesan santai, dan memberikan VALUE kepada pembaca.

**Detail Produk:**
- Judul: ${judulProduk}
- Deskripsi: ${deskripsi}

**Platform:** ${platformGuide[platform]}
**Gaya Penulisan:** ${angleGuide[angle]}

**Persyaratan:**
1. Buat 5 variasi caption yang berbeda-beda
2. Setiap caption harus memiliki:
   - Hook yang menarik di kalimat pertama (buat orang berhenti scroll)
   - Isi yang memberikan value (tips, insight, atau cerita)
   - Call-to-Action yang SOFT (bukan "BELI SEKARANG!" tapi "cek link di bio kalau penasaran")
   - Emoji yang relevan (jangan berlebihan)
   - Hashtag yang relevan (sesuaikan dengan platform)
3. Tone: Santai, seperti ngobrol dengan teman, tidak kaku
4. Hindari kata-kata yang terlalu salesy seperti "diskon besar", "harga murah", "buruan beli"
5. Fokus pada MANFAAT produk untuk kehidupan sehari-hari

**Format Output:**
Berikan dalam format JSON array seperti ini:
[
  {
    "caption": "isi caption lengkap dengan emoji dan hashtag",
    "hook": "kalimat pembuka yang catchy",
    "characterCount": 150
  },
  ... (total 5 variasi)
]

Pastikan output adalah JSON yang valid dan bisa di-parse.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Clean up response to ensure it's valid JSON
    let cleanText = text.trim();
    // Remove markdown code blocks if present
    cleanText = cleanText
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    return Response.json({ result: cleanText });
  } catch (error) {
    console.error("🚨 ERROR GENERATING SOCIAL CAPTION:", error);
    return Response.json(
      { error: "Gagal generate caption. Cek terminal untuk detail error." },
      { status: 500 },
    );
  }
}
