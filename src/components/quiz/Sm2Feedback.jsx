import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { SM2_RATING_META } from "@/lib/spacedRepetition";
import { burstClock, stepRating } from "@/lib/quizCountdown";
import { SM2_SHORTCUT_QUALITY_MAP } from "@/lib/quizKeyboardUtils";

const arrows={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1};
const button="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/60 bg-slate-950/60 text-xl text-white shadow-lg hover:bg-slate-700 disabled:opacity-30";

/** Giữ lựa chọn tạm khi xoay, chỉ chốt một lần khi đóng huy hiệu. */
export default function Sm2Feedback({autoNextEnabled,sm2Burst,onFinish}) {
  const [rating,setRating]=useState(sm2Burst);
  const [paused,setPaused]=useState(false);
  const [clock]=useState(()=>burstClock(autoNextEnabled));
  const current=useRef(sm2Burst.quality);
  const closed=useRef(false);
  const timer=useRef(null);
  const finish=useRef(onFinish);
  finish.current=onFinish;

  function close(){
    if(closed.current)return;
    closed.current=true;
    clearTimeout(timer.current);
    finish.current(current.current);
  }
  function schedule(){
    clearTimeout(timer.current);
    if(!clock.paused)timer.current=setTimeout(close,clock.remaining());
  }
  function rotate(direction){
    const quality=stepRating(current.current,direction,sm2Burst.quality);
    if(quality===current.current)return;
    current.current=quality;
    setRating({...SM2_RATING_META[quality],direction});
    clock.change();
    schedule();
  }
  useEffect(()=>{
    schedule();
    function keydown(e){
      if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.target?.closest?.("input,textarea,select,[contenteditable=true]"))return;
      const direction=arrows[e.key];
      const numeric=SM2_SHORTCUT_QUALITY_MAP[e.key];
      if(!direction&&!numeric&&!["Enter"," ","Escape","n","N","p","P"].includes(e.key))return;
      e.preventDefault();
      e.stopPropagation();
      if(e.repeat)return;
      if(direction)return rotate(direction);
      if(numeric)current.current=numeric;
      close();
    }
    window.addEventListener("keydown",keydown,true);
    return ()=>{
      clearTimeout(timer.current);
      window.removeEventListener("keydown",keydown,true);
    };
  });
  return createPortal(
    <div className="sm2-focus" role="dialog" aria-label="Đánh giá mức nhớ SM-2" data-quiz-toast="true" onClick={e=>{e.stopPropagation();close();}}>
      <div className="relative flex items-center gap-2 sm:gap-7"
        onPointerEnter={e=>{
          if(!autoNextEnabled||e.pointerType!=="mouse")return;
          clock.pause();
          clearTimeout(timer.current);
          setPaused(true);
        }}
        onPointerLeave={()=>{
          if(!clock.paused)return;
          clock.resume();
          setPaused(false);
          schedule();
        }}>
        <button type="button" aria-label="Hạ mức SM-2" className={button} disabled={rating.quality<=1}
          onClick={e=>{e.stopPropagation();rotate(-1);}}><FaChevronLeft/></button>
        <button type="button" aria-label="Đóng đánh giá SM-2" className="rounded-full">
          <span key={rating.quality} data-tone={rating.tone} data-direction={rating.direction}
            className="sm2-burst relative grid h-40 w-40 select-none place-items-center rounded-full border-[3px] border-white text-white sm:h-48 sm:w-48">
            <span className="absolute top-[12%] text-xs font-bold tracking-widest">SM-2</span>
            <span aria-hidden="true" className="text-6xl font-bold leading-none sm:text-7xl">
              {{emerald:"★",blue:"✓",amber:"◆",rose:"↻"}[rating.tone]}
            </span>
            <strong role="status" className="absolute bottom-[9%] text-3xl leading-none sm:text-4xl">
              {rating.quality<=1?"Quên":rating.shortLabel}
            </strong>
          </span>
        </button>
        <button type="button" aria-label="Nâng mức SM-2" className={button} disabled={rating.quality===5}
          onClick={e=>{e.stopPropagation();rotate(1);}}><FaChevronRight/></button>
        <span className="absolute inset-x-0 top-full mt-6 text-center text-sm font-semibold text-white drop-shadow">
          {paused?"Đang giữ · Space / Enter để đóng":"Chạm huy hiệu để đóng"}
        </span>
      </div>
    </div>,document.body
  );
}
