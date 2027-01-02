/** Dịch một bậc trên thang hiển thị, giữ mã Quên gốc khi quay về. */
export function stepRating(quality,direction,original){
  const levels=[original===0?0:1,3,4,5];
  const index=quality<=1?0:levels.indexOf(quality);
  return levels[Math.max(0,Math.min(levels.length-1,index+direction))];
}

/**
 * Một hẹn giờ duy nhất cập nhật cả nhãn và hành động chuyển câu.
 * @param {Function} display Nhận số giây còn lại hoặc null khi kết thúc.
 * @param {Function} advance Chuyển câu khi hết thời gian.
 * @param {object} clock Đồng hồ đơn điệu và bộ hẹn giờ có thể thay thế khi kiểm thử.
 * @returns {object} Các thao tác bắt đầu, tạm giữ, tiếp tục, hủy và dọn hẹn giờ.
 */
export function createCountdown(display, advance, clock = {
  now: () => performance.now(),
  schedule: (callback, delay) => setTimeout(callback, delay),
  clear: id => clearTimeout(id),
}) {
  let timer = null;
  let deadline = 0;
  let paused = null;
  let generation = 0;

  function dispose() {
    generation++;
    clock.clear(timer);
    timer = null;
    paused = null;
  }

  function start(duration = 3000) {
    dispose();
    const id = generation;
    deadline = clock.now() + duration;
    function tick() {
      // Bỏ qua sự kiện cũ đã vào hàng đợi trước khi bấm Tiếp hoặc đổi mức.
      if (id !== generation) return;
      const left = deadline - clock.now();
      if (left <= 0) {
        cancel();
        advance();
        return;
      }
      display(Math.ceil(left / 1000));
      timer = clock.schedule(tick, left % 1000 || 1000);
    }
    tick();
  }

  function cancel() {
    dispose();
    display(null);
  }

  function pause() {
    if (timer === null) return;
    dispose();
    paused = Math.max(0, deadline - clock.now());
  }

  function resume() {
    if (paused !== null) start(paused);
  }

  return { start, cancel, pause, resume, dispose };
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
