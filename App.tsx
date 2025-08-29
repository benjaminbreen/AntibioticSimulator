import React, { useState, useCallback, useEffect } from 'react';
import { SimulationParams, ChartDataPoint, Patient } from './types';
import { SimulationOutcome } from './types-extended';
import SimulationChart from './components/SimulationChart';
import Controls from './components/Controls';
import PatientProfile from './components/PatientProfile';
import PatientDialogue from './components/PatientDialogue';
import OutcomeEvaluation from './components/OutcomeEvaluation';
import { generateEnhancedPatient } from './lib/enhancedPatientGenerator';
import { Stethoscope, MessageCircle, FlaskConical, GraduationCap } from 'lucide-react';

const App: React.FC = () => {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [showDialogue, setShowDialogue] = useState(false);
  const [showOutcome, setShowOutcome] = useState(false);
  const [simulationOutcome, setSimulationOutcome] = useState<SimulationOutcome | null>(null);
  const [insightsGained, setInsightsGained] = useState<string[]>([]);
  const [hasSimulated, setHasSimulated] = useState(false);
  
  const [params, setParams] = useState<SimulationParams>({
    dosage: 80,
    frequency: 8,
    halfLife: 3,
    infusionTime: 60,
  });

  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  const handleNewPatient = () => {
    const newPatient = generateEnhancedPatient();
    setPatient(newPatient);
    // Don't reveal the true half-life initially
    setParams({
      dosage: 80, // Default starting dose
      frequency: 8, // Default q8h
      halfLife: 3, // Student must estimate this
      infusionTime: 60,
    });
    setChartData([]);
    setInsightsGained([]);
    setHasSimulated(false);
    setSimulationOutcome(null);
  };

  useEffect(() => {
    handleNewPatient();
  }, []);

  const generateChartData = useCallback((currentParams: SimulationParams, patientData: Patient): ChartDataPoint[] => {
    const { dosage, frequency, infusionTime } = currentParams;
    const { trueHalfLife } = patientData; // Use patient's TRUE half-life for simulation

    if (trueHalfLife <= 0 || frequency <= 0 || infusionTime <= 0 || dosage <= 0) {
      return [];
    }

    const infusionTimeHours = infusionTime / 60;
    const k = 0.693 / trueHalfLife;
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

  const evaluateOutcome = useCallback((data: ChartDataPoint[], patientData: Patient): SimulationOutcome => {
    if (!data || data.length === 0) {
      return {
        success: false,
        score: 0,
        feedback: ["No simulation data available"],
        peakLevels: [],
        troughLevels: [],
        toxicityRisk: 'high',
        efficacy: 'subtherapeutic'
      };
    }

    // Find peaks and troughs
    const peaks: number[] = [];
    const troughs: number[] = [];
    
    // Sample at dose intervals to find peaks and troughs
    for (let t = 0; t < 48; t += params.frequency) {
      // Peak: 1 hour after start of infusion
      const peakTime = t + 1;
      const peakPoint = data.find(d => Math.abs(d.time - peakTime) < 0.15);
      if (peakPoint) peaks.push(peakPoint.concentration);
      
      // Trough: just before next dose
      const troughTime = t + params.frequency - 0.1;
      const troughPoint = data.find(d => Math.abs(d.time - troughTime) < 0.15);
      if (troughPoint && t > 0) troughs.push(troughPoint.concentration);
    }

    // Evaluate therapeutic efficacy
    const avgPeak = peaks.reduce((a, b) => a + b, 0) / peaks.length;
    const avgTrough = troughs.reduce((a, b) => a + b, 0) / troughs.length;
    
    let efficacy: SimulationOutcome['efficacy'] = 'therapeutic';
    if (avgPeak < 5) efficacy = 'subtherapeutic';
    else if (avgPeak > 10) efficacy = 'supratherapeutic';
    
    // Evaluate toxicity risk
    let toxicityRisk: SimulationOutcome['toxicityRisk'] = 'low';
    if (avgTrough > 2) toxicityRisk = 'high';
    else if (avgTrough > 1) toxicityRisk = 'moderate';
    
    // Calculate score
    let score = 100;
    const feedback: string[] = [];
    
    // Peak evaluation
    if (avgPeak < 5) {
      score -= 30;
      feedback.push("Peak levels are subtherapeutic (<5 mg/L). Consider increasing the dose.");
    } else if (avgPeak > 10) {
      score -= 20;
      feedback.push("Peak levels are too high (>10 mg/L). Consider reducing the dose.");
    } else {
      feedback.push("Peak levels are within therapeutic range (5-10 mg/L).");
    }
    
    // Trough evaluation
    if (avgTrough > 2) {
      score -= 40;
      feedback.push("Trough levels are dangerously high (>2 mg/L), indicating high risk of nephrotoxicity and ototoxicity.");
    } else if (avgTrough > 1) {
      score -= 15;
      feedback.push("Trough levels are elevated (>1 mg/L). Consider extending the dosing interval.");
    } else {
      feedback.push("Trough levels are appropriately low (<1 mg/L), minimizing toxicity risk.");
    }
    
    // Special patient considerations
    if (patientData.labs.serumCreatinine > 2 && params.frequency < 12) {
      score -= 10;
      feedback.push("Patient has renal impairment - consider extending dosing interval beyond q8h.");
    }
    
    if (patientData.age > 70 && params.dosage > patientData.weight * 1.5) {
      score -= 10;
      feedback.push("Elderly patient - consider more conservative dosing.");
    }
    
    // Bonus for discovering hidden conditions
    if (insightsGained.length > 0) {
      score += 5;
      feedback.push("Good clinical assessment - you discovered important patient information through dialogue.");
    }
    
    score = Math.max(0, Math.min(100, score));
    
    return {
      success: score >= 70,
      score,
      feedback,
      peakLevels: peaks,
      troughLevels: troughs,
      toxicityRisk,
      efficacy
    };
  }, [params, insightsGained]);

  const handleSimulate = useCallback(() => {
    if (!patient) return;
    const data = generateChartData(params, patient);
    setChartData(data);
    setHasSimulated(true);
    
    // Evaluate the outcome
    const outcome = evaluateOutcome(data, patient);
    setSimulationOutcome(outcome);
  }, [params, patient, generateChartData, evaluateOutcome]);

  const handlePrescribe = () => {
    if (!simulationOutcome) return;
    setShowOutcome(true);
  };

  const handleParamChange = (field: keyof SimulationParams, value: string) => {
    const numericValue = value === '' ? 0 : parseFloat(value);
    if (!isNaN(numericValue) && numericValue >= 0) {
        setParams(prev => ({ ...prev, [field]: numericValue }));
    }
  };

  const handleInsightGained = (insight: string) => {
    setInsightsGained(prev => [...prev, insight]);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <GraduationCap className="w-10 h-10 text-indigo-600" />
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
              Clinical Gentamicin Dosing Simulator
            </h1>
          </div>
          <p className="text-md text-gray-600 mt-2 max-w-3xl mx-auto">
            Analyze the patient case, interview them to gather more information, determine the optimal dosing strategy, 
            and simulate the pharmacokinetic outcome. Your goal is to achieve therapeutic efficacy while minimizing toxicity risk.
          </p>
        </header>
        
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            {patient && (
              <div className="space-y-4">
                <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-800">Patient Case File</h2>
                    <button
                      onClick={handleNewPatient}
                      className="px-4 py-2 bg-gray-200 text-gray-700 text-sm font-semibold rounded-md hover:bg-gray-300 transition-colors"
                    >
                      New Patient
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Name</p>
                        <p className="font-semibold">{patient.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Age</p>
                        <p className="font-semibold">{patient.age} years</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Gender</p>
                        <p className="font-semibold">{patient.gender}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Weight</p>
                        <p className="font-semibold">{patient.weight} kg</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Height</p>
                        <p className="font-semibold">{patient.height} cm</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">BMI</p>
                        <p className="font-semibold">{(patient.weight / ((patient.height / 100) ** 2)).toFixed(1)}</p>
                      </div>
                    </div>
                    
                    <div className="border-t pt-4">
                      <p className="text-sm text-gray-500 mb-1">Serum Creatinine</p>
                      <p className="font-semibold text-lg">{patient.labs.serumCreatinine} mg/dL</p>
                    </div>
                    
                    <div className="border-t pt-4">
                      <p className="text-sm text-gray-500 mb-2">Clinical History</p>
                      <p className="text-gray-700">{patient.backstory}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-gray-500 mb-2">Presenting Symptoms</p>
                      <p className="text-gray-700">{patient.presentingSymptoms}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Clinical Actions</h3>
                  <div className="space-y-3">
                    <button
                      onClick={() => setShowDialogue(true)}
                      className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>Interview Patient</span>
                    </button>
                    
                    {insightsGained.length > 0 && (
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <p className="text-sm font-semibold text-blue-900 mb-1">Insights Gained:</p>
                        <ul className="text-sm text-blue-700 space-y-1">
                          {insightsGained.map((insight, index) => (
                            <li key={index}>• {insight}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="lg:col-span-3">
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <FlaskConical className="w-6 h-6 mr-2 text-indigo-600" />
                Pharmacokinetic Simulation
              </h2>
              
              <div className="w-full h-80 sm:h-96 mb-6">
                <SimulationChart data={chartData} />
              </div>

              <Controls 
                params={params}
                onParamChange={handleParamChange}
                onSimulate={handleSimulate}
              />
              
              {hasSimulated && simulationOutcome && (
                <div className="mt-6 space-y-4">
                  <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">Quick Assessment</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Efficacy: </span>
                        <span className={`font-semibold ${
                          simulationOutcome.efficacy === 'therapeutic' ? 'text-green-600' : 
                          simulationOutcome.efficacy === 'subtherapeutic' ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {simulationOutcome.efficacy}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Toxicity Risk: </span>
                        <span className={`font-semibold ${
                          simulationOutcome.toxicityRisk === 'low' ? 'text-green-600' : 
                          simulationOutcome.toxicityRisk === 'moderate' ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {simulationOutcome.toxicityRisk}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={handlePrescribe}
                    className="w-full px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Stethoscope className="w-5 h-5" />
                    <span>Finalize Prescription & See Outcome</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {showDialogue && patient && (
          <PatientDialogue
            patient={patient}
            onClose={() => setShowDialogue(false)}
            onInsightGained={handleInsightGained}
          />
        )}
        
        {showOutcome && simulationOutcome && (
          <OutcomeEvaluation
            outcome={simulationOutcome}
            onClose={() => setShowOutcome(false)}
            onRetry={() => {
              setShowOutcome(false);
              setChartData([]);
              setHasSimulated(false);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default App;