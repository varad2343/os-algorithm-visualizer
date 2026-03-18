import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DiskSeekMapProps {
  sequence: number[];
  diskSize: number;
}

export const DiskSeekMap: React.FC<DiskSeekMapProps> = ({ sequence, diskSize }) => {
  const data = sequence.map((pos, index) => ({
    step: index,
    position: pos
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            type="number" 
            domain={[0, diskSize]} 
            orientation="top" 
            stroke="#64748b"
            fontSize={12}
          />
          <YAxis 
            dataKey="step" 
            type="number" 
            reversed 
            stroke="#64748b"
            fontSize={12}
            label={{ value: 'Request Order', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#94a3b8', fontSize: 10 } }}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#38bdf8' }}
            labelFormatter={(label) => `Step ${label}`}
          />
          <Line 
            type="monotone" 
            dataKey="position" 
            stroke="#3b82f6" 
            strokeWidth={3} 
            dot={{ r: 5, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 8 }}
            animationDuration={1500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
