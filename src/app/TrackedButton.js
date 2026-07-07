"use client";

export default function TrackedButton({ item }) {
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group w-full flex items-center bg-white p-3 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:scale-[1.02] transition-all duration-300 gap-4"
    >
      {/* AREA GAMBAR PRODUK */}
      <div className="w-20 h-20 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100 border border-gray-50">
        <img
          src={item.gambar}
          alt={item.nama}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            e.target.src =
              "https://dummyimage.com/150x150/f3f4f6/9ca3af.png&text=No+Image";
          }}
        />
      </div>

      {/* AREA TEKS */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-gray-100 text-gray-500">
            {item.kategori}
          </span>
        </div>
        <h3 className="font-bold text-gray-800 text-sm md:text-base leading-snug truncate">
          {item.nama}
        </h3>
        <p className="text-blue-600 text-xs font-semibold mt-1 flex items-center gap-1">
          Cek Produk Sekarang <span>➜</span>
        </p>
      </div>

      {/* ICON DEKORASI */}
      <div className="pr-2">
        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </div>
    </a>
  );
}
