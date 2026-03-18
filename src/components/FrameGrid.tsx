import React from 'react';
import { motion } from 'motion/react';

interface FrameGridProps {
  pages: number[];
  frames: (string | null)[][];
}

export const FrameGrid: React.FC<FrameGridProps> = ({ pages, frames }) => {
  return (
    <div className="w-full overflow-x-auto pb-4">
      <table className="min-w-full border-collapse">
        <thead>
          <tr>
            <th className="p-2 border border-slate-200 bg-slate-50 text-xs font-mono text-slate-500">Page Ref</th>
            {pages.map((p, i) => (
              <th key={i} className="p-2 border border-slate-200 bg-slate-100 text-sm font-bold text-slate-700">
                {p}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {frames[0]?.map((_, frameIdx) => (
            <tr key={frameIdx}>
              <td className="p-2 border border-slate-200 bg-slate-50 text-xs font-mono text-slate-500">Frame {frameIdx}</td>
              {frames.map((step, stepIdx) => {
                const isNew = stepIdx > 0 && step[frameIdx] !== frames[stepIdx - 1][frameIdx];
                return (
                  <td 
                    key={stepIdx} 
                    className={`p-2 border border-slate-200 text-center text-sm transition-colors ${isNew ? 'bg-emerald-50 text-emerald-700 font-bold' : 'text-slate-600'}`}
                  >
                    {step[frameIdx] ?? '-'}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
