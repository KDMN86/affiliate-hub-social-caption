import { callGemini } from "@/lib/gemini";

export async function POST(request) {
  try {
    const { produk } = await request.json();

    if (!produk?.trim()) {
      return Response.json(
        {
          error: "Nama produk tidak boleh kosong.",
        },
        {
          status: 400,
        },
      );
    }

    const prompt = `
ANDA ADALAH TOP CONTENT CREATOR DAN AFFILIATOR SHOPEE INDONESIA.

TUGAS:

Buat ide konten yang sangat menarik sehingga orang berhenti scrolling dan ingin klik keranjang kuning.

Gunakan gaya bahasa natural.

Jangan gunakan Markdown.

==================================================

PRODUK

${produk}

==================================================

HASILKAN:

1. 5 Hook Viral

Setiap hook harus berbeda.

==================================================

2. Ide Video

Buat 5 ide video berbeda.

==================================================

3. Script Video 30 Detik

HOOK

ISI

CTA

==================================================

4. Caption TikTok

==================================================

5. Caption Shopee Video

==================================================

6. CTA Alternatif

Buat 10 CTA.

==================================================

7. Hashtag

Minimal 15 hashtag.

==================================================

8. Tips Produksi Video

Berikan tips angle kamera.

Berikan tips pencahayaan.

Berikan tips opening.

Berikan tips closing.

==================================================
`;

    const result = await callGemini(prompt);

    return Response.json({
      result,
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
