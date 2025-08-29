import { Patient } from '../types';

const firstNames = ["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "David", "Susan"];
const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Wilson", "Martinez"];

const randomElement = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number, decimals: number): number => {
    const str = (Math.random() * (max - min) + min).toFixed(decimals);
    return parseFloat(str);
};

// Medication lists for random selection
const commonMedications = [
  "Lisinopril 10mg daily",
  "Metformin 500mg BID",
  "Amlodipine 5mg daily",
  "Atorvastatin 20mg daily",
  "Metoprolol 25mg BID",
  "Furosemide 20mg daily",
  "Aspirin 81mg daily",
  "Warfarin 5mg daily",
  "Omeprazole 20mg daily",
  "Insulin glargine 20 units QHS"
];

const commonAllergies = [
  "Penicillin (rash)",
  "Sulfa drugs (anaphylaxis)",
  "Morphine (itching)",
  "Codeine (nausea)",
  "NSAIDs (GI upset)",
  "Latex (hives)",
  "Contrast dye (mild reaction)"
];

const hiddenConditionsList = [
  "Mild hearing loss in left ear",
  "Previous gentamicin toxicity (5 years ago)",
  "Undiagnosed early-stage kidney disease",
  "Occasional tinnitus",
  "Family history of aminoglycoside-induced deafness",
  "Recent NSAIDs use (not documented)",
  "Dehydration from poor oral intake"
];

// Simplified Cockcroft-Gault for half-life estimation
const calculateHalfLife = (age: number, weight: number, serumCreatinine: number, gender: 'Male' | 'Female'): number => {
    if (serumCreatinine <= 0) return 3;
    
    let crCl = ((140 - age) * weight) / (72 * serumCreatinine);
    if (gender === 'Female') {
        crCl *= 0.85;
    }
    
    crCl = Math.max(5, crCl);
    const ke = 0.00293 * crCl + 0.014;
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
        symptoms: () => "Presents with fever and flank pain, suggestive of pyelonephritis.",
        hiddenConditions: () => Math.random() > 0.7 ? [randomElement(hiddenConditionsList)] : [],
        allergies: () => Math.random() > 0.8 ? [randomElement(commonAllergies)] : [],
        medications: () => []
    },
    {
        name: 'Elderly Patient',
        age: () => randomInt(70, 90),
        weight: () => randomInt(50, 75),
        serumCreatinine: () => randomFloat(1.1, 1.5, 2),
        backstory: () => "Patient has a history of hypertension and type 2 diabetes, managed with medication.",
        symptoms: () => "Admitted from a nursing home with confusion, fever, and leukocytosis, suspected urosepsis.",
        hiddenConditions: () => {
            const conditions = [];
            if (Math.random() > 0.5) conditions.push("Mild hearing loss in left ear");
            if (Math.random() > 0.6) conditions.push("Dehydration from poor oral intake");
            return conditions;
        },
        allergies: () => Math.random() > 0.5 ? [randomElement(commonAllergies)] : [],
        medications: () => {
            const meds = ["Metformin 500mg BID", "Lisinopril 10mg daily"];
            if (Math.random() > 0.5) meds.push("Furosemide 20mg daily");
            return meds;
        }
    },
    {
        name: 'Patient with Renal Impairment',
        age: () => randomInt(55, 75),
        weight: () => randomInt(65, 90),
        serumCreatinine: () => randomFloat(2.0, 4.5, 2),
        backstory: () => "Patient has known Stage 3 Chronic Kidney Disease (CKD) secondary to long-standing diabetes.",
        symptoms: () => "Presents with signs of a severe skin and soft tissue infection on the lower leg.",
        hiddenConditions: () => {
            const conditions = ["Worsening kidney function not yet reflected in labs"];
            if (Math.random() > 0.5) conditions.push("Recent NSAIDs use (not documented)");
            return conditions;
        },
        allergies: () => Math.random() > 0.4 ? ["Penicillin (rash)"] : [],
        medications: () => [
            "Insulin glargine 20 units QHS",
            "Amlodipine 5mg daily",
            "Atorvastatin 20mg daily",
            "Aspirin 81mg daily"
        ]
    },
    {
        name: 'Obese Patient',
        age: () => randomInt(40, 60),
        weight: () => randomInt(110, 140),
        serumCreatinine: () => randomFloat(1.0, 1.4, 2),
        backstory: () => "Patient has a history of obesity (BMI > 35) and sleep apnea.",
        symptoms: () => "Presents with post-operative fever and wound infection following abdominal surgery.",
        hiddenConditions: () => Math.random() > 0.6 ? ["Undiagnosed early-stage kidney disease"] : [],
        allergies: () => Math.random() > 0.7 ? [randomElement(commonAllergies)] : [],
        medications: () => {
            const meds = ["Metformin 500mg BID"];
            if (Math.random() > 0.5) meds.push("Metoprolol 25mg BID");
            return meds;
        }
    },
    {
        name: 'Critical Care Patient',
        age: () => randomInt(45, 70),
        weight: () => randomInt(70, 95),
        serumCreatinine: () => randomFloat(1.5, 2.5, 2),
        backstory: () => "Patient is in ICU following emergency surgery for perforated bowel.",
        symptoms: () => "Septic shock with multi-organ involvement, requiring vasopressor support.",
        hiddenConditions: () => [
            "Acute kidney injury developing",
            "Previous gentamicin toxicity (5 years ago)"
        ],
        allergies: () => ["Sulfa drugs (anaphylaxis)"],
        medications: () => [
            "Norepinephrine infusion",
            "Propofol infusion",
            "Fentanyl infusion",
            "Pantoprazole 40mg IV daily"
        ]
    }
];

export const generateEnhancedPatient = (): Patient => {
    const archetype = randomElement(patientArchetypes);
    
    const gender = randomElement(['Male', 'Female'] as const);
    const age = archetype.age();
    const weight = archetype.weight();
    const serumCreatinine = archetype.serumCreatinine();
    
    const patient: Patient = {
        name: `${randomElement(firstNames)} ${randomElement(lastNames)}`,
        age,
        gender,
        weight,
        height: randomInt(155, 190),
        labs: {
            serumCreatinine
        },
        backstory: archetype.backstory(),
        presentingSymptoms: archetype.symptoms(),
        trueHalfLife: calculateHalfLife(age, weight, serumCreatinine, gender),
        hiddenConditions: archetype.hiddenConditions(),
        allergies: archetype.allergies(),
        currentMedications: archetype.medications()
    };
    
    return patient;
};