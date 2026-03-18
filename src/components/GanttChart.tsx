import React from 'react';
import { GanttItem } from '../types/os';

interface GanttChartProps {
  items: GanttItem[];
}

export const GanttChart: React.FC<GanttChartProps> = ({ items }) => {
  if (items.length === 0) return null;

  const totalTime = items[items.length - 1].end;

  return (
    <div className="w-full overflow-x-auto py-6">
      <div className="relative h-24 min-w-[600px] border-l-2 border-b-2 border-slate-300 flex items-end">
        {items.map((item, idx) => {
          const width = ((item.end - item.start) / totalTime) * 100;
          return (
            <div
              key={idx}
              className="h-16 flex flex-col items-center justify-center text-white text-xs font-bold transition-all hover:brightness-110 relative group"
              style={{ 
                width: `${width}%`, 
                backgroundColor: item.color,
                borderRight: '1px solid rgba(255,255,255,0.2)'
              }}
            >
              <span>{item.processId}</span>
              <div className="absolute -bottom-6 left-0 text-[10px] text-slate-500 font-mono">
                {item.start}
              </div>
              {idx === items.length - 1 && (
                <div className="absolute -bottom-6 right-0 text-[10px] text-slate-500 font-mono">
                  {item.end}
                </div>
              )}
              
              {/* Tooltip */}
              <div className="absolute opacity-0 group-hover:opacity-100 bottom-full mb-2 bg-slate-800 text-white p-2 rounded text-[10px] whitespace-nowrap z-10 pointer-events-none transition-opacity">
                {item.processId}: {item.start} - {item.end} (Burst: {item.end - item.start})
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-8 text-center text-xs text-slate-400 italic">
        Timeline (ms)
      </div>
    </div>
  );
};
