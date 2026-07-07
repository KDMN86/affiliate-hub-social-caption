import ProductCatalog from "./ProductCatalog";

export default async function Home() {
  const csvUrl =
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vSZpfT6-aia0NggsSh4vney4CpzSXyQ8ME9GEhuz-PRGOvNfTJYzCPNlGqh4_E6UnhE4SE4qS3gQiBD/pub?output=csv";

  const response = await fetch(csvUrl, {
    cache: "no-store",
  });

  const csvText = await response.text();

  // Parser CSV aman
  const parseCSVLine = (line) => {
    const result = [];
    let current = "";
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        insideQuotes = !insideQuotes;
      } else if (char === "," && !insideQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }

    result.push(current.trim());

    return result;
  };

  const rows = csvText.trim().split("\n").slice(1);

  const products = rows
    .map((row) => {
      const columns = parseCSVLine(row);

      const rawGambar = columns[4]
        ? columns[4].replace(/["'\r\n]/g, "").trim()
        : "";

      return {
        nama: columns[0]?.trim() || "",
        link: columns[1]?.trim() || "#",
        kategori: columns[2]?.trim() || "",
        warna: columns[3]?.trim().toLowerCase() || "white",
        gambar: rawGambar,
      };
    })
    .filter((p) => p.nama !== "");

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-200 flex flex-col items-center p-4 sm:p-8 font-sans text-gray-900 relative">
      <a
        href="/assistant"
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 opacity-40 hover:opacity-100 text-xl z-50"
      >
        ⚙️
      </a>

      <div className="mt-8 flex flex-col items-center w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-gray-100 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-blue-50 to-purple-50"></div>

        <div className="relative mt-4">
          <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-extrabold shadow-lg border-4 border-white">
            AH
          </div>
        </div>

        <h1 className="text-2xl font-black mt-6 tracking-tight text-gray-800 text-center">
          Affiliate Hub
        </h1>

        <p className="text-gray-500 mt-2 text-center text-sm font-medium leading-relaxed">
          Rekomendasi barang viral terbaik untukmu ✨
        </p>
      </div>

      <ProductCatalog products={products} />

      <footer className="mt-20 mb-8 flex flex-col items-center w-full max-w-md border-t border-gray-300 pt-8 text-gray-400 text-xs text-center">
        <p>© {new Date().getFullYear()} Affiliate Hub • Terpercaya & Aman</p>
      </footer>
    </main>
  );
}
