import { useState } from 'react';
import { Layers, Cpu, Wifi } from 'lucide-react';
import type { ProjectItem } from '../data/aqvornData';

export function ProjectVisual({ project }: { project: ProjectItem }) {
  const [imgError, setImgError] = useState(false);

  if (project.image && !imgError) {
    return (
      <img
        src={project.image}
        alt={`${project.title} — ${project.category}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        loading="lazy"
      />
    );
  }

  // Bespoke technical SVG/CSS visualizations for concept cards without raster photos
  if (project.visualType === 'software') {
    return (
      <div className="relative w-full h-full bg-gradient-to-br from-[#061228] via-[#081a38] to-[#040914] p-6 flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 aq-grid-bg opacity-60" />
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-tech text-cyan-300/80">
          <span>TELEMETRY INTERFACE</span>
          <Layers className="w-4 h-4" />
        </div>
        <div className="relative z-10 grid grid-cols-3 gap-2.5 my-auto py-3">
          {[
            { label: 'Nodes', val: '24', bar: '76%' },
            { label: 'Streams', val: '08', bar: '62%' },
            { label: 'Latency', val: 'Low', bar: '88%' },
          ].map((tile) => (
            <div
              key={tile.label}
              className="rounded border border-cyan-400/20 bg-[#050d1e]/90 p-3 flex flex-col gap-2"
            >
              <span className="text-[10px] text-slate-400 font-mono-tech">{tile.label}</span>
              <span className="text-lg font-display font-semibold text-white">{tile.val}</span>
              <div className="h-1 w-full bg-slate-800 rounded overflow-hidden">
                <div className="h-full bg-cyan-400/80" style={{ width: tile.bar }} />
              </div>
            </div>
          ))}
        </div>
        <svg viewBox="0 0 360 54" className="relative z-10 w-full h-12" aria-hidden="true">
          <path
            d="M0 44 L36 38 L72 42 L108 22 L144 28 L180 12 L216 20 L252 10 L288 18 L324 8 L360 14"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2"
          />
          <path
            d="M0 44 L36 38 L72 42 L108 22 L144 28 L180 12 L216 20 L252 10 L288 18 L324 8 L360 14 L360 54 L0 54 Z"
            fill="rgba(34,211,238,0.12)"
          />
        </svg>
      </div>
    );
  }

  if (project.visualType === 'embedded') {
    return (
      <div className="relative w-full h-full bg-gradient-to-br from-[#050f22] via-[#081730] to-[#040812] p-6 flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 aq-grid-bg opacity-50" />
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-tech text-cyan-300/80">
          <span>CLOSED-LOOP FIRMWARE</span>
          <Cpu className="w-4 h-4" />
        </div>
        <svg viewBox="0 0 360 150" className="relative z-10 w-full h-36 my-auto" aria-hidden="true">
          {/* Circuit trace paths */}
          <path d="M20 40 H110 L130 60 H155" stroke="#38bdf8" strokeWidth="2" fill="none" opacity="0.65" />
          <path d="M20 75 H155" stroke="#22d3ee" strokeWidth="2" fill="none" opacity="0.85" />
          <path d="M20 110 H110 L130 90 H155" stroke="#3b82f6" strokeWidth="2" fill="none" opacity="0.65" />
          <path d="M205 60 H230 L250 40 H340" stroke="#38bdf8" strokeWidth="2" fill="none" opacity="0.65" />
          <path d="M205 75 H340" stroke="#22d3ee" strokeWidth="2" fill="none" opacity="0.85" />
          <path d="M205 90 H230 L250 110 H340" stroke="#3b82f6" strokeWidth="2" fill="none" opacity="0.65" />
          {/* Central MCU chip */}
          <rect x="148" y="42" width="64" height="66" rx="6" fill="#07152e" stroke="#22d3ee" strokeWidth="2" />
          <text x="180" y="79" textAnchor="middle" fill="#e0f2fe" fontSize="13" fontFamily="Oxanium, sans-serif" fontWeight="600">
            MCU
          </text>
          {/* Endpoint pads */}
          {[
            [20, 40], [20, 75], [20, 110],
            [340, 40], [340, 75], [340, 110],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4.5" fill="#67e8f9" />
          ))}
        </svg>
        <div className="relative z-10 text-[11px] font-mono-tech text-slate-400 flex justify-between">
          <span>PWM · CAN · UART</span>
          <span>ENCODER FEEDBACK</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-[#051025] via-[#091c3a] to-[#040812] p-6 flex flex-col justify-between overflow-hidden">
      <div className="absolute inset-0 aq-grid-bg opacity-55" />
      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-tech text-cyan-300/80">
        <span>WIRELESS MESH TOPOLOGY</span>
        <Wifi className="w-4 h-4" />
      </div>
      <svg viewBox="0 0 360 150" className="relative z-10 w-full h-36 my-auto" aria-hidden="true">
        <line x1="180" y1="75" x2="72" y2="38" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="180" y1="75" x2="80" y2="118" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="180" y1="75" x2="290" y2="40" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="180" y1="75" x2="285" y2="118" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="180" cy="75" r="34" fill="none" stroke="rgba(34,211,238,0.22)" strokeWidth="1.5" />
        <circle cx="180" cy="75" r="54" fill="none" stroke="rgba(59,130,246,0.16)" strokeWidth="1" />
        <circle cx="180" cy="75" r="14" fill="#0ea5e9" />
        <circle cx="72" cy="38" r="7" fill="#67e8f9" />
        <circle cx="80" cy="118" r="7" fill="#38bdf8" />
        <circle cx="290" cy="40" r="7" fill="#67e8f9" />
        <circle cx="285" cy="118" r="7" fill="#38bdf8" />
      </svg>
      <div className="relative z-10 text-[11px] font-mono-tech text-slate-400 flex justify-between">
        <span>SENSOR NODES</span>
        <span>LOCAL GATEWAY</span>
      </div>
    </div>
  );
}
