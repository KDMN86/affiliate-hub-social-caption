import { callGemini } from "@/lib/gemini";

export async function POST(request) {
  try {
    const { description, style = "viral" } = await request.json();

    if (!description?.trim()) {
      return Response.json(
        {
          error: "Deskripsi produk tidak boleh kosong.",
        },
        {
          status: 400,
        },
      );
    }

    const styleMap = {
      viral: "Viral TikTok",
      storytelling: "Storytelling",
      softselling: "Soft Selling",
      hardselling: "Hard Selling",
      review: "Review Jujur",
      fomo: "FOMO",
      live: "Live Streaming",
      shopeevideo: "Shopee Video",
    };

    const selectedStyle = styleMap[style] ?? "Viral TikTok";

    const prompt = `
ANDA ADALAH AFFILIATOR SHOPEE DAN TIKTOK PALING SUKSES DI INDONESIA.

TARGET:

Membuat script yang terasa alami seperti dibuat content creator profesional.

GAYA KONTEN:

${selectedStyle}

ATURAN:

- Gunakan Bahasa Indonesia.
- Jangan gunakan Markdown.
- Jangan gunakan tanda **.
- Jangan gunakan ###.
- Jangan gunakan tabel.
- Jangan gunakan format kode.
- Gunakan bahasa santai.
- Fokus pada manfaat.
- Jangan terdengar seperti AI.
- Jangan terlalu formal.

Gunakan teknik:

- Curiosity Gap
- Pain Point
- Storytelling
- FOMO
- Social Proof
- Emotional Trigger

==================================================

HASILKAN:

🔥 10 Hook Viral

==================================================

🎯 Target Pembeli

==================================================

💡 5 Angle Konten

1. Storytelling

2. Problem Solving

3. Review Jujur

4. FOMO

5. Soft Selling

==================================================

🎬 SCRIPT 1

HOOK

ISI

CTA

==================================================

🎬 SCRIPT 2

HOOK

ISI

CTA

==================================================

🎬 SCRIPT 3

HOOK

ISI

CTA

==================================================

🛒 10 CTA Berbeda

==================================================

🏷 20 Hashtag

==================================================

🔥 Viral Score

Berikan skor 1-100.

Jelaskan:

Kelebihan

Kekurangan

==================================================

DESKRIPSI PRODUK

${description}
`;

    const text = await callGemini(prompt);

    return Response.json({
      text,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        error: error.message,
      },
      {
        status: 500,
      },
    );
  }
}
