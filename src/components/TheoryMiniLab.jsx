"use client";

/**
 * Interactive Mini-Labs nhúng trực tiếp trong TheoryStudyModal cho các chuyên đề tính toán cốt lõi:
 * - "Hiệu năng, độ trễ và thông lượng": Mô phỏng Nút cổ chai vs Store-and-Forward Pipeline.
 * - "CIDR, chia mạng con & VLSM" / "Địa chỉ IPv4 & phân lớp": Máy tính Subnet từng bước.
 */

import { useMemo, useState } from "react";
import { FaNetworkWired, FaSlidersH } from "react-icons/fa";
import {
  calculateBottleneckPipeline,
  calculateSubnetSteps,
} from "@/lib/miniLabs";

const SUBNET_PRESETS = [
  "192.168.10.75/27",
  "172.16.45.200/20",
  "10.1.5.9/30",
  "192.168.1.130/25",
];

function PipelineMiniLab() {
  const [packetBytes, setPacketBytes] = useState(1000);
  const [packetCount, setPacketCount] = useState(5);
  const [link1Mbps, setLink1Mbps] = useState(10);
  const [link2Mbps, setLink2Mbps] = useState(2);
  const [distanceKm, setDistanceKm] = useState(100);

  const sim = useMemo(
    () =>
      calculateBottleneckPipeline({
        packetBytes,
        packetCount,
        link1Mbps,
        link2Mbps,
        distanceKm,
      }),
    [packetBytes, packetCount, link1Mbps, link2Mbps, distanceKm]
  );

  const barMax = Math.max(sim.dTrans1Ms, sim.dTrans2Ms, sim.dPropMs, 0.1);

  return (
    <section className="rounded-xl border-2 border-cyan-200 bg-cyan-50/50 p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h5 className="text-xs sm:text-sm font-black uppercase text-cyan-950 flex items-center gap-2">
          <FaSlidersH className="text-cyan-600" /> Mini-Lab: Nút cổ chai vs Store-and-Forward Pipeline
        </h5>
        <span className="rounded-full bg-cyan-600 px-2.5 py-0.5 text-[11px] font-black text-white">
          Nút cổ chai: Chặng {sim.bottleneckLink} ({sim.bottleneckMbps} Mbps)
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
        <label className="space-y-1">
          <span className="font-bold text-slate-700">Gói L (Byte)</span>
          <input
            type="number"
            min={64}
            max={9000}
            value={packetBytes}
            onChange={(e) => setPacketBytes(Number(e.target.value) || 64)}
            className="w-full rounded-lg border border-cyan-200 bg-white px-2 py-1.5 font-mono text-xs text-slate-900"
          />
        </label>
        <label className="space-y-1">
          <span className="font-bold text-slate-700">Số gói N</span>
          <input
            type="number"
            min={1}
            max={100}
            value={packetCount}
            onChange={(e) => setPacketCount(Number(e.target.value) || 1)}
            className="w-full rounded-lg border border-cyan-200 bg-white px-2 py-1.5 font-mono text-xs text-slate-900"
          />
        </label>
        <label className="space-y-1">
          <span className="font-bold text-slate-700">Chặng 1 (Mbps)</span>
          <input
            type="number"
            min={0.1}
            step={0.5}
            value={link1Mbps}
            onChange={(e) => setLink1Mbps(Number(e.target.value) || 0.1)}
            className="w-full rounded-lg border border-cyan-200 bg-white px-2 py-1.5 font-mono text-xs text-slate-900"
          />
        </label>
        <label className="space-y-1">
          <span className="font-bold text-slate-700">Chặng 2 (Mbps)</span>
          <input
            type="number"
            min={0.1}
            step={0.5}
            value={link2Mbps}
            onChange={(e) => setLink2Mbps(Number(e.target.value) || 0.1)}
            className="w-full rounded-lg border border-cyan-200 bg-white px-2 py-1.5 font-mono text-xs text-slate-900"
          />
        </label>
        <label className="space-y-1 col-span-2 sm:col-span-1">
          <span className="font-bold text-slate-700">Cự ly mỗi chặng (km)</span>
          <input
            type="number"
            min={0}
            max={20000}
            value={distanceKm}
            onChange={(e) => setDistanceKm(Number(e.target.value) || 0)}
            className="w-full rounded-lg border border-cyan-200 bg-white px-2 py-1.5 font-mono text-xs text-slate-900"
          />
        </label>
      </div>

      <div className="space-y-1.5 rounded-xl border border-cyan-100 bg-white p-3 text-xs">
        {[
          { label: `d_trans chặng 1 (${sim.link1Mbps} Mbps)`, val: sim.dTrans1Ms, color: sim.bottleneckLink === 1 ? "bg-rose-500" : "bg-blue-500" },
          { label: `d_trans chặng 2 (${sim.link2Mbps} Mbps)`, val: sim.dTrans2Ms, color: sim.bottleneckLink === 2 ? "bg-rose-500" : "bg-blue-500" },
          { label: `d_prop mỗi chặng (${sim.distanceKm} km)`, val: sim.dPropMs, color: "bg-emerald-500" },
        ].map((row) => (
          <div key={row.label} className="space-y-0.5">
            <div className="flex justify-between font-bold text-slate-700">
              <span>{row.label}</span>
              <span className="font-mono">{row.val} ms</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${row.color}`}
                style={{ width: `${Math.max(4, Math.min(100, (row.val / barMax) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg bg-white border border-slate-200 p-2.5">
          <p className="text-slate-500 font-semibold">1 gói (Store-and-Forward)</p>
          <p className="text-sm font-black text-slate-900 font-mono">{sim.singlePacketMs} ms</p>
        </div>
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5">
          <p className="text-emerald-800 font-semibold">Pipeline {sim.packetCount} gói</p>
          <p className="text-sm font-black text-emerald-950 font-mono">{sim.pipelineTotalMs} ms</p>
        </div>
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5">
          <p className="text-amber-800 font-semibold">Tuần tự {sim.packetCount} gói</p>
          <p className="text-sm font-black text-amber-950 font-mono">
            {sim.sequentialTotalMs} ms (chậm hơn {sim.speedupRatio}×)
          </p>
        </div>
      </div>
    </section>
  );
}

function SubnetMiniLab() {
  const [cidr, setCidr] = useState("192.168.10.75/27");
  const result = useMemo(() => calculateSubnetSteps(cidr), [cidr]);

  return (
    <section className="rounded-xl border-2 border-violet-200 bg-violet-50/50 p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h5 className="text-xs sm:text-sm font-black uppercase text-violet-950 flex items-center gap-2">
          <FaNetworkWired className="text-violet-600" /> Mini-Lab: Máy tính Subnet / CIDR từng bước
        </h5>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={cidr}
          onChange={(e) => setCidr(e.target.value)}
          placeholder="192.168.10.75/27"
          className="flex-1 min-w-[180px] rounded-lg border border-violet-300 bg-white px-3 py-1.5 font-mono text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-violet-400"
        />
        <div className="flex flex-wrap gap-1.5">
          {SUBNET_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCidr(preset)}
              className="rounded-full border border-violet-200 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-violet-800 hover:bg-violet-100"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {!result.ok ? (
        <p className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700">
          {result.error}
        </p>
      ) : (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            {[
              { label: "Subnet Mask", val: result.subnetMask },
              { label: "Block Size", val: `${result.blockSize} (octet ${result.cutOctetIndex + 1})` },
              { label: "Host khả dụng", val: `${result.usableHosts.toLocaleString("en-US")} / ${result.totalIps.toLocaleString("en-US")}` },
              { label: "Network ID", val: result.networkAddress },
              { label: "Dải Host", val: `${result.firstHost} – ${result.lastHost}` },
              { label: "Broadcast", val: result.broadcastAddress },
            ].map((cell) => (
              <div key={cell.label} className="rounded-lg border border-violet-100 bg-white p-2">
                <p className="text-[10px] font-bold uppercase text-violet-700">{cell.label}</p>
                <p className="font-mono text-xs font-black text-slate-900 break-all">{cell.val}</p>
              </div>
            ))}
          </div>
          <ol className="space-y-1 rounded-xl border border-violet-100 bg-white p-3 text-xs text-slate-800 leading-relaxed list-decimal pl-6">
            {result.steps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

export default function TheoryMiniLab({ topic = "" }) {
  if (topic === "Hiệu năng, độ trễ và thông lượng") {
    return <PipelineMiniLab />;
  }
  if (topic === "CIDR, chia mạng con & VLSM" || topic === "Địa chỉ IPv4 & phân lớp") {
    return <SubnetMiniLab />;
  }
  return null;
}
