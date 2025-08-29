export interface ChartDataPoint {
  time: number;
  concentration: number;
}

export interface SimulationParams {
  dosage: number;
  frequency: number;
  halfLife: number;
  infusionTime: number; // in minutes
}

export interface Patient {
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  weight: number; // in kg
  height: number; // in cm
  backstory: string;
  presentingSymptoms: string;
  labs: {
    serumCreatinine: number; // mg/dL
  };
  trueHalfLife: number;
}
