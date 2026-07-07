const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn("⚠ GEMINI_API_KEY belum ditemukan.");
}

const MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function requestGemini(model, prompt) {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 30000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],

          generationConfig: {
            temperature: 1.3,
            topP: 0.95,
            topK: 40,
            maxOutputTokens: 8192,
          },

          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_NONE",
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_NONE",
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_NONE",
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_NONE",
            },
          ],
        }),
      },
    );

    clearTimeout(timeout);

    const data = await response.json();

    if (!response.ok) {
      const message = data?.error?.message || `HTTP ${response.status}`;

      const error = new Error(message);

      error.status = response.status;

      throw error;
    }

    return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  } finally {
    clearTimeout(timeout);
  }
}

export async function callGemini(prompt) {
  if (!GEMINI_API_KEY) {
    throw new Error("Kunci API Gemini belum ditemukan (.env.local).");
  }

  let lastError;

  for (const model of MODELS) {
    console.log(`🤖 Menggunakan model ${model}`);

    for (let retry = 1; retry <= 3; retry++) {
      try {
        const result = await requestGemini(model, prompt);

        console.log(`✅ Berhasil menggunakan ${model}`);

        return result;
      } catch (err) {
        lastError = err;

        console.log(`❌ ${model} gagal (percobaan ${retry}/3)`);

        console.log(err.message);

        if (err.status === 503 || err.status === 429) {
          await delay(2000 * retry);
          continue;
        }

        break;
      }
    }
  }

  console.error(lastError);

  if (lastError?.status === 503) {
    throw new Error(
      "Server AI sedang sangat ramai. Silakan coba lagi beberapa saat lagi.",
    );
  }

  if (lastError?.status === 429) {
    throw new Error(
      "Kuota penggunaan AI Anda sedang mencapai batas. Coba lagi beberapa saat.",
    );
  }

  if (lastError?.name === "AbortError") {
    throw new Error("AI terlalu lama merespons (Timeout).");
  }

  throw new Error(
    lastError?.message || "Terjadi kesalahan saat menghubungi AI.",
  );
}
