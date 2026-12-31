import { createPortal } from "react-dom";

export default function Sm2Feedback({autoNextEnabled,sm2Burst,setSm2Burst}) {
  return createPortal(
    <div
      role="status"
      className={autoNextEnabled ? "sm2-focus" : "sm2-focus sm2-manual"}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setSm2Burst(null);
      }}
    >
      {!autoNextEnabled && (
        <button
          type="button"
          aria-label="Đóng đánh giá SM-2"
          className="pointer-events-auto absolute inset-0 z-10 cursor-pointer"
          onClick={(event) => {
            event.stopPropagation();
            setSm2Burst(null);
          }}
        />
      )}
      <div data-tone={sm2Burst.tone} className="sm2-burst relative grid h-40 w-40 select-none place-items-center rounded-full border-[3px] border-white text-white sm:h-48 sm:w-48">
        <span className="absolute top-[12%] text-xs font-bold tracking-widest">SM-2</span>
        <span aria-hidden="true" className="text-6xl font-bold leading-none sm:text-7xl">
          {{ emerald: "★", blue: "✓", amber: "◆", rose: "↻" }[sm2Burst.tone]}
        </span>
        <strong className="absolute bottom-[9%] text-3xl leading-none sm:text-4xl">
          {sm2Burst.quality <= 1 ? "Quên" : sm2Burst.shortLabel}
        </strong>
      </div>
    </div>,
    document.body
  );
}
