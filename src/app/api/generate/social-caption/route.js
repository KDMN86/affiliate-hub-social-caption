import { callGemini } from "@/lib/gemini";

export async function POST(request) {
  try {
    const { judulProduk, deskripsi, platform, angle } = await request.json();

    if (!judulProduk?.trim()) {
      return Response.json(
        {
          error: "Judul produk wajib diisi.",
        },
        {
          status: 400,
        },
      );
    }

    if (!deskripsi?.trim()) {
      return Response.json(
        {
          error: "Deskripsi produk wajib diisi.",
        },
        {
          status: 400,
        },
      );
    }

    const prompt = `
Kamu adalah Top Affiliate Shopee Indonesia.

Targetmu adalah membuat caption yang terasa ditulis manusia,
bukan AI.

====================================

PRODUK

${judulProduk}

====================================

DESKRIPSI

${deskripsi}

====================================

PLATFORM

${platform}

====================================

ANGLE

${angle}

====================================

Buat 5 caption yang berbeda.

Setiap caption HARUS memiliki:

- hook
- caption
- characterCount

Hook harus berbeda.

Caption harus berbeda.

Gunakan bahasa Indonesia natural.

Gunakan teknik:

- Storytelling
- Curiosity Gap
- Pain Point
- Soft Selling
- Emotional Trigger
- Social Proof
- FOMO

CTA jangan selalu:

"Beli sekarang"

Variasikan CTA.

====================================

ATURAN OUTPUT

Output HARUS berupa JSON Array.

Jangan menggunakan Markdown.

Jangan menggunakan tanda \`\`\`.

Jangan menjelaskan apapun.

Karakter pertama HARUS [

Karakter terakhir HARUS ]

Format:

[
{
"hook":"...",
"caption":"...",
"characterCount":123
}
]

`;

    console.log("🚀 Generate Social Caption...");
    console.log("📦 Produk :", judulProduk);
    console.log("📱 Platform :", platform);
    console.log("🎭 Angle :", angle);

    const text = await callGemini(prompt);

    let cleanText = text.trim();

    cleanText = cleanText
      .replace(/^```json/i, "")
      .replace(/^```/i, "")
      .replace(/```$/i, "")
      .trim();

    let parsed;

    try {
      parsed = JSON.parse(cleanText);
    } catch (err) {
      console.error("❌ JSON Parse Error");
      console.error(cleanText);

      return Response.json(
        {
          error:
            "AI mengembalikan format yang tidak valid. Silakan Generate lagi.",
        },
        {
          status: 500,
        },
      );
    }

    return Response.json({
      success: true,
      result: JSON.stringify(parsed),
    });
  } catch (error) {
    console.error("🚨 Social Caption Error");
    console.error(error);

    return Response.json(
      {
        error: error.message || "Terjadi kesalahan saat Generate Caption.",
      },
      {
        status: 500,
      },
    );
  }
}
