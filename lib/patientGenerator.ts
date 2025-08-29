import { Patient } from '../types.ts';

const firstNames = ["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda"];
const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis"];

const randomElement = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number, decimals: number): number => {
    const str = (Math.random() * (max - min) + min).toFixed(decimals);
    return parseFloat(str);
};

// Simplified Cockcroft-Gault for half-life estimation
const calculateHalfLife = (age: number, weight: number, serumCreatinine: number, gender: 'Male' | 'Female'): number => {
    if (serumCreatinine <= 0) return 3; // Avoid division by zero, return a normal-ish value
    
    // Estimate Creatinine Clearance (CrCl) in mL/min
    let crCl = ((140 - age) * weight) / (72 * serumCreatinine);
    if (gender === 'Female') {
        crCl *= 0.85;
    }
    
    crCl = Math.max(5, crCl); // Floor CrCl to avoid extreme values

    // Estimate elimination rate constant (ke) from CrCl
    const ke = 0.00293 * crCl + 0.014;

    // Half-life (t1/2) = 0.693 / ke
    const halfLife = 0.693 / ke;

    return parseFloat(halfLife.toFixed(1));
};

const patientArchetypes = [
    {
        name: 'Young & Healthy',
        age: () => randomInt(20, 40),
        weight: () => randomInt(60, 85),
        serumCreatinine: () => randomFloat(0.7, 1.1, 2),
        backstory: () => "Patient is a healthy individual with no significant past medical history.",
        symptoms: () => "Presents with fever and flank pain, suggestive of pyelonephritis."
    },
    {
        name: 'Elderly Patient',
        age: () => randomInt(70, 90),
        weight: () => randomInt(50, 75),
        serumCreatinine: () => randomFloat(1.1, 1.5, 2),
        backstory: () => "Patient has a history of hypertension and type 2 diabetes, managed with medication.",
        symptoms: () => "Admitted from a nursing home with confusion, fever, and leukocytosis, suspected urosepsis."
    },
    {
        name: 'Patient with Renal Impairment',
        age: () => randomInt(55, 75),
        weight: () => randomInt(65, 90),
        serumCreatinine: () => randomFloat(2.0, 4.5, 2),
        backstory: () => "Patient has known Stage 3 Chronic Kidney Disease (CKD) secondary to long-standing diabetes.",
        symptoms: () => "Presents with signs of a severe skin and soft tissue infection on the lower leg."
    },
     {
        name: 'Obese Patient',
        age: () => randomInt(40, 60),
        weight: () => randomInt(110, 140),
        serumCreatinine: () => randomFloat(1.0, 1.4, 2),
        backstory: () => "Patient has a history of obesity (BMI > 35) and sleep apnea.",
        symptoms: () => "Presents with post-operative fever and wound infection following abdominal surgery."
    }
];


export const generatePatient = (): Patient => {
    const archetype = randomElement(patientArchetypes);
    
    const patient: Omit<Patient, 'trueHalfLife'> = {
        name: `${randomElement(firstNames)} ${randomElement(lastNames)}`,
        age: archetype.age(),
        gender: randomElement(['Male', 'Female']),
        weight: archetype.weight(),
        height: randomInt(155, 190),
        labs: {
            serumCreatinine: archetype.serumCreatinine()
        },
        backstory: archetype.backstory(),
        presentingSymptoms: archetype.symptoms()
    };
    
    const trueHalfLife = calculateHalfLife(patient.age, patient.weight, patient.labs.serumCreatinine, patient.gender);

    return { ...patient, trueHalfLife };
};