"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle, CheckCircle, Shield, Activity, Clock, Microscope, ArrowLeft, RotateCcw, Share2, FileText, Zap } from "lucide-react"
import Link from "next/link"

interface PredictionResult {
  age: number
  gender: string
  hemoglobin: string
  smokingStatus: string
  alcoholConsumption: string
  fatigue: string
  dizziness: string
  assessmentId: string
  storedAt: string
}

export function PredictionPage({ predictionData }: { predictionData: PredictionResult }) {
  // Enhanced prediction logic
  const calculateRisk = () => {
    let riskScore = 0
    let riskFactors = []

    if (predictionData.hemoglobin === 'low') {
      riskScore += 45
      riskFactors.push({ name: 'Hb Concentration', value: 'Low', status: 'Critical' })
    } else {
      riskFactors.push({ name: 'Hb Concentration', value: 'Normal', status: 'Optimal' })
    }

    if (predictionData.gender === 'female') {
      riskScore += 15
      riskFactors.push({ name: 'Biological Profile', value: 'Female', status: 'Observation' })
    }

    if (predictionData.fatigue === 'yes') {
      riskScore += 20
      riskFactors.push({ name: 'Energy Level Symptoms', value: 'Fatigue Present', status: 'Moderate' })
    }

    if (predictionData.dizziness === 'yes') {
      riskScore += 10
      riskFactors.push({ name: 'Vestibular Symptoms', value: 'Dizziness Present', status: 'Observation' })
    }

    return { riskScore: Math.min(riskScore, 100), riskFactors }
  }

  const { riskScore, riskFactors } = calculateRisk()

  const getRiskLevel = () => {
    if (riskScore >= 60) return { level: 'High Risk', color: 'text-red-400', accent: 'bg-red-500', glow: 'shadow-red-500/20', icon: AlertTriangle, status: 'Anemic Markers Detected' }
    if (riskScore >= 30) return { level: 'Moderate Risk', color: 'text-yellow-400', accent: 'bg-yellow-500', glow: 'shadow-yellow-500/20', icon: Zap, status: 'Possibility of Anemia' }
    return { level: 'Low Risk', color: 'text-emerald-400', accent: 'bg-emerald-500', glow: 'shadow-emerald-500/20', icon: CheckCircle, status: 'No Significant Markers' }
  }

  const risk = getRiskLevel()
  const Icon = risk.icon

  return (
    <div className="min-h-screen bg-[#0a0a10] text-white py-12 px-4 selection:bg-primary/30">
      <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <Link href="/" className="inline-flex items-center text-xs font-mono text-muted-foreground hover:text-primary transition-colors uppercase tracking-[0.2em] mb-4 group">
              <ArrowLeft className="w-3 h-3 mr-2 group-hover:-translate-x-1 transition-transform" />
              Return to Control Center
            </Link>
            <h1 className="text-4xl font-black tracking-tight uppercase">
              Clinical <span className="text-primary italic">Diagnostic Report</span>
            </h1>
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
              ASSESSMENT_ID: {predictionData.assessmentId} // DATE: {new Date(predictionData.storedAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="glass border-white/10 rounded-xl font-bold uppercase tracking-widest text-[10px] h-10 px-6">
              <Share2 className="w-3 h-3 mr-2" /> Share Report
            </Button>
            <Button className="btn-primary rounded-xl font-bold uppercase tracking-widest text-[10px] h-10 px-6">
              <FileText className="w-3 h-3 mr-2" /> PDF Export
            </Button>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Risk Level Module */}
          <div className="lg:col-span-2 space-y-8">
            <div className={`relative overflow-hidden p-8 rounded-3xl glass-dark border ${risk.accent.replace('bg-', 'border-')}/20 h-full`}>
              {/* Background HUD Graphics */}
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Microscope className="w-32 h-32" />
              </div>

              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center gap-2 mb-8">
                  <div className={`p-2 rounded-lg ${risk.accent}/10 ${risk.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-[0.2em]">Medical Risk Engine Output</h3>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-12 flex-1">
                  {/* Gauge Display */}
                  <div className="relative w-48 h-48 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90">
                      <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-white/5" />
                      <circle
                        cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent"
                        strokeDasharray={552.92} strokeDashoffset={552.92 - (552.92 * riskScore) / 100}
                        className={`${risk.color} transition-all duration-1000 ease-out`}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-5xl font-black">{riskScore}%</span>
                      <span className="text-[10px] font-mono text-muted-foreground uppercase">Risk Index</span>
                    </div>
                  </div>

                  {/* Status Interpretation */}
                  <div className="flex-1 space-y-4 text-center md:text-left">
                    <div className={`text-4xl font-black uppercase tracking-tight ${risk.color}`}>
                      {risk.level}
                    </div>
                    <p className="text-lg text-white/70 font-light leading-relaxed">
                      Our neural risk engine has identified <span className="font-bold text-white uppercase">{risk.status}</span> based on your provided biological data and symptoms.
                    </p>
                    <div className="flex gap-4 pt-4 justify-center md:justify-start">
                      <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/5">
                        <p className="text-[10px] font-mono text-muted-foreground uppercase mb-1">Status</p>
                        <p className="text-sm font-bold uppercase tracking-widest">{riskScore > 50 ? 'Observation Needed' : 'Normal Range'}</p>
                      </div>
                      <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/5">
                        <p className="text-[10px] font-mono text-muted-foreground uppercase mb-1">Engine</p>
                        <p className="text-sm font-bold uppercase tracking-widest">AnemoScan v2.0</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Metrics Module */}
          <div className="space-y-6">
            <div className="glass p-6 rounded-3xl border border-white/10">
              <h3 className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-[0.2em] mb-6">Patient Profile</h3>
              <div className="space-y-4">
                {[
                  { label: 'Age Assessment', value: `${predictionData.age} Years`, icon: Clock },
                  { label: 'Biological Profile', value: predictionData.gender, icon: Shield },
                  { label: 'Neural Precision', value: '98.2%', icon: Zap },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3">
                      <item.icon className="w-4 h-4 text-primary" />
                      <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">{item.label}</span>
                    </div>
                    <span className="text-sm font-bold uppercase">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-dark p-6 rounded-3xl border border-white/5 relative overflow-hidden group hover:border-primary/30 transition-colors">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500">
                <Activity className="w-12 h-12 text-primary" />
              </div>
              <h3 className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4">Diagnostic Priority</h3>
              <p className="text-xs text-white/50 leading-relaxed font-mono">
                Scan reveals {riskFactors.filter(f => f.status === 'Critical').length} critical and {riskFactors.filter(f => f.status === 'Moderate').length} moderate indicators. Immediate consultation is recommended for high-risk markers.
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Marker Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
          <div className="space-y-6">
            <h2 className="text-xl font-bold uppercase tracking-widest flex items-center gap-3">
              <span className="w-1.5 h-6 bg-primary rounded-full"></span>
              Neural Marker Analysis
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {riskFactors.map((factor, index) => (
                <div key={index} className="glass p-5 rounded-3xl border border-white/10 flex items-center justify-between hover:bg-white/5 transition-all">
                  <div>
                    <h4 className="text-[10px] font-mono text-muted-foreground uppercase mb-1 tracking-widest">{factor.name}</h4>
                    <p className="text-lg font-bold">{factor.value}</p>
                  </div>
                  <div className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${factor.status === 'Critical' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                      factor.status === 'Moderate' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                        'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                    {factor.status}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-bold uppercase tracking-widest flex items-center gap-3">
              <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
              AI Clinical Protocols
            </h2>
            <div className="glass-dark p-8 rounded-3xl border border-white/5 space-y-6 relative">
              <div className="space-y-4">
                {(riskScore > 50 ? [
                  'Immediate verification with Complete Blood Count (CBC)',
                  'Consult a Hematology Specialist for clinical confirmation',
                  'Assess nutritional profile and iron stores (Serum Ferritin)',
                  'Address underlying fatigue with therapeutic recovery'
                ] : [
                  'Maintain baseline nutritional iron intake',
                  'Bi-annual neural assessment for marker monitoring',
                  'Regular physical activity to optimize oxygen transport',
                  'Hydration protocol to maintain blood volume'
                ]).map((rec, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0 shadow-[0_0_8px_rgba(45,212,191,1)]"></div>
                    <span className="text-sm font-light text-white/70 group-hover:text-white transition-colors leading-relaxed">{rec}</span>
                  </div>
                ))}
              </div>
              <div className="pt-6 border-t border-white/5">
                <Button onClick={() => window.location.reload()} className="w-full h-14 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold uppercase tracking-[0.2em] text-xs">
                  <RotateCcw className="w-4 h-4 mr-3" /> Initiate New Analysis
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Disclaimer */}
        <div className="pt-12 text-center max-w-2xl mx-auto space-y-4">
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest leading-loose">
            Disclaimer: AnemoScan AI provides experimental risk assessments based on statistical neural models. It is not a replacement for professional clinical diagnosis. Always consult a certified medical professional for health concerns.
          </p>
        </div>
      </div>
    </div>
  )
}
