"use client";

import { useState } from "react";

const FALLBACK_IMAGE =
  "https://dummyimage.com/300x300/f3f4f6/9ca3af.png&text=No+Image";

export default function ProductCatalog({ products }) {
  const [search, setSearch] = useState("");

  const filteredProducts = products.filter((product) =>
    product.nama.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="w-full max-w-md mt-10">
      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="🔍 Cari barang racun di sini..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-2xl border border-gray-200 px-4 py-3 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Produk */}
      <div className="space-y-4">
        {filteredProducts.map((product, index) => (
          <a
            key={index}
            href={product.link}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white rounded-3xl p-4 shadow-md border border-gray-100 flex gap-4 items-center hover:shadow-lg transition"
          >
            {/* Gambar */}
            <img
              src={product.gambar || FALLBACK_IMAGE}
              alt={product.nama}
              className="w-24 h-24 rounded-2xl object-cover bg-gray-100"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />

            {/* Text */}
            <div className="flex-1">
              <div className="text-xs font-semibold text-gray-400 uppercase mb-1">
                {product.kategori}
              </div>

              <h3 className="font-bold text-gray-800 leading-tight">
                {product.nama}
              </h3>

              <p className="text-blue-600 text-sm mt-2 font-medium">
                Cek Produk Sekarang →
              </p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
