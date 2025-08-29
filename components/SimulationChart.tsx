
import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
  Label,
} from 'recharts';
import { ChartDataPoint } from '../types.ts';

interface SimulationChartProps {
  data: ChartDataPoint[];
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-2 border border-gray-300 rounded shadow-lg">
          <p className="font-bold">{`Time: ${label} hours`}</p>
          <p className="text-indigo-600">{`Concentration: ${payload[0].value} mg`}</p>
        </div>
      );
    }
    return null;
  };

const SimulationChart: React.FC<SimulationChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />

        <ReferenceArea y1={75} y2={250} fill="#fde2e2" strokeOpacity={0.3} />
        <ReferenceArea y1={25} y2={75} fill="#e0f2e9" strokeOpacity={0.3} />

        <XAxis 
            dataKey="time" 
            type="number"
            domain={[0, 48]}
            ticks={[0, 12, 24, 36, 48]}
        >
            <Label value="Time (hours)" offset={-15} position="insideBottom" />
        </XAxis>
        <YAxis 
            type="number"
            domain={[0, 200]}
        >
            <Label value="Gentamicin in Bloodstream (mg)" angle={-90} position="insideLeft" style={{ textAnchor: 'middle' }} />
        </YAxis>
        
        <Tooltip content={<CustomTooltip />} />
        
        <Line
          type="monotone"
          dataKey="concentration"
          stroke="#4f46e5"
          strokeWidth={2}
          dot={false}
          animationDuration={500}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default SimulationChart;