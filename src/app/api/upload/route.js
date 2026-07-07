import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");

    if (!image) {
      return NextResponse.json(
        { error: "Gambar tidak ditemukan" },
        { status: 400 },
      );
    }

    // Mengambil Kunci ImgBB dari brankas .env
    const apiKey = process.env.IMGBB_API_KEY;

    // Membungkus gambar untuk dikirim ke ImgBB
    const imgbbData = new FormData();
    imgbbData.append("image", image);

    // Proses pengiriman ke server ImgBB
    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: imgbbData,
      },
    );

    const result = await response.json();

    if (result.success) {
      // Mengembalikan Link URL gambar ke tampilan web Anda
      return NextResponse.json({ url: result.data.url });
    } else {
      return NextResponse.json(
        { error: result.error.message },
        { status: 500 },
      );
    }
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal mengunggah gambar" },
      { status: 500 },
    );
  }
}
