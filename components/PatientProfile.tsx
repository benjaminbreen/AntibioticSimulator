import React from 'react';
import { Patient } from '../types.ts';

interface PatientProfileProps {
  patient: Patient;
  aiAnalysis: string;
  isAiLoading: boolean;
  onAnalyze: () => void;
  onNewPatient: () => void;
}

const InfoItem: React.FC<{ label: string; value: string | number }> = ({ label, value }) => (
  <div>
    <dt className="text-sm font-medium text-gray-500">{label}</dt>
    <dd className="mt-1 text-md text-gray-900">{value}</dd>
  </div>
);

const PatientProfile: React.FC<PatientProfileProps> = ({ patient, aiAnalysis, isAiLoading, onAnalyze, onNewPatient }) => {
  const { name, age, gender, weight, height, labs, backstory, presentingSymptoms } = patient;
  const bmi = (weight / ((height / 100) ** 2)).toFixed(1);

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg space-y-8">
      <div>
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">Patient Case File</h2>
            <button
              onClick={onNewPatient}
              className="px-4 py-2 bg-gray-200 text-gray-700 text-sm font-semibold rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 transition-colors duration-200"
            >
              New Patient
            </button>
        </div>
        <div className="mt-4 border-t border-gray-200 pt-4">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-6">
            <InfoItem label="Name" value={name} />
            <InfoItem label="Age" value={`${age} years`} />
            <InfoItem label="Gender" value={gender} />
            <InfoItem label="Weight" value={`${weight} kg`} />
            <InfoItem label="Height" value={`${height} cm`} />
            <InfoItem label="BMI" value={bmi} />
            <div className="col-span-2">
                <InfoItem label="Serum Creatinine" value={`${labs.serumCreatinine} mg/dL`} />
            </div>
          </dl>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium text-gray-900">Clinical Notes</h3>
        <div className="mt-2 space-y-2 text-gray-700">
            <p><strong className="font-semibold">History:</strong> {backstory}</p>
            <p><strong className="font-semibold">Presenting Symptoms:</strong> {presentingSymptoms}</p>
        </div>
      </div>
      
      <div>
        <h3 className="text-lg font-medium text-gray-900">AI Decision Support</h3>
        <div className="mt-2">
            <button
              onClick={onAnalyze}
              disabled={isAiLoading}
              className="w-full px-6 py-2 bg-green-600 text-white font-semibold rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isAiLoading ? 'Analyzing...' : 'Analyze Patient with AI'}
            </button>
        </div>
        { (isAiLoading || aiAnalysis) &&
          <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h4 className="font-semibold text-gray-800">AI Analysis:</h4>
            {isAiLoading ? (
               <div className="flex items-center space-x-2 text-gray-600 mt-2">
                <svg className="animate-spin h-5 w-5 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>The AI is calculating the optimal dosage...</span>
               </div>
            ) : (
              <p className="mt-1 text-gray-700">{aiAnalysis}</p>
            )}
          </div>
        }
      </div>
    </div>
  );
};

export default PatientProfile;