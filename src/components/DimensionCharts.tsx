import React from 'react';
import type { DimensionKey, DimensionScores, Language } from '@/src/types/career';

interface DimensionChartsProps {
  scores: DimensionScores;
  lang: Language;
}

const LABELS: { key: DimensionKey; en: string; te: string }[] = [
  { key: 'interest', en: 'Interests', te: 'ఆసక్తులు' },
  { key: 'subject_preference', en: 'Subjects', te: 'విషయాలు' },
  { key: 'logical', en: 'Logical', te: 'తార్కిక' },
  { key: 'numerical', en: 'Numerical', te: 'సంఖ్యా' },
  { key: 'verbal', en: 'Verbal', te: 'భాషా' },
  { key: 'creativity', en: 'Creativity', te: 'సృజనాత్మక' },
  { key: 'problem_solving', en: 'Problem Solving', te: 'సమస్య పరిష్కారం' },
  { key: 'work_style', en: 'Work Style', te: 'పని విధానం' },
  { key: 'learning_preferences', en: 'Learning Style', te: 'అభ్యాస శైలి' },
];

export function DimensionCharts({ scores, lang }: DimensionChartsProps) {
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 104;
  const levels = [25, 50, 75, 100];

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / LABELS.length - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, value)) / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const polygonPoints = LABELS.map((dim, idx) => {
    const pt = getPoint(idx, scores[dim.key] ?? 0);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      {/* SVG Radar Chart */}
      <div className="lg:col-span-5 flex justify-center">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full max-w-[320px] h-auto"
          role="img"
          aria-label="9-dimension assessment radar chart"
        >
          {levels.map((lvl) => {
            const pts = LABELS.map((_, idx) => {
              const p = getPoint(idx, lvl);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={lvl}
                points={pts}
                fill={lvl === 100 ? 'rgba(245, 247, 251, 0.9)' : 'none'}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            );
          })}
          {LABELS.map((dim, idx) => {
            const outer = getPoint(idx, 100);
            const labelPt = getPoint(idx, 124);
            return (
              <g key={dim.key}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-[#64748B] text-[9.5px] font-semibold"
                >
                  {lang === 'te' ? dim.te : dim.en}
                </text>
              </g>
            );
          })}
          <polygon
            points={polygonPoints}
            fill="rgba(37, 99, 235, 0.14)"
            stroke="#172554"
            strokeWidth="2.25"
          />
          {LABELS.map((dim, idx) => {
            const pt = getPoint(idx, scores[dim.key] ?? 0);
            return (
              <circle
                key={dim.key}
                cx={pt.x}
                cy={pt.y}
                r="4"
                fill="#2563EB"
                stroke="#FFFFFF"
                strokeWidth="1.75"
              />
            );
          })}
        </svg>
      </div>

      {/* Horizontal Accessible Bar Breakdown */}
      <div className="lg:col-span-7 space-y-3">
        {LABELS.map((dim, idx) => {
          const val = Math.round(scores[dim.key] ?? 0);
          const barColor = idx % 3 === 0 ? '#172554' : idx % 3 === 1 ? '#2563EB' : '#3B82F6';
          return (
            <div key={dim.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-medium text-[#1E293B]">
                  {lang === 'te' ? dim.te : dim.en}
                </span>
                <span className="font-mono-num font-semibold text-[#1E293B]">
                  {val} / 100
                </span>
              </div>
              <div className="app-progress-track">
                <div
                  className="app-progress-fill"
                  style={{ width: `${Math.max(4, val)}%`, backgroundColor: barColor }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
