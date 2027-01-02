'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { FaExpandAlt, FaSearchMinus, FaSearchPlus, FaTimes } from 'react-icons/fa';

/**
 * Component hiển thị danh sách hình ảnh đính kèm câu hỏi (theo vị trí 'question' hoặc 'hint'),
 * tích hợp chế độ xem phóng to toàn màn hình (Lightbox Zoom) và chặn nổi bọt click chuyển câu.
 */
export default function QuestionImageGallery({
  images = [],
  placement = 'question',
  dark = false,
}) {
  const [lightboxImg, setLightboxImg] = useState(null);
  const [zoomScale, setZoomScale] = useState(1);

  const filtered = (Array.isArray(images) ? images : []).filter(
    (img) => img && img.url && (img.placement || 'question') === placement
  );

  // Hỗ trợ phím Esc để đóng Lightbox nhanh
  useEffect(() => {
    if (!lightboxImg) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setLightboxImg(null);
        setZoomScale(1);
      }
    };
    window.addEventListener('keydown', handleEsc, true);
    return () => window.removeEventListener('keydown', handleEsc, true);
  }, [lightboxImg]);

  if (filtered.length === 0) return null;

  const isSingle = filtered.length === 1;

  return (
    <>
      <div
        data-image-gallery="true"
        onClick={(e) => e.stopPropagation()}
        className={`mt-3 ${isSingle ? 'flex justify-center' : 'grid grid-cols-1 sm:grid-cols-2 gap-3'}`}
      >
        {filtered.map((img, idx) => (
          <figure
            key={`${img.url}-${idx}`}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxImg(img);
              setZoomScale(1);
            }}
            className={`group relative rounded-xl overflow-hidden border cursor-zoom-in transition shadow-sm hover:shadow-md ${
              isSingle ? 'w-full max-w-2xl' : 'w-full'
            } ${
              dark
                ? 'bg-slate-900/90 border-slate-700 hover:border-indigo-400'
                : 'bg-white border-slate-200 hover:border-blue-400'
            }`}
            title="Bấm để phóng to hình ảnh"
          >
            <div className="relative flex items-center justify-center p-2 bg-white">
              <Image unoptimized width={672} height={420}
                src={img.url}
                alt={img.alt || img.caption || `Hình minh họa ${idx + 1}`}
                loading="lazy"
                className="h-auto max-h-[42dvh] sm:max-h-[360px] w-auto max-w-full object-contain rounded select-none"
              />
              <span className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-slate-900/75 text-white text-[11px] font-bold flex items-center gap-1 opacity-85 group-hover:opacity-100 transition">
                <FaExpandAlt size={10} /> Phóng to
              </span>
            </div>
            {img.caption && (
              <figcaption
                className={`px-3 py-2 text-xs font-semibold text-center border-t ${
                  dark
                    ? 'text-slate-300 border-slate-700 bg-slate-800/80'
                    : 'text-slate-600 border-slate-100 bg-slate-50'
                }`}
              >
                {img.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {/* Lightbox phóng to toàn màn hình */}
      {lightboxImg && (
        <div
          data-image-lightbox="true"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxImg(null);
            setZoomScale(1);
          }}
          className="fixed inset-0 z-[9999] bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
        >
          {/* Thanh điều khiển zoom & đóng */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 mb-3 bg-slate-900/90 border border-slate-700 px-3 py-1.5 rounded-full text-white text-xs font-bold shadow-lg"
          >
            <button
              type="button"
              onClick={() => setZoomScale((s) => Math.max(1, Number((s - 0.5).toFixed(1))))}
              className="flex h-11 w-11 items-center justify-center hover:bg-slate-700 rounded-full transition"
              title="Thu nhỏ"
            >
              <FaSearchMinus />
            </button>
            <span className="px-2 min-w-[44px] text-center">{Math.round(zoomScale * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoomScale((s) => Math.min(2.5, Number((s + 0.5).toFixed(1))))}
              className="flex h-11 w-11 items-center justify-center hover:bg-slate-700 rounded-full transition"
              title="Phóng to"
            >
              <FaSearchPlus />
            </button>
            <div className="w-[1px] h-4 bg-slate-700 mx-1" />
            <button
              type="button"
              onClick={() => {
                setLightboxImg(null);
                setZoomScale(1);
              }}
              className="min-h-11 px-3 py-1 bg-rose-600 hover:bg-rose-500 rounded-full flex items-center gap-1 transition"
            >
              <FaTimes /> Đóng (Esc)
            </button>
          </div>

          {/* Khung ảnh cuộn được khi zoom lớn */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[min(95vw,1440px)] max-h-[82vh] overflow-auto bg-white rounded-2xl p-3 shadow-2xl border border-slate-700"
          >
            <Image unoptimized loading="eager" width={1440} height={900}
              src={lightboxImg.url}
              alt={lightboxImg.alt || lightboxImg.caption || 'Hình phóng to'}
              style={{
                transform: `scale(${zoomScale})`,
                // Neo vào đầu vùng cuộn để mép trái vẫn truy cập được khi ảnh vượt khung.
                transformOrigin: 'top left',
                marginInline: zoomScale > 1 ? 0 : 'auto',
              }}
              className="h-auto w-auto max-w-full max-h-[75vh] object-contain transition-transform duration-150"
            />
          </div>

          {lightboxImg.caption && (
            <p
              onClick={(e) => e.stopPropagation()}
              className="mt-3 text-sm font-semibold text-slate-200 text-center max-w-2xl bg-slate-900/75 px-4 py-1.5 rounded-full"
            >
              {lightboxImg.caption}
            </p>
          )}
        </div>
      )}
    </>
  );
}
