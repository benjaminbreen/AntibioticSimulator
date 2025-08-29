import React from 'react';
import { SimulationParams } from '../types.ts';

interface ControlInputProps {
    label: string;
    id: keyof SimulationParams;
    value: number;
    unit: string;
    onParamChange: (field: keyof SimulationParams, value: string) => void;
}

const ControlInput: React.FC<ControlInputProps> = ({ label, id, value, unit, onParamChange }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
            {label} ({unit})
        </label>
        <div className="mt-1 relative rounded-md shadow-sm">
             <input
                type="number"
                id={id}
                name={id}
                value={value}
                onChange={(e) => onParamChange(id, e.target.value)}
                className="block w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="0"
                min="0"
            />
        </div>
    </div>
);

interface ControlsProps {
  params: SimulationParams;
  onParamChange: (field: keyof SimulationParams, value: string) => void;
  onSimulate: () => void;
}

const Controls: React.FC<ControlsProps> = ({ params, onParamChange, onSimulate }) => {
  return (
    <div className="mt-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Dosing Parameters</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <ControlInput 
                label="Dosage"
                id="dosage"
                value={params.dosage}
                unit="mg"
                onParamChange={onParamChange}
            />
             <ControlInput 
                label="Frequency"
                id="frequency"
                value={params.frequency}
                unit="hours"
                onParamChange={onParamChange}
            />
             <ControlInput 
                label="Half-life (est.)"
                id="halfLife"
                value={params.halfLife}
                unit="hours"
                onParamChange={onParamChange}
            />
             <ControlInput 
                label="Infusion Time"
                id="infusionTime"
                value={params.infusionTime}
                unit="minutes"
                onParamChange={onParamChange}
            />
        </div>
        <div className="mt-6">
            <button
                onClick={onSimulate}
                className="w-auto px-6 py-2 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
            >
                Simulate
            </button>
        </div>
    </div>
  );
};

export default Controls;