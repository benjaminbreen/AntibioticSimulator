import React, { useState, useCallback, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { SimulationParams, ChartDataPoint, Patient } from './types.ts';
import SimulationChart from './components/SimulationChart.tsx';
import Controls from './components/Controls.tsx';
import PatientProfile from './components/PatientProfile.tsx';
import { generatePatient } from './lib/patientGenerator.ts';

const App: React.FC = () => {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  
  const [params, setParams] = useState<SimulationParams>({
    dosage: 80,
    frequency: 8,
    halfLife: 3,
    infusionTime: 60,
  });

  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  const handleNewPatient = () => {
    const newPatient = generatePatient();
    setPatient(newPatient);
    // Reset params to a reasonable default, or use patient-specific defaults
    setParams({
      dosage: Math.round(newPatient.weight * 1.5), // Example default dose
      frequency: 12,
      halfLife: newPatient.trueHalfLife, // Pre-fill with true half-life for initial state
      infusionTime: 60,
    });
    setAiAnalysis('');
    setChartData([]);
  };

  useEffect(() => {
    handleNewPatient();
  }, []);

  const handleAnalyzePatient = async () => {
    if (!patient) return;

    setIsAiLoading(true);
    setAiAnalysis('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const prompt = `
        Act as a clinical pharmacologist. Analyze the following patient case and determine the optimal initial dosing regimen for gentamicin.
        
        Patient Data:
        - Age: ${patient.age} years
        - Gender: ${patient.gender}
        - Weight: ${patient.weight} kg
        - Height: ${patient.height} cm
        - Serum Creatinine: ${patient.labs.serumCreatinine} mg/dL
        - Clinical History: ${patient.backstory}. ${patient.presentingSymptoms}

        Your task is to:
        1. Estimate the patient's gentamicin half-life in hours based on their likely renal function.
        2. Recommend a starting dose in mg.
        3. Recommend a dosing frequency in hours.
        4. Provide a brief (2-3 sentences) rationale for your recommendations.

        Return the response in JSON format.
      `;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              estimatedHalfLife: { type: Type.NUMBER },
              recommendedDosage: { type: Type.NUMBER },
              recommendedFrequency: { type: Type.NUMBER },
              reasoning: { type: Type.STRING },
            },
            propertyOrdering: ["estimatedHalfLife", "recommendedDosage", "recommendedFrequency", "reasoning"],
          },
        },
      });

      const result = JSON.parse(response.text);
      setParams(prev => ({
        ...prev,
        dosage: result.recommendedDosage,
        frequency: result.recommendedFrequency,
        halfLife: result.estimatedHalfLife,
      }));
      setAiAnalysis(result.reasoning);

    } catch (error) {
      console.error("Error calling Gemini API:", error);
      setAiAnalysis("There was an error analyzing the patient data. Please try again.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const generateChartData = useCallback((currentParams: SimulationParams, patientData: Patient): ChartDataPoint[] => {
    const { dosage, frequency, infusionTime } = currentParams;
    const { trueHalfLife } = patientData;

    if (trueHalfLife <= 0 || frequency <= 0 || infusionTime <= 0 || dosage <= 0) {
      return [];
    }

    const infusionTimeHours = infusionTime / 60;
    const k = 0.693 / trueHalfLife; // Use the patient's TRUE half-life for simulation
    const infusionRate = dosage / infusionTimeHours;
    
    const data: ChartDataPoint[] = [];
    let concentration = 0;
    const dt = 0.1;
    const totalTime = 48;

    const doseTimes: number[] = [];
    for (let t = 0; t < totalTime; t += frequency) {
        doseTimes.push(t);
    }

    for (let t = 0; t <= totalTime; t += dt) {
        let concentrationChange = 0;
        concentrationChange -= concentration * k * dt;

        for (const doseStart of doseTimes) {
            if (t >= doseStart && t < (doseStart + infusionTimeHours)) {
                concentrationChange += infusionRate * dt;
                break;
            }
        }
        
        concentration = Math.max(0, concentration + concentrationChange);
        data.push({
            time: parseFloat(t.toFixed(2)),
            concentration: parseFloat(concentration.toFixed(2)),
        });
    }

    return data;
  }, []);

  const handleSimulate = useCallback(() => {
    if (!patient) return;
    const data = generateChartData(params, patient);
    setChartData(data);
  }, [params, patient, generateChartData]);

  const handleParamChange = (field: keyof SimulationParams, value: string) => {
    const numericValue = value === '' ? 0 : parseFloat(value);
    if (!isNaN(numericValue) && numericValue >= 0) {
        setParams(prev => ({ ...prev, [field]: numericValue }));
    }
  };
  
  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
          Clinical Gentamicin Simulator
        </h1>
        <p className="text-md text-gray-600 mt-2">Analyze patient data, determine a dosing strategy, and simulate the outcome.</p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2">
            {patient && (
              <PatientProfile 
                patient={patient} 
                aiAnalysis={aiAnalysis}
                isAiLoading={isAiLoading}
                onAnalyze={handleAnalyzePatient}
                onNewPatient={handleNewPatient}
              />
            )}
        </div>
        
        <div className="lg:col-span-3">
          <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Simulation Outcome</h2>
            <div className="w-full h-80 sm:h-96">
                <SimulationChart data={chartData} />
            </div>

            <Controls 
                params={params}
                onParamChange={handleParamChange}
                onSimulate={handleSimulate}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;