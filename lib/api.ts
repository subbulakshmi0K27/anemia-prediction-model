export interface PredictionFormData {
  gender: string;
  hemoglobin: string | number;
  mch: string | number;
  mchc: string | number;
  mcv: string | number;
  name?: string;
  age: string | number;
  rbcCount: string | number;
  hct: string | number;
  serumIron: string | number;
  tibc: string | number;
  transferrinSat: string | number;
  ferritin: string | number;
  reticulocyteCount: string | number;
  vitaminB12: string | number;
  folate: string | number;
  ironIntake: string;
  symptoms: string;
  medicalHistory: string;
  physicalActivity: string;
}

export async function submitPredictionForm(data: PredictionFormData) {
  const response = await fetch('/api/predict', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to submit prediction form');
  }

  return response.json();
}
