"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  RefreshCw,
  X,
  ImagePlus,
  Package,
  Eye,
  EyeOff,
} from "lucide-react";

interface Product {
  id: number;
  name: string;
  nameAr?: string | null;
}

interface Testimonial {
  id: number;
  productId: number;
  imageUrl: string;
  isActive: boolean | null;
  sortOrder: number | null;
}

export default function TestimonialsClient() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);

    try {
      const productsRes = await fetch("/api/admin/products", {
        cache: "no-store",
      });

      if (!productsRes.ok) {
        throw new Error("تعذر تحميل المنتجات");
      }

      const productsData = await productsRes.json();
      const productsList = Array.isArray(productsData)
        ? productsData
        : Array.isArray(productsData.products)
          ? productsData.products
          : [];

      setProducts(productsList);

      try {
        const reviewsRes = await fetch("/api/admin/testimonials", {
          cache: "no-store",
        });

        if (!reviewsRes.ok) {
          throw new Error("تعذر تحميل التقييمات");
        }

        const reviewsData = await reviewsRes.json();

        setTestimonials(
          Array.isArray(reviewsData.testimonials)
            ? reviewsData.testimonials
            : []
        );
      } catch (reviewsError) {
        console.error("Testimonials loading error:", reviewsError);
        setTestimonials([]);
        alert("تم تحميل المنتجات، لكن تعذر تحميل صور التقييمات.");
      }
    } catch (error) {
      console.error("Products loading error:", error);
      setProducts([]);
      setTestimonials([]);
      alert(
        error instanceof Error
          ? error.message
          : "وقع مشكل أثناء تحميل المنتجات"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openModal = () => {
    setSelectedProduct("");
    setSelectedFile(null);
    setPreviewUrl("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setSelectedProduct("");
    setSelectedFile(null);
    setPreviewUrl("");
  };

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(file ? URL.createObjectURL(file) : "");
  };

  const handleSave = async () => {
    if (!selectedProduct) {
      alert("اختار المنتج أولا");
      return;
    }

    if (!selectedFile) {
      alert("اختار صورة التقييم");
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      alert("المرجو اختيار صورة فقط");
      return;
    }

    setSaving(true);

    try {
      const uploadForm = new FormData();
      uploadForm.append("file", selectedFile);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: uploadForm,
      });

      const uploadData = await uploadRes.json();

      if (!uploadRes.ok || !uploadData.success || !uploadData.url) {
        throw new Error(uploadData.error || "فشل رفع الصورة");
      }

      const saveRes = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: Number(selectedProduct),
          imageUrl: uploadData.url,
          isActive: true,
          sortOrder: 0,
        }),
      });

      const saveData = await saveRes.json();

      if (!saveRes.ok || !saveData.success) {
        throw new Error(saveData.error || "فشل حفظ التقييم");
      }

      closeModal();
      await fetchData();
      alert("تمت إضافة صورة التقييم بنجاح");
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "وقع خطأ أثناء إضافة التقييم"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("واش متأكد بغيتي تحذف هاد الصورة؟")) return;

    try {
      const res = await fetch(
        `/api/admin/testimonials?id=${id}`,
        { method: "DELETE" }
      );

      if (!res.ok) {
        throw new Error("فشل حذف الصورة");
      }

      await fetchData();
    } catch (error) {
      console.error(error);
      alert("وقع مشكل أثناء الحذف");
    }
  };

  const toggleActive = async (item: Testimonial) => {
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: item.id,
          isActive: !item.isActive,
        }),
      });

      if (!res.ok) {
        throw new Error("فشل تغيير حالة الصورة");
      }

      await fetchData();
    } catch (error) {
      console.error(error);
      alert("وقع مشكل أثناء تغيير الحالة");
    }
  };

  const getProductName = (productId: number) => {
    const product = products.find((p) => p.id === productId);
    return product?.nameAr || product?.name || `المنتج رقم ${productId}`;
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            صور تقييمات المنتجات
          </h1>
          <p className="text-gray-500 mt-1">
            أضف صور الزبائن واربط كل صورة بالمنتج ديالها
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchData}
            className="flex items-center justify-center gap-2 bg-white border border-gray-200 px-4 py-3 rounded-xl text-sm font-medium hover:bg-gray-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          <button
            onClick={openModal}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-xl font-medium text-sm shadow-lg shadow-amber-500/20"
          >
            <Plus size={18} />
            إضافة صورة
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">
          جاري التحميل...
        </div>
      ) : testimonials.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
          <ImagePlus
            size={48}
            className="mx-auto text-gray-200 mb-4"
          />
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            لا توجد صور تقييمات بعد
          </h3>
          <p className="text-gray-400 mb-4">
            أضف أول صورة واربطها بالمنتج المناسب
          </p>
          <button
            onClick={openModal}
            className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-xl font-medium text-sm"
          >
            إضافة صورة
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 ${
                !item.isActive ? "opacity-60" : ""
              }`}
            >
              <div className="aspect-square bg-gray-50 relative">
                <img
                  src={item.imageUrl}
                  alt="صورة تقييم المنتج"
                  className="w-full h-full object-cover"
                />

                <span
                  className={`absolute top-3 right-3 text-xs px-3 py-1.5 rounded-full font-medium ${
                    item.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {item.isActive ? "مفعّل" : "غير مفعّل"}
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Package size={17} className="text-amber-500" />
                  <p className="text-sm font-semibold text-gray-800 line-clamp-1">
                    {getProductName(item.productId)}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                  <button
                    onClick={() => toggleActive(item)}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-amber-600"
                  >
                    {item.isActive ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                    {item.isActive ? "إخفاء" : "إظهار"}
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                    title="حذف الصورة"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={closeModal}
          />

          <div className="relative bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                إضافة صورة تقييم
              </h2>

              <button
                onClick={closeModal}
                disabled={saving}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  اختار المنتج *
                </label>

                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-amber-500 bg-white"
                  dir="rtl"
                >
                  <option value="">-- اختار المنتج --</option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.nameAr || product.name}
                    </option>
                  ))}
                </select>

                {products.length === 0 && (
                  <p className="text-xs text-red-500 mt-2">
                    ما قدرناش نلقاو المنتجات. تأكد من تحميل المنتجات.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  صورة التقييم *
                </label>

                <label className="flex flex-col items-center justify-center w-full min-h-52 border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:border-amber-400 hover:bg-amber-50/30 transition overflow-hidden">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="معاينة الصورة"
                      className="w-full max-h-72 object-contain"
                    />
                  ) : (
                    <div className="text-center p-8">
                      <ImagePlus
                        size={42}
                        className="mx-auto text-gray-300 mb-3"
                      />
                      <p className="text-sm font-semibold text-gray-600">
                        اضغط هنا لاختيار الصورة
                      </p>
                      <p className="text-xs text-gray-400 mt-2">
                        اختار صورة من جهازك
                      </p>
                    </div>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileChange(e.target.files?.[0] || null)
                    }
                  />
                </label>

                {selectedFile && (
                  <div className="flex items-center justify-between mt-3">
                    <p className="text-xs text-gray-500 truncate">
                      {selectedFile.name}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleFileChange(null)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      حذف الصورة
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={closeModal}
                disabled={saving}
                className="px-6 py-3 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
              >
                إلغاء
              </button>

              <button
                onClick={handleSave}
                disabled={saving || products.length === 0}
                className="flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-medium disabled:opacity-50"
              >
                <Plus size={16} />
                {saving ? "جاري الرفع والحفظ..." : "حفظ الصورة"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
