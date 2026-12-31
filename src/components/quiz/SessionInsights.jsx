import {useEffect,useState} from "react";
import {flushQuizOutbox} from "@/lib/quizOutbox";

export default function SessionInsights({username,subject,session,percentage}) {
  const [data,setData]=useState(null);
  useEffect(()=>{
    let active=true;
    async function load(){
      if(!session || !await flushQuizOutbox(username))return;
      const res=await fetch("/api/question-stats?"+new URLSearchParams({username,subject,session}));
      if(res.ok && active)setData(await res.json());
    }
    load().catch(()=>{});
    return ()=>{active=false};
  },[username,subject,session]);
  if(!data)return null;
  return <section className="mb-4 rounded-2xl bg-indigo-50 p-4 text-left text-sm text-indigo-950">
    <h3 className="font-bold">Sau lượt này</h3>
    <div className="my-2 flex flex-wrap gap-x-4 gap-y-1">
      <span>Đã sửa đúng <b>{data.fixed}</b></span><span>Tái sai <b>{data.relapsed}</b></span>
      <span>Chưa chắc <b>{data.uncertain}</b></span><span>Mới vững <b>{data.newlyMastered}</b></span>
    </div>
    {data.previous!=null&&<p>So với lượt trước cùng môn và số câu · {percentage>data.previous?"+":""}{percentage-data.previous} điểm phần trăm</p>}
    <p>Ngày mai có {data.tomorrow} câu đến hạn ôn. {data.relapsed||data.uncertain?"Ưu tiên sổ sai trước lượt mới.":"Tiếp tục phần tiếp theo trong lộ trình."}</p>
  </section>;
}
