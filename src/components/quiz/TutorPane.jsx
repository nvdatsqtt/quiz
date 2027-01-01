import {useEffect,useRef} from "react";

/** Mở hộp thoại chặn tương tác phía sau trên màn hẹp, giữ cột co giãn khi đủ rộng. */
export default function TutorPane({width,close,children}) {
  const dialog=useRef(null);
  useEffect(()=>{
    const node=dialog.current;
    const compact=window.matchMedia("(max-width: 1023px)");
    function sync(){
      if(node.open)node.close();
      if(compact.matches)node.showModal();
      else node.show();
    }
    sync();
    compact.addEventListener("change",sync);
    return ()=>{
      compact.removeEventListener("change",sync);
      node.close();
    };
  },[]);
  return (
    <dialog ref={dialog} data-ai-tutor-panel="true" aria-label="Gia sư cho câu đang học"
      onCancel={e=>{e.preventDefault();close()}}
      onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget)close()}}
      style={{"--ai-drawer-w":width+"px"}}
      className="quiz-tutor-pane shrink-0 rounded-2xl bg-transparent p-0 text-left backdrop:bg-slate-950/40">
      {children}
    </dialog>
  );
}
