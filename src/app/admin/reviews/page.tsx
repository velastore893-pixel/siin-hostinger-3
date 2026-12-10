"use client";

import { useEffect, useState } from "react";

type Product = { id: number; name: string; nameAr: string | null };
type Review = { id: number; productId: number; imageUrl: string };

export default function ReviewsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [productId, setProductId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/reviews", { cache: "no-store" });
    const data = await res.json();
    if (!data.success) return setMessage(data.error);
    setProducts(data.products);
    setReviews(data.reviews);
  };

  useEffect(() => {
    load().catch(() => setMessage("تعذر تحميل التقييمات"));
  }, []);

  const upload = async (files: File[]) => {
    setBusy(true);
    setMessage("جاري الرفع...");
    try {
      for (const file of files) {
        const form = new FormData();
        form.append("file", file);
        const up = await (await fetch("/api/upload", { method: "POST", body: form })).json();
        if (!up.success) throw new Error("تعذر رفع الصورة");
        const saved = await (
          await fetch("/api/admin/reviews", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId: Number(productId), imageUrl: up.url }),
          })
        ).json();
        if (!saved.success) throw new Error(saved.error);
      }
      setMessage("تزادو الصور");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "وقع خطأ");
    }
    await load().catch(() => {});
    setBusy(false);
  };

  const remove = async (id: number) => {
    if (!window.confirm("واش بغيتي تمسح هاد الصورة؟")) return;
    const data = await (await fetch(`/api/admin/reviews?id=${id}`, { method: "DELETE" })).json();
    setMessage(data.success ? "تمسحات الصورة" : data.error);
    await load();
  };

  const shown = reviews.filter((r) => r.productId === Number(productId));

  return (
    <div dir="rtl" className="p-4 md:p-6 space-y-5 text-gray-900">
      <h1 className="text-2xl font-bold">صور تقييمات الزبناء</h1>

      <label className="block max-w-md">
        <span className="block mb-1 text-sm font-medium">المنتج</span>
        <select
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-white p-3"
        >
          <option value="">اختار المنتج</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.nameAr || p.name}</option>
          ))}
        </select>
      </label>

      <label className="block max-w-md rounded-lg border-2 border-dashed border-gray-300 bg-white p-6 text-center">
        <span className="block mb-3 text-sm">
          {productId ? "حط صور التقييمات (تقدر تختار بزاف)" : "اختار المنتج هو الأول"}
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={!productId || busy}
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = "";
            if (files.length) upload(files);
          }}
        />
      </label>

      <p role="status" className="text-sm">{message}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {shown.map((r) => (
          <div key={r.id} className="rounded-lg border border-gray-200 bg-white p-2">
            <img src={r.imageUrl} alt="تقييم زبون" className="aspect-square w-full object-contain" />
            <button onClick={() => remove(r.id)} className="mt-2 w-full text-sm text-red-600">
              مسح الصورة
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
