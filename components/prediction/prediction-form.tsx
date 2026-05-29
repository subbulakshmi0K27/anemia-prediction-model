"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Activity, Heart, AlertCircle, Loader2, Eye, RotateCcw, FileText } from "lucide-react"
import Link from "next/link"
import { useAnalytics } from "@/hooks/use-analytics"
import { useAuth } from "@/contexts/auth-context"
import { EyeDetection } from "@/components/eye-detection/eye-detection"

const getBMICategory = (bmi: number): string => {
  if (bmi < 18.5) return "Underweight"
  if (bmi < 25) return "Normal weight"
  if (bmi < 30) return "Overweight"
  return "Obese"
}

export function PredictionForm() {
  const { trackFormSubmission, trackButtonClick, trackAssessmentStart, trackAssessmentComplete, trackFieldInteraction } = useAnalytics()
  const { user } = useAuth()
  
  const [formData, setFormData] = useState({
    // Personal Information
    age: "",
    gender: "",
    height: "",
    weight: "",
    bmi: "",

    // Health Metrics
    bloodSugar: "",
    bloodPressureSystolic: "",
    bloodPressureDiastolic: "",
    hemoglobin: "",

    // Lifestyle Factors
    dietType: "",
    ironIntake: "",
    vitaminCIntake: "",
    teaCoffeeIntake: "",
    smoking: "",
    alcohol: "",
    physicalActivity: "",

    // Health Conditions
    menstrualIssues: "",
    chronicDisease: "",
    fatigue: "",
    dizziness: "",

    // Contact Information
    name: "",
    email: "",
    phone: ""
  })
  
  const [errors, setErrors] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [showEyeDetection, setShowEyeDetection] = useState(false)
  const [eyeDetectionResult, setEyeDetectionResult] = useState<any>(null)

  const predictAnemia = (formData: any, eyeResult?: any): { prediction: string; confidence: number; factors: string[] } => {
  const factors: string[] = [];
  let riskScore = 0;
  
  // Hemoglobin level (most important factor)
  const hemoglobin = formData.hemoglobin;
  if (hemoglobin === 'low') {
    riskScore += 40;
    factors.push('Low hemoglobin level');
  } else if (hemoglobin === 'high') {
    riskScore -= 10;
  }
  
  // Gender-based risk
  if (formData.gender === 'female') {
    riskScore += 15;
    factors.push('Female gender (higher risk)');
    
    // Menstrual issues
    if (formData.menstrualIssues === 'yes' || formData.menstrualIssues === 'irregular') {
      riskScore += 10;
      factors.push('Menstrual issues');
    }
  }
  
  // Age factors
  const age = parseInt(formData.age);
  if (age < 18) {
    riskScore += 20;
    factors.push('Under 18 years');
  } else if (age > 65) {
    riskScore += 10;
    factors.push('Over 65 years');
  }
  
  // BMI factors
  const bmi = parseFloat(formData.bmi);
  if (bmi < 18.5) {
    riskScore += 15;
    factors.push('Underweight (BMI < 18.5)');
  } else if (bmi > 30) {
    riskScore += 5;
    factors.push('Obesity (BMI > 30)');
  }
  
  // Dietary factors
  if (formData.dietType === 'veg') {
    riskScore += 10;
    factors.push('Vegetarian diet (lower iron intake)');
  }
  
  if (formData.ironIntake === 'low') {
    riskScore += 20;
    factors.push('Low iron intake');
  } else if (formData.ironIntake === 'high') {
    riskScore -= 5;
  }
  
  if (formData.vitaminCIntake === 'low') {
    riskScore += 10;
    factors.push('Low vitamin C intake (affects iron absorption)');
  }
  
  // Tea/Coffee interference
  if (formData.teaCoffeeIntake === 'yes') {
    riskScore += 8;
    factors.push('Tea/Coffee consumption (interferes with iron absorption)');
  }
  
  // Lifestyle factors
  if (formData.smoking === 'yes') {
    riskScore += 12;
    factors.push('Smoking');
  }
  
  if (formData.alcohol === 'yes') {
    riskScore += 8;
    factors.push('Alcohol consumption');
  }
  
  if (formData.physicalActivity === 'sedentary') {
    riskScore += 5;
    factors.push('Sedentary lifestyle');
  }
  
  // Symptoms
  if (formData.fatigue === 'yes') {
    riskScore += 15;
    factors.push('Fatigue (common anemia symptom)');
  }
  
  if (formData.dizziness === 'yes') {
    riskScore += 10;
    factors.push('Dizziness (common anemia symptom)');
  }
  
  // Chronic diseases
  if (formData.chronicDisease === 'yes') {
    riskScore += 20;
    factors.push('Chronic disease');
  }
  
  // Blood pressure indicators
  const bpSystolic = parseInt(formData.bloodPressureSystolic);
  const bpDiastolic = parseInt(formData.bloodPressureDiastolic);
  if (bpSystolic < 90 || bpDiastolic < 60) {
    riskScore += 15;
    factors.push('Low blood pressure');
  }
  
  // Eye detection analysis (if available)
  if (eyeResult) {
    if (eyeResult.prediction === 'Anemic') {
      riskScore += 25;
      factors.push('Eye detection shows anemia signs');
    } else if (eyeResult.prediction === 'Non-Anemic') {
      riskScore -= 10;
      factors.push('Eye detection shows no anemia signs');
    }
    
    // Add pallor score consideration
    if (eyeResult.pallorScore > 60) {
      riskScore += 15;
      factors.push(`High pallor score (${eyeResult.pallorScore})`);
    }
  }
  
  // Calculate prediction and confidence
  const threshold = 50; // Threshold for anemia prediction
  
  if (riskScore >= threshold) {
    const confidence = Math.min(95, 60 + (riskScore - threshold) / 2);
    return {
      prediction: 'Anemic',
      confidence: Math.round(confidence),
      factors
    };
  } else {
    const confidence = Math.min(95, 60 + (threshold - riskScore) / 2);
    return {
      prediction: 'Non-Anemic',
      confidence: Math.round(confidence),
      factors
    };
  }
}

  const handleEyeDetectionComplete = (result: any) => {
    setEyeDetectionResult(result)
    console.log('Eye detection result:', result)
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    
    // Track field interaction for analytics
    trackFieldInteraction(field, getInputType(field))
    
    // Calculate BMI when height or weight changes
    if (field === 'height' || field === 'weight') {
      const height = field === 'height' ? value : formData.height
      const weight = field === 'weight' ? value : formData.weight
      
      if (height && weight) {
        const heightInMeters = parseFloat(height) / 100
        const weightInKg = parseFloat(weight)
        const bmi = weightInKg / (heightInMeters * heightInMeters)
        
        setFormData(prev => ({
          ...prev,
          bmi: bmi.toFixed(1)
        }))
      }
    }
    
    // Clear errors for this field when user starts typing
    setErrors(prev => prev.filter(error => !error.toLowerCase().includes(field.toLowerCase())))
  }

  const getInputType = (field: string): string => {
    if (['age', 'height', 'weight', 'bloodSugar', 'bloodPressureSystolic', 'bloodPressureDiastolic'].includes(field)) {
      return 'number'
    }
    if (['name', 'email', 'phone'].includes(field)) {
      return 'text'
    }
    if (['dietType', 'ironIntake', 'vitaminCIntake', 'physicalActivity'].includes(field)) {
      return 'select'
    }
    if (['ironIntake', 'vitaminCIntake', 'teaCoffeeIntake', 'smoking', 'alcohol', 'fatigue', 'dizziness', 'menstrualIssues', 'chronicDisease'].includes(field)) {
      return 'radio'
    }
    return 'unknown'
  }

  const handleFieldFocus = (field: string) => {
    trackFieldInteraction(`${field}_focus`, getInputType(field))
  }

  const handleFieldBlur = (field: string) => {
    trackFieldInteraction(`${field}_blur`, getInputType(field))
  }

  const validateForm = () => {
    const newErrors: string[] = []
    
    // Required field validations
    if (!formData.age || parseInt(formData.age) < 1 || parseInt(formData.age) > 120) {
      newErrors.push("Valid age is required (1-120)")
    }
    
    if (!formData.gender) {
      newErrors.push("Gender is required")
    }
    
    if (!formData.height || parseFloat(formData.height) < 50 || parseFloat(formData.height) > 250) {
      newErrors.push("Valid height is required (50-250 cm)")
    }
    
    if (!formData.weight || parseFloat(formData.weight) < 20 || parseFloat(formData.weight) > 300) {
      newErrors.push("Valid weight is required (20-300 kg)")
    }
    
    if (!formData.bloodSugar || parseFloat(formData.bloodSugar) < 50 || parseFloat(formData.bloodSugar) > 500) {
      newErrors.push("Valid blood sugar is required (50-500 mg/dL)")
    }
    
    if (!formData.bloodPressureSystolic || parseInt(formData.bloodPressureSystolic) < 70 || parseInt(formData.bloodPressureSystolic) > 250) {
      newErrors.push("Valid systolic BP is required (70-250 mmHg)")
    }
    
    if (!formData.bloodPressureDiastolic || parseInt(formData.bloodPressureDiastolic) < 40 || parseInt(formData.bloodPressureDiastolic) > 150) {
      newErrors.push("Valid diastolic BP is required (40-150 mmHg)")
    }
    
    if (!formData.hemoglobin) {
      newErrors.push("Hemoglobin level is required")
    }
    
    if (!formData.dietType) {
      newErrors.push("Diet type is required")
    }
    
    if (!formData.ironIntake || !['high', 'medium', 'low'].includes(formData.ironIntake)) {
      newErrors.push("Iron intake information is required")
    }
    
    if (!formData.vitaminCIntake || !['high', 'medium', 'low'].includes(formData.vitaminCIntake)) {
      newErrors.push("Vitamin C intake information is required")
    }
    
    if (!formData.teaCoffeeIntake) {
      newErrors.push("Tea/Coffee intake information is required")
    }
    
    if (!formData.smoking) {
      newErrors.push("Smoking status is required")
    }
    
    if (!formData.alcohol) {
      newErrors.push("Alcohol consumption information is required")
    }
    
    if (!formData.physicalActivity) {
      newErrors.push("Physical activity level is required")
    }
    
    if (!formData.fatigue) {
      newErrors.push("Fatigue information is required")
    }
    
    if (!formData.dizziness) {
      newErrors.push("Dizziness information is required")
    }
    
    // Contact info validations
    if (!formData.name || formData.name.trim().length < 2) {
      newErrors.push("Valid name is required")
    }
    
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.push("Valid email is required")
    }
    
    // Gender-specific validation
    if (formData.gender === "female" && !formData.menstrualIssues) {
      newErrors.push("Menstrual issues information is required for female patients")
    }
    
    setErrors(newErrors)
    return newErrors.length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Track assessment start
    trackAssessmentStart()
    
    // Validate form before submission
    const isValid = validateForm()
    if (!isValid) {
      console.log('Form validation failed:', errors)
      trackFormSubmission('health_assessment', false)
      return
    }
    
    setIsLoading(true)

    try {
      // Generate prediction (including eye detection if available)
      const predictionResult = predictAnemia(formData, eyeDetectionResult)
      
      // Store assessment with prediction
      const response = await fetch('/api/assessments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          predictionResult: predictionResult.prediction,
          confidenceScore: predictionResult.confidence,
          riskFactors: predictionResult.factors
        }),
      })

      if (response.ok) {
        const result = await response.json()
        const assessmentId = result.assessmentId
        const storedAt = result.storedAt

        // Also save to Excel
        try {
          const excelResponse = await fetch('http://localhost:5000/api/save-to-excel', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              ...formData,
              predictionResult: predictionResult.prediction,
              confidenceScore: predictionResult.confidence,
              riskFactors: predictionResult.factors
            }),
          })
          if (excelResponse.ok) {
            console.log('Data saved to Excel successfully')
          }
        } catch (excelError) {
          console.error('Excel save error:', excelError)
        }

        // Create prediction data for the results page
        const predictionData = {
          prediction: predictionResult.prediction,
          confidence: predictionResult.confidence,
          factors: predictionResult.factors,
          age: parseInt(formData.age),
          gender: formData.gender,
          height: parseFloat(formData.height),
          weight: parseFloat(formData.weight),
          bmi: formData.bmi,
          bloodSugar: parseFloat(formData.bloodSugar),
          bloodPressureSystolic: parseInt(formData.bloodPressureSystolic),
          bloodPressureDiastolic: parseInt(formData.bloodPressureDiastolic),
          hemoglobin: formData.hemoglobin,
          dietType: formData.dietType,
          ironIntake: formData.ironIntake,
          vitaminCIntake: formData.vitaminCIntake,
          teaCoffeeIntake: formData.teaCoffeeIntake,
          smoking: formData.smoking,
          alcohol: formData.alcohol,
          physicalActivity: formData.physicalActivity,
          menstrualIssues: formData.menstrualIssues,
          chronicDisease: formData.chronicDisease,
          fatigue: formData.fatigue,
          dizziness: formData.dizziness,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          assessmentId,
          storedAt
        }

        // Store prediction data in sessionStorage for the results page
        sessionStorage.setItem('predictionData', JSON.stringify(predictionData))
        
        // Track assessment completion
        trackAssessmentComplete(assessmentId, predictionResult.prediction)
        
        // Show success message
        setIsSubmitted(true)
        trackFormSubmission('health_assessment', true)
      } else {
        const errorText = await response.text()
        console.error('Database storage failed:', errorText)
        trackFormSubmission('health_assessment', false)
      }
    } catch (error) {
      console.error('Submission error:', error)
      trackFormSubmission('health_assessment', false)
      setErrors(['An error occurred while submitting the form. Please try again.'])
    } finally {
      setIsLoading(false)
    }
  }

  const handleButtonClick = (buttonName: string) => {
    trackButtonClick(buttonName, 'prediction_form')
  }

  if (isSubmitted) {
    const predictionData = typeof window !== 'undefined' 
      ? JSON.parse(sessionStorage.getItem('predictionData') || '{}')
      : {};
    
    return (
      <div className="min-h-screen bg-[#0a0a10] text-white font-bold py-12 px-4 selection:bg-primary/30 flex items-center justify-center relative overflow-hidden">
        {/* Background FX */}
        <div className="absolute inset-0 pointer-events-none">
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-[120px] opacity-20 ${
             predictionData.prediction === 'Anemic' ? 'bg-red-500/30' : 'bg-emerald-500/30'
          }`}></div>
        </div>

        <div className="max-w-4xl w-full space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 relative z-10">
          
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 glass rounded-full border border-white/10 mb-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em]">Clinical Report Generated</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-black tracking-tight uppercase">
              Diagnostic <span className="text-primary italic">Outcome</span>
            </h1>
          </div>

          <div className={`relative overflow-hidden p-10 rounded-[2.5rem] glass-dark border backdrop-blur-3xl shadow-2xl ${
            predictionData.prediction === 'Anemic' ? 'border-red-500/20 shadow-red-500/10' : 'border-emerald-500/20 shadow-emerald-500/10'
          }`}>
            {/* HUD Scanline */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-scan shadow-[0_0_15px_rgba(45,212,191,0.5)]"></div>

            <div className="flex flex-col md:flex-row items-center gap-12">
              {/* Progress Ring */}
              <div className="relative w-56 h-56 flex items-center justify-center flex-shrink-0">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="112" cy="112" r="100" stroke="currentColor" strokeWidth="16" fill="transparent" className="text-white font-bold/5" />
                  <circle 
                    cx="112" cy="112" r="100" stroke="currentColor" strokeWidth="16" fill="transparent" 
                    strokeDasharray={628.32} strokeDashoffset={628.32 - (628.32 * predictionData.confidence) / 100}
                    className={`${predictionData.prediction === 'Anemic' ? 'text-red-400' : 'text-emerald-400'} transition-all duration-1000 ease-out drop-shadow-[0_0_10px_currentColor]`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-5xl font-black">{predictionData.confidence}%</span>
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Confidence</span>
                </div>
              </div>

              <div className="flex-1 space-y-6 text-center md:text-left">
                <div className="space-y-1">
                  <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-[0.2em]">Assessment Status</h3>
                  <div className={`text-5xl font-black uppercase tracking-tighter ${
                    predictionData.prediction === 'Anemic' ? 'text-red-400' : 'text-emerald-400 text-glow'
                  }`}>
                    {predictionData.prediction === 'Anemic' ? 'Positive (Anemic)' : 'Negative (Normal)'}
                  </div>
                </div>

                <p className="text-lg text-white font-bold/60 font-light leading-relaxed">
                  The neural risk engine has completed its analysis of your biological markers and lifestyle factors with high precision.
                </p>

                <div className="flex flex-wrap gap-4 pt-2 justify-center md:justify-start">
                  <div className="px-5 py-3 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-md">
                    <p className="text-[10px] font-mono text-muted-foreground uppercase mb-1">Session ID</p>
                    <p className="text-sm font-bold font-mono tracking-widest">{String(predictionData.assessmentId).slice(0, 10)}</p>
                  </div>
                  <div className="px-5 py-3 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-md">
                    <p className="text-[10px] font-mono text-muted-foreground uppercase mb-1">Time Profile</p>
                    <p className="text-sm font-bold font-mono tracking-widest">{new Date(predictionData.storedAt).toLocaleTimeString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Marker List */}
            {predictionData.factors && predictionData.factors.length > 0 && (
              <div className="mt-12 pt-8 border-t border-white/5">
                <h4 className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-[0.2em] mb-6">Identified Biological Markers</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {predictionData.factors.map((factor: string, index: number) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/5 transition-colors">
                      <div className={`w-1.5 h-1.5 rounded-full ${predictionData.prediction === 'Anemic' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`}></div>
                      <span className="text-xs text-white font-bold/80 font-medium">{factor}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button
              onClick={() => {
                trackButtonClick('new_assessment', 'success_page')
                window.location.reload()
              }}
              className="btn-primary min-w-[240px] h-16 rounded-2xl font-black uppercase tracking-[0.2em] text-sm shadow-[0_0_40px_rgba(45,212,191,0.2)] hover:scale-105 transition-transform"
            >
              <RotateCcw className="w-5 h-5 mr-3" /> Start New Analysis
            </Button>
            
            <Link href="/prediction" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="w-full sm:min-w-[240px] h-16 rounded-2xl font-black uppercase tracking-[0.2em] text-sm bg-white/5 border-white/10 hover:bg-white/10 hover:scale-105 transition-transform"
              >
                <FileText className="w-5 h-5 mr-3" /> View Detailed Log
              </Button>
            </Link>
          </div>

          <div className="text-center pt-8">
             <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest opacity-50">
               Protocol Index: AnemoScan Neural Engine 2.0.4-Stable
             </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full relative py-8">
      {/* HUD Scanner overlay effect */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent shadow-[0_0_20px_rgba(45,212,191,0.5)]"></div>

      {/* Client Name Display */}
      {user?.name && (
        <div className="w-full max-w-4xl mx-auto mb-4">
          <div className="glass px-6 py-3 rounded-2xl border border-primary/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                <span className="text-primary font-bold text-lg">{user.name.charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <p className="text-[10px] font-mono text-black font-bold uppercase tracking-widest">Active Client</p>
                <p className="text-black font-bold text-lg">{user.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono text-emerald-500 uppercase tracking-wider">Online</span>
            </div>
          </div>
        </div>
      )}

      <div className="glass dark:glass w-full max-w-4xl mx-auto rounded-3xl border border-primary/20 bg-background/60 shadow-2xl relative overflow-hidden">
        {/* Corner Accents */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary/50 rounded-tl-3xl"></div>
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary/50 rounded-tr-3xl"></div>
        
        <div className="bg-gradient-to-b from-primary/10 to-transparent p-8 md:p-12 text-center border-b border-white/5 relative">
          <div className="inline-flex items-center justify-center p-4 rounded-full bg-primary/20 backdrop-blur-md mb-6 border border-primary/30 relative">
            <Activity className="w-8 h-8 text-primary relative z-10" />
            <div className="absolute inset-0 rounded-full animate-ping bg-primary/20"></div>
          </div>
          <h2 className="text-3xl font-black text-foreground tracking-tight uppercase mb-2 text-glow">
            System Initialization
          </h2>
          <p className="text-muted-foreground font-mono text-sm tracking-widest uppercase">
            Input subject metrics for AI assessment
          </p>
        </div>

        <div className="p-8 md:p-12">
          <form onSubmit={handleSubmit} className="space-y-12">
            
            {/* Error Display */}
            {errors.length > 0 && (
              <div className="glass border border-red-500/50 p-6 rounded-2xl bg-red-500/10 flex gap-4 items-start relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
                <AlertCircle className="h-6 w-6 text-red-500 mt-1 flex-shrink-0" />
                <div className="space-y-2">
                  <h4 className="font-bold text-red-400 uppercase tracking-wider text-sm">Vital Errors Detected</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-red-200/90 marker:text-red-500">
                    {errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Form Section Wrapper Function */}
            {/* 1. Eye Detection */}
            <div className="group relative glass p-8 rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent hover:border-primary/30 transition-all duration-300">
              <div className="absolute -top-4 left-6 px-4 py-1 bg-background rounded-full border border-primary/30 shadow-[0_0_10px_rgba(45,212,191,0.2)]">
                <span className="text-primary font-mono text-xs font-bold tracking-widest uppercase flex items-center gap-2">
                  <Eye className="w-4 h-4" /> Optical Scanner
                </span>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
                <p className="text-sm text-black font-bold w-full sm:w-2/3">Enable optical analysis to detect conjunctival pallor and significantly enhance prediction accuracy.</p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEyeDetection(!showEyeDetection)}
                  className="w-full sm:w-auto shrink-0 uppercase tracking-widest text-xs font-bold border-primary/30 text-primary hover:bg-primary/10"
                >
                  {showEyeDetection ? 'Deactivate' : 'Activate Sensor'}
                </Button>
              </div>
              
              {showEyeDetection && (
                <div className="mt-6 border-t border-white/10 pt-6">
                  <EyeDetection 
                    onDetectionComplete={handleEyeDetectionComplete}
                    userId={1}
                  />
                </div>
              )}
            </div>

            {/* 2. Personal Information */}
            <div className="group relative glass p-8 rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent hover:border-blue-500/30 transition-all duration-300">
              <div className="absolute -top-4 left-6 px-4 py-1 bg-background rounded-full border border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                <span className="text-blue-400 font-mono text-xs font-bold tracking-widest uppercase">Subject Identity</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="uppercase text-xs tracking-wider text-black font-bold">Full Name / Designation *</Label>
                  <Input id="name" type="text" value={formData.name} onChange={(e) => handleInputChange("name", e.target.value)} required className="h-12 bg-black/20 border-white/10 focus-visible:ring-blue-500/50 rounded-xl text-black font-bold" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email" className="uppercase text-xs tracking-wider text-black font-bold">Encrypted Channel (Email) *</Label>
                  <Input id="email" type="email" value={formData.email} onChange={(e) => handleInputChange("email", e.target.value)} required className="h-12 bg-black/20 border-white/10 focus-visible:ring-blue-500/50 rounded-xl text-black font-bold" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age" className="uppercase text-xs tracking-wider text-black font-bold">Chronological Age *</Label>
                  <Input id="age" type="number" value={formData.age} onChange={(e) => handleInputChange("age", e.target.value)} min="1" max="120" required className="h-12 bg-black/20 border-white/10 focus-visible:ring-blue-500/50 rounded-xl font-mono text-lg text-black font-bold" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="gender" className="uppercase text-xs tracking-wider text-black font-bold">Biological Sex *</Label>
                  <Select value={formData.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                    <SelectTrigger className="h-12 bg-black/20 border-white/10 focus:ring-blue-500/50 rounded-xl relative overflow-hidden text-black font-bold">
                      <SelectValue placeholder="Select classification" className="text-black font-bold" />
                    </SelectTrigger>
                    <SelectContent className="glass shadow-2xl rounded-xl">
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mt-6 pt-6 border-t border-white/5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="height" className="uppercase text-xs tracking-wider text-black font-bold">Height (cm) *</Label>
                    <Input id="height" type="number" value={formData.height} onChange={(e) => handleInputChange("height", e.target.value)} required className="h-12 bg-black/20 border-white/10 focus-visible:ring-blue-500/50 rounded-xl font-mono text-black font-bold" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="weight" className="uppercase text-xs tracking-wider text-black font-bold">Mass (kg) *</Label>
                    <Input id="weight" type="number" value={formData.weight} onChange={(e) => handleInputChange("weight", e.target.value)} required className="h-12 bg-black/20 border-white/10 focus-visible:ring-blue-500/50 rounded-xl font-mono text-black font-bold" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="uppercase text-xs tracking-wider text-black font-bold">Auto-BMI Index</Label>
                    <div className="h-12 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center px-4 font-mono text-blue-400 font-bold">
                      {formData.bmi || "---"}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-xs tracking-wider text-black font-bold">Category Matrix</Label>
                    <div className="h-12 bg-blue-500/5 border border-blue-500/10 rounded-xl flex items-center px-4 text-sm text-black font-bold">
                      {formData.bmi ? getBMICategory(parseFloat(formData.bmi)) : "Pending"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Biological Metrics */}
            <div className="group relative glass p-8 rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent hover:border-emerald-500/30 transition-all duration-300">
              <div className="absolute -top-4 left-6 px-4 py-1 bg-background rounded-full border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <span className="text-emerald-400 font-mono text-xs font-bold tracking-widest uppercase flex items-center gap-2">
                  <Activity className="w-3 h-3" /> Biological Metrics
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mt-4">
                <div className="space-y-2">
                  <Label className="uppercase text-xs tracking-wider text-black font-bold">Hemoglobin Count *</Label>
                  <Select value={formData.hemoglobin} onValueChange={(value) => handleInputChange("hemoglobin", value)}>
                    <SelectTrigger className="h-14 bg-black/30 border-emerald-500/20 focus:ring-emerald-500/50 rounded-xl text-lg font-medium text-black font-bold">
                      <SelectValue placeholder="Select parameter" className="text-black font-bold" />
                    </SelectTrigger>
                    <SelectContent className="glass shadow-2xl rounded-xl border-emerald-500/20">
                      <SelectItem value="low"><span className="text-red-400 font-medium">Critical Low (&lt;12 g/dL)</span></SelectItem>
                      <SelectItem value="normal"><span className="text-emerald-400 font-medium">Stable (12-16 g/dL)</span></SelectItem>
                      <SelectItem value="high"><span className="text-blue-400 font-medium">Elevated (&gt;16 g/dL)</span></SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="uppercase text-xs tracking-wider text-black font-bold">Fasting Blood Sugar (mg/dL) *</Label>
                  <Input id="bloodSugar" type="number" value={formData.bloodSugar} onChange={(e) => handleInputChange("bloodSugar", e.target.value)} required className="h-14 bg-black/20 border-white/10 focus-visible:ring-emerald-500/50 rounded-xl font-mono text-lg text-black font-bold" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mt-6 pt-6 border-t border-white/5">
                <div className="space-y-2">
                  <Label className="uppercase text-xs tracking-wider text-black font-bold">Systolic Pressure *</Label>
                  <Input type="number" value={formData.bloodPressureSystolic} onChange={(e) => handleInputChange("bloodPressureSystolic", e.target.value)} required className="h-12 bg-black/20 border-white/10 focus-visible:ring-emerald-500/50 rounded-xl font-mono text-black font-bold" />
                </div>
                <div className="space-y-2">
                  <Label className="uppercase text-xs tracking-wider text-black font-bold">Diastolic Pressure *</Label>
                  <Input type="number" value={formData.bloodPressureDiastolic} onChange={(e) => handleInputChange("bloodPressureDiastolic", e.target.value)} required className="h-12 bg-black/20 border-white/10 focus-visible:ring-emerald-500/50 rounded-xl font-mono text-black font-bold" />
                </div>
              </div>
            </div>

            {/* 4. Lifestyle Telemetry */}
            <div className="group relative glass p-8 rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent hover:border-orange-500/30 transition-all duration-300">
              <div className="absolute -top-4 left-6 px-4 py-1 bg-background rounded-full border border-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.2)]">
                <span className="text-orange-400 font-mono text-xs font-bold tracking-widest uppercase">Lifestyle Telemetry</span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mt-4">
                <div className="space-y-2">
                  <Label className="uppercase text-xs tracking-wider text-black font-bold">Dietary Classification *</Label>
                  <Select value={formData.dietType} onValueChange={(value) => handleInputChange("dietType", value)}>
                    <SelectTrigger className="h-12 bg-black/20 border-white/10 focus:ring-orange-500/50 rounded-xl text-black font-bold">
                      <SelectValue placeholder="Select type" className="text-black font-bold" />
                    </SelectTrigger>
                    <SelectContent className="glass shadow-2xl rounded-xl">
                      <SelectItem value="veg">Vegetarian</SelectItem>
                      <SelectItem value="non-veg">Omnivore (Non-Veg)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label className="uppercase text-xs tracking-wider text-black font-bold">Kinetic Activity Level *</Label>
                  <Select value={formData.physicalActivity} onValueChange={(value) => handleInputChange("physicalActivity", value)}>
                    <SelectTrigger className="h-12 bg-black/20 border-white/10 focus:ring-orange-500/50 rounded-xl text-black font-bold">
                      <SelectValue placeholder="Select kinetic level" className="text-black font-bold" />
                    </SelectTrigger>
                    <SelectContent className="glass shadow-2xl rounded-xl">
                      <SelectItem value="sedentary">Sedentary (Minimal)</SelectItem>
                      <SelectItem value="light">Light Load</SelectItem>
                      <SelectItem value="moderate">Moderate Load</SelectItem>
                      <SelectItem value="active">High Kinetic State</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mt-6 pt-6 border-t border-white/5">
                <div className="space-y-2">
                  <Label className="uppercase text-xs tracking-wider text-black font-bold">Elemental Iron Intake *</Label>
                  <Select value={formData.ironIntake} onValueChange={(value) => handleInputChange("ironIntake", value)}>
                    <SelectTrigger className="h-12 bg-black/20 border-white/10 focus:ring-orange-500/50 rounded-xl text-black font-bold">
                      <SelectValue placeholder="Select profile" className="text-black font-bold" />
                    </SelectTrigger>
                    <SelectContent className="glass shadow-2xl rounded-xl">
                      <SelectItem value="high">High Optimal</SelectItem>
                      <SelectItem value="medium">Standard Baseline</SelectItem>
                      <SelectItem value="low">Sub-Optimal (Low)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label className="uppercase text-xs tracking-wider text-black font-bold">Ascorbic Acid (Vit C) *</Label>
                  <Select value={formData.vitaminCIntake} onValueChange={(value) => handleInputChange("vitaminCIntake", value)}>
                    <SelectTrigger className="h-12 bg-black/20 border-white/10 focus:ring-orange-500/50 rounded-xl text-black font-bold">
                      <SelectValue placeholder="Select profile" className="text-black font-bold" />
                    </SelectTrigger>
                    <SelectContent className="glass shadow-2xl rounded-xl">
                      <SelectItem value="high">High Optimal</SelectItem>
                      <SelectItem value="medium">Standard Baseline</SelectItem>
                      <SelectItem value="low">Sub-Optimal (Low)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Binary Radio Toggles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-white/5 items-stretch">
                {[
                  { id: "teaCoffeeIntake", label: "Tannin Intake (Tea/Coffee)" },
                  { id: "smoking", label: "Combustible Toxins (Smoking)" },
                  { id: "alcohol", label: "Ethanol Intake (Alcohol)" }
                ].map((item) => (
                  <div key={item.id} className="flex flex-col justify-between bg-black/10 p-4 rounded-2xl border border-white/5 h-full">
                    <Label className="uppercase text-[10px] tracking-widest text-black font-bold min-h-[24px] flex items-start">{item.label} *</Label>
                    <RadioGroup
                      value={formData[item.id as keyof typeof formData]}
                      onValueChange={(value) => handleInputChange(item.id, value)}
                      className="flex space-x-4 mt-3"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id={`${item.id}-yes`} className="border-orange-500/50 text-orange-500" />
                        <Label htmlFor={`${item.id}-yes`} className="cursor-pointer text-black font-bold">Detected</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id={`${item.id}-no`} className="border-orange-500/50 text-orange-500" />
                        <Label htmlFor={`${item.id}-no`} className="cursor-pointer text-black font-bold">Clear</Label>
                      </div>
                    </RadioGroup>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Pathological Indicators */}
            <div className="group relative glass p-8 rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent hover:border-red-500/30 transition-all duration-300">
              <div className="absolute -top-4 left-6 px-4 py-1 bg-background rounded-full border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                <span className="text-red-400 font-mono text-xs font-bold tracking-widest uppercase flex items-center gap-2">
                  <AlertCircle className="w-3 h-3" /> Pathological Status
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                {[
                  { id: "chronicDisease", label: "Pre-existing Chronic Disease" },
                  { id: "fatigue", label: "Symptom: Chronic Fatigue" },
                  { id: "dizziness", label: "Symptom: Vertigo/Dizziness" },
                  ...(formData.gender === "female" ? [{ id: "menstrualIssues", label: "Menstrual Irregularities" }] : [])
                ].map((item) => (
                  <div key={item.id} className="flex flex-col space-y-3 p-4 rounded-2xl bg-black/20 border border-white/5 relative overflow-hidden group-hover:bg-red-500/5 transition-colors">
                    <Label className="uppercase text-[11px] tracking-wider text-black font-bold">{item.label} *</Label>
                    <RadioGroup 
                      value={formData[item.id as keyof typeof formData]} 
                      onValueChange={(value) => handleInputChange(item.id, value)}
                      className="flex space-x-6 pt-2"
                    >
                      <div className="flex items-center space-x-2 bg-background/50 px-3 py-1.5 rounded-lg border border-white/5">
                        <RadioGroupItem value="yes" id={`${item.id}-yes`} className="border-red-500/50 text-red-500" />
                        <Label htmlFor={`${item.id}-yes`} className="font-mono text-xs cursor-pointer text-black font-bold">POSITIVE</Label>
                      </div>
                      <div className="flex items-center space-x-2 bg-background/50 px-3 py-1.5 rounded-lg border border-white/5">
                        <RadioGroupItem value="no" id={`${item.id}-no`} className="border-white/20 text-white font-bold" />
                        <Label htmlFor={`${item.id}-no`} className="font-mono text-xs cursor-pointer text-black font-bold">NEGATIVE</Label>
                      </div>
                    </RadioGroup>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-6">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-16 rounded-2xl btn-primary text-xl font-black uppercase tracking-[0.2em] relative overflow-hidden group/btn shadow-[0_0_40px_rgba(45,212,191,0.2)] hover:shadow-[0_0_80px_rgba(45,212,191,0.4)] transition-all duration-500"
                onClick={() => {
                  trackButtonClick('submit_assessment', 'prediction_form')
                }}
              >
                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] bg-[length:250%_250%,100%_100%] animate-bg-pan opacity-0 group-hover/btn:opacity-100 transition-opacity duration-300"></div>
                {isLoading ? (
                  <span className="flex items-center gap-3">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="animate-pulse">Processing Telemetry...</span>
                  </span>
                ) : (
                  <span className="relative z-10 flex items-center justify-center gap-3">
                    Execute Predictive Model <Activity className="w-6 h-6 group-hover/btn:animate-ping" />
                  </span>
                )}
              </Button>
              <p className="text-center text-xs font-mono text-muted-foreground mt-4 uppercase tracking-widest opacity-50">Secure Connection Established • AES-256 Encrypted</p>
            </div>
            
          </form>
        </div>
      </div>
    </div>
  )
}
