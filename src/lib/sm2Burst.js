/** Dịch một bậc trên thang hiển thị, giữ mã Quên gốc khi quay về. */
export function stepRating(quality,direction,original){
  const levels=[original===0?0:1,3,4,5];
  const index=quality<=1?0:levels.indexOf(quality);
  return levels[Math.max(0,Math.min(levels.length-1,index+direction))];
}

/**
 * Tách thời gian đọc huy hiệu khỏi bộ đếm chuyển câu.
 * @param {boolean} auto Tự chuyển câu khi trả lời đúng.
 * @param {Function} now Đồng hồ tăng đơn điệu, tính bằng mili giây.
 * @returns {object} Thời gian còn lại và các thao tác tạm dừng, tiếp tục, đổi mức.
 */
export function burstClock(auto,now=()=>performance.now()){
  let left=auto?1200:3000;
  let start=now();
  const remaining=()=>start===null?left:Math.max(0,left-(now()-start));
  return {
    remaining,
    pause(){left=remaining();start=null;},
    resume(){if(start===null)start=now();},
    change(){
      left=Math.max(1000,remaining());
      if(start!==null)start=now();
    },
    get paused(){return start===null;}
  };
}
