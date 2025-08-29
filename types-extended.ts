export interface DialogueMessage {
  role: 'student' | 'patient' | 'system';
  content: string;
  timestamp: Date;
}

export interface SimulationOutcome {
  success: boolean;
  score: number;
  feedback: string[];
  peakLevels: number[];
  troughLevels: number[];
  toxicityRisk: 'low' | 'moderate' | 'high';
  efficacy: 'subtherapeutic' | 'therapeutic' | 'supratherapeutic';
}