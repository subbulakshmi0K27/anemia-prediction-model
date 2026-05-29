"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart, Activity, TrendingUp, AlertTriangle, CheckCircle, Microscope, Download, Calendar, Zap, Shield, ArrowRight, Share2, Copy, Clock, X } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

interface BloodTest {
  name: string
  value: number
  unit: string
  status: "normal" | "low" | "high" | "critical"
  description: string
}

function ScheduleFollowUpModal({ children }: { children: React.ReactNode }) {
  const [step, setStep] = useState(1)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  const slots = ["09:00 AM", "11:30 AM", "02:00 PM", "04:30 PM"]

  const handleConfirm = () => {
    setStep(3)
    setTimeout(() => {
      toast.success("Appointment Protocol Authorized", {
        description: "Confirmed with AnemoScan Clinical Node 402.",
      })
      setOpen(false)
      setStep(1)
      setSelectedSlot(null)
    }, 2000)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-md bg-[#0a0a10]/95 backdrop-blur-2xl border-white/10 rounded-[2.5rem] p-0 overflow-hidden text-white">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Calendar className="w-32 h-32" />
        </div>

        <div className="p-8 space-y-8">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-tighter">
              <div className="p-2 rounded-xl bg-primary/10">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              Scheduling Protocol
            </DialogTitle>
          </DialogHeader>

          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <p className="text-xs font-mono text-white/40 uppercase tracking-widest">Select Available Node Slot</p>
              <div className="grid grid-cols-2 gap-3">
                {slots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`p-4 rounded-2xl border text-xs font-bold transition-all ${
                      selectedSlot === slot 
                        ? "bg-primary text-black border-primary shadow-[0_0_20px_rgba(45,212,191,0.3)]" 
                        : "bg-white/5 border-white/5 hover:bg-white/10"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              <Button 
                disabled={!selectedSlot}
                onClick={() => setStep(2)}
                className="w-full h-14 rounded-2xl btn-primary font-black uppercase tracking-widest text-xs"
              >
                Initialize Protocol <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-4">
                <div className="flex justify-between">
                  <span className="text-[10px] uppercase font-mono text-white/40">Clinician</span>
                  <span className="text-xs font-bold text-primary">Dr. AnemoScan_AI</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] uppercase font-mono text-white/40">Timestamp</span>
                  <span className="text-xs font-bold">{selectedSlot} // 2026.04.12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] uppercase font-mono text-white/40">Status</span>
                  <span className="text-xs font-bold text-emerald-400">Verifying...</span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 h-12 rounded-xl bg-white/5 border-white/5">Back</Button>
                <Button onClick={handleConfirm} className="flex-[2] h-12 rounded-xl btn-primary">Confirm Authorization</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col items-center justify-center py-12 text-center animate-in fade-in zoom-in-95 duration-500">
              <div className="relative w-20 h-20 mb-6 bg-primary/10 rounded-full flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-primary animate-ping opacity-20"></div>
                <Zap className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tighter mb-2">Protocol Finalized</h3>
              <p className="text-xs font-mono text-white/40 uppercase tracking-widest">Diagnostic Node 402 Secured</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ShareAssessmentModal({ children, subjectId }: { children: React.ReactNode, subjectId: string }) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [complete, setComplete] = useState(false)
  const [open, setOpen] = useState(false)

  const handleGenerate = () => {
    setIsGenerating(true)
    setTimeout(() => {
      setIsGenerating(false)
      setComplete(true)
      toast.success("Secure link generated successfully")
    }, 2000)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://anemoscan.diagnostics/portal/${subjectId}`)
    toast.success("Diagnostic Protocol Link Copied")
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if(!v) {setComplete(false); setIsGenerating(false);} }}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-md bg-[#0a0a10]/95 backdrop-blur-2xl border-white/10 rounded-[2.5rem] p-0 overflow-hidden text-white">
        <div className="p-8 space-y-8">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-tighter">
              <div className="p-2 rounded-xl bg-primary/10">
                <Share2 className="w-6 h-6 text-primary" />
              </div>
              Transmission Portal
            </DialogTitle>
          </DialogHeader>

          {!complete ? (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-4 text-center">
                <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-primary animate-pulse" />
                </div>
                <h3 className="text-lg font-bold uppercase tracking-tight">Prepare Secure Broadcast?</h3>
                <p className="text-xs font-mono text-white/40 uppercase tracking-widest leading-loose">
                  Enabling full neural encryption for peer-to-peer clinical data synchronization.
                </p>
              </div>
              
              <Button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full h-14 rounded-2xl btn-primary font-black uppercase tracking-widest text-xs"
              >
                {isGenerating ? <Zap className="w-4 h-4 mr-2 animate-spin" /> : <Shield className="w-4 h-4 mr-2" />}
                {isGenerating ? "Encrypting Matrix..." : "Authorize Broadcast"}
              </Button>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
              <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-lg font-bold uppercase text-emerald-500 mb-2">Matrix Ready</h3>
                <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Protocol Link Valid for 24h</p>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleCopy}
                  className="w-full p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 flex items-center justify-between group transition-all"
                >
                  <span className="text-[10px] font-mono font-bold text-white/60 uppercase tracking-widest">Copy Protocol Link</span>
                  <Copy className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                </button>
                <button 
                  onClick={() => toast.success("Broadcasting to clinical dashboard...")}
                  className="w-full p-4 rounded-xl bg-primary text-black font-black uppercase tracking-widest text-[10px] shadow-[0_0_20px_rgba(45,212,191,0.2)]"
                >
                  Direct Clinical Sync
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function BloodAnalysisDashboard() {
  const [isExporting, setIsExporting] = useState(false)
  const [subjectId] = useState(() => Math.random().toString(36).substring(7).toUpperCase())

  const bloodTests: BloodTest[] = [
    {
      name: "Hemoglobin",
      value: 11.2,
      unit: "g/dL",
      status: "low",
      description: "Low iron levels - high risk of anemia"
    },
    {
      name: "Hematocrit",
      value: 34,
      unit: "%",
      status: "low",
      description: "Below normal red blood cell percentage"
    },
    {
      name: "RBC Count",
      value: 3.8,
      unit: "M/µL",
      status: "low",
      description: "Reduced red blood cell count detected"
    },
    {
      name: "WBC Count",
      value: 7.2,
      unit: "K/µL",
      status: "normal",
      description: "Normal white blood cell count"
    },
    {
      name: "Platelets",
      value: 280,
      unit: "K/µL",
      status: "normal",
      description: "Normal platelet count"
    },
    {
      name: "Serum Iron",
      value: 45,
      unit: "µg/dL",
      status: "critical",
      description: "Severely low iron stores detected"
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal": return "text-emerald-400 border-emerald-500/20 bg-emerald-500/5 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
      case "low": return "text-yellow-400 border-yellow-500/20 bg-yellow-500/5 shadow-[0_0_10px_rgba(234,179,8,0.1)]"
      case "high": return "text-orange-400 border-orange-500/20 bg-orange-500/5 shadow-[0_0_10px_rgba(249,115,22,0.1)]"
      case "critical": return "text-red-400 border-red-500/20 bg-red-500/5 shadow-[0_0_10px_rgba(239,68,68,0.1)]"
      default: return "text-muted-foreground border-white/10"
    }
  }

  const getRiskLevel = () => {
    const criticalTests = bloodTests.filter(test => test.status === "critical").length
    const lowTests = bloodTests.filter(test => test.status === "low").length

    if (criticalTests > 0) return { level: "Critical Marker Detected", color: "text-red-400", accent: "bg-red-500", glow: "shadow-red-500/20", icon: AlertTriangle, status: "Immediate Pathological Review Required" }
    if (lowTests > 2) return { level: "Significant Risk", color: "text-orange-400", accent: "bg-orange-500", glow: "shadow-orange-500/20", icon: TrendingUp, status: "Multiple Deficiency Indicators" }
    return { level: "Normal / Stable", color: "text-emerald-400", accent: "bg-emerald-500", glow: "shadow-emerald-500/20", icon: CheckCircle, status: "Standard Physiological Baseline" }
  }

  const risk = getRiskLevel()

  const handleDownloadReport = () => {
    setIsExporting(true)
    toast.promise(
      new Promise((resolve) => {
        setTimeout(() => {
          // Create report text
          const reportContent = `
ANEMOSCAN CLINICAL INTELLIGENCE REPORT
--------------------------------------
Subject ID: ${subjectId}
Time: ${new Date().toLocaleString()}
Risk Level: ${risk.level}
Status: ${risk.status}

BLOOD ANALYSIS MATRIX:
${bloodTests.map(t => `- ${t.name}: ${t.value} ${t.unit} [${t.status.toUpperCase()}]`).join("\n")}

RECOMMENDATIONS:
- Immediate clinical review mandated
- Serum Ferritin verification required
- Specialized hematology consult necessary

(C) 2026 AnemoScan Diagnostics Neural Engine
          `.trim()

          // Create blob and download
          const blob = new Blob([reportContent], { type: "text/plain" })
          const url = URL.createObjectURL(blob)
          const link = document.createElement("a")
          link.href = url
          link.download = `AnemoScan_Report_${subjectId}.txt`
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          URL.revokeObjectURL(url)
          
          resolve(true)
        }, 1500)
      }),
      {
        loading: 'Compiling Neural Intelligence Report...',
        success: 'Report Successfully Exported to System Storage',
        error: 'Export Protocol Failed',
      }
    )
    setTimeout(() => setIsExporting(false), 2000)
  }

  const handleScheduleTest = () => {
    toast.success("Clinical Protocol Initiated", {
      description: "Connecting to AnemoScan Diagnostic Nodes for Scheduling...",
      icon: <Calendar className="w-4 h-4 text-primary" />,
    })
  }

  const handleCopyId = () => {
    navigator.clipboard.writeText(subjectId)
    toast.info("Intelligence ID Copied", {
      description: `Identifier ${subjectId} saved to clipboard encryption.`,
    })
  }

  const handleShareAssessment = () => {
    toast.info("Preparing Secure Broadcast", {
      description: "Diagnostic matrix package ready for encrypted transmission.",
      action: {
        label: "Confirm transmission",
        onClick: () => toast.success("Assessment Link Shared Securely")
      }
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a14] via-[#0d1117] to-[#0a0a10] text-white py-12 px-4 selection:bg-primary/30">
      <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 print:bg-white print:text-black">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 h-auto">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-primary/10 backdrop-blur-md rounded-full border border-primary/30 shadow-[0_0_20px_rgba(45,212,191,0.2)]">
              <Microscope className="w-5 h-5 text-primary animate-pulse" />
              <span className="text-[10px] font-mono font-bold text-primary uppercase tracking-[0.2em]">Clinical Lab Diagnostics</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter uppercase leading-[0.9]">
              Blood <span className="text-primary italic">Analysis</span> Suite
            </h1>
            <button 
              onClick={handleCopyId}
              className="flex items-center gap-3 text-sm font-mono text-white font-bold uppercase tracking-widest leading-relaxed max-w-xl group hover:text-primary transition-all"
            >
              Subject ID: <span className="text-primary font-bold">{subjectId}</span> // Clinical Grade Neural Assessment
              <Copy className="w-3 h-3 text-primary group-hover:scale-110 transition-transform" />
            </button>
          </div>

          <div className="flex flex-wrap gap-4 print:hidden">
            <Button onClick={handleDownloadReport} disabled={isExporting} className="btn-primary flex-1 min-w-[200px] h-14 rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-[0_0_20px_rgba(45,212,191,0.2)]">
              {isExporting ? <Zap className="w-4 h-4 mr-3 animate-spin" /> : <Download className="w-4 h-4 mr-3" />}
              Full System Report
            </Button>
            
            <ScheduleFollowUpModal>
              <Button variant="outline" className="flex-1 min-w-[200px] h-14 rounded-2xl font-black uppercase tracking-[0.2em] text-xs bg-primary/10 border-primary/30 hover:bg-primary/20 hover:border-primary transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(45,212,191,0.1)]">
                <Calendar className="w-4 h-4 mr-3 text-primary" />
                Schedule Follow-up
              </Button>
            </ScheduleFollowUpModal>
          </div>
        </div>

        {/* Global Risk HUD */}
        <div className={`relative overflow-hidden p-10 rounded-[2.5rem] glass-dark border ${risk.color.replace('text-', 'border-')}/10 flex flex-col md:flex-row items-center gap-12 group`}>
          {/* Animated Background FX */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.02] to-transparent pointer-events-none"></div>
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 group-hover:rotate-12 transition-all duration-700">
            <Activity className="w-48 h-48" />
          </div>

          {/* Risk Icon */}
          <div className={`relative w-24 h-24 rounded-full flex items-center justify-center shrink-0 ${risk.accent}/10 border border-white/5 ${risk.glow}`}>
            <risk.icon className={`w-10 h-10 ${risk.color}`} />
            <div className={`absolute inset-0 rounded-full animate-ping opacity-20 border-2 ${risk.color.replace('text-', 'border-')}`}></div>
          </div>

          <div className="flex-1 space-y-4 text-center md:text-left z-10">
            <h2 className="text-xs font-mono font-bold text-white uppercase tracking-[0.3em]">AI Assessment Output</h2>
            <div className={`text-4xl md:text-6xl font-black uppercase tracking-tighter ${risk.color}`}>
              {risk.level}
            </div>
            <p className="text-lg text-white font-bold max-w-2xl leading-relaxed">
              Diagnostic protocol indicates <span className="font-bold text-white uppercase italic">{risk.status}</span>. Neural confidence score optimized at 98.4%.
            </p>
          </div>

          <div className="flex gap-4 md:flex-col print:flex-row">
            <div className="p-4 rounded-2xl glass border border-white/5 min-w-[120px] text-center hover:border-primary/40 transition-colors cursor-crosshair">
              <p className="text-[10px] font-mono text-white font-bold uppercase mb-1">Markers</p>
              <p className="text-xl font-black">6/6</p>
            </div>
            <div className="p-4 rounded-2xl glass border border-white/5 min-w-[120px] text-center hover:border-red-400/40 transition-colors cursor-crosshair">
              <p className="text-[10px] font-mono text-white font-bold uppercase mb-1">Status</p>
              <p className="text-sm font-black uppercase text-red-400">Action Req.</p>
            </div>
          </div>
        </div>

        {/* Detailed Indicators Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Blood Analysis Parameters */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-xl font-bold uppercase tracking-widest flex items-center gap-3">
              <span className="w-1.5 h-6 bg-primary rounded-full"></span>
              Indicator Matrix
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bloodTests.map((test, index) => (
                <div 
                  key={index} 
                  onClick={() => toast.info(`${test.name} Analysis`, { description: test.description })}
                  className="glass p-6 rounded-3xl border border-white/5 hover:bg-white/[0.05] hover:border-white/20 transition-all duration-300 group overflow-hidden relative cursor-pointer"
                >
                  <div className={`absolute top-0 right-0 w-16 h-1 bg-gradient-to-l from-transparent transition-all group-hover:w-full ${test.status === 'normal' ? 'to-emerald-500/50' :
                      test.status === 'low' ? 'to-yellow-500/50' :
                        'to-red-500/50'
                    }`}></div>

                  <div className="flex justify-between items-start mb-4">
                    <h4 className="text-[10px] font-mono text-white font-bold uppercase tracking-widest">{test.name}</h4>
                    <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-[0.2em] border ${getStatusColor(test.status)}`}>
                      {test.status}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-3xl font-black">{test.value}</span>
                    <span className="text-xs font-mono text-white font-bold uppercase">{test.unit}</span>
                  </div>

                  <p className="text-xs text-white font-bold leading-relaxed italic">
                    {test.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Clinical Insights */}
          <div className="space-y-6">
            <h3 className="text-xl font-bold uppercase tracking-widest flex items-center gap-3">
              <span className="w-1.5 h-6 bg-primary rounded-full shadow-[0_0_10px_rgba(45,212,191,0.5)]"></span>
              Neural Insights
            </h3>

            <div className="glass-dark p-8 rounded-3xl border border-white/5 space-y-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <Shield className="w-20 h-20" />
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-mono font-bold text-white uppercase mb-4">
                    <Zap className="w-3 h-3" /> High Priority Protocols
                  </h4>
                  <ul className="space-y-4">
                    {[
                      "Complete Serum Ferritin confirmation",
                      "Consult specialist within 48 clinical hours",
                      "Review hemoglobin recovery trajectory"
                    ].map((item, i) => (
                      <li key={i} className="flex gap-3 text-xs text-white font-bold group cursor-default">
                        <ArrowRight className="w-3 h-3 mt-0.5 text-primary group-hover:translate-x-1 transition-transform" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="flex items-center gap-2 text-xs font-mono font-bold text-white uppercase mb-4">
                    Secondary Recommendations
                  </h4>
                  <ul className="space-y-4">
                    {[
                      "Increase folate and iron-rich nutrition",
                      "Bioavailable Vitamin C supplementation",
                      "Bi-weekly oxygen saturation tracking"
                    ].map((item, i) => (
                      <li key={i} className="flex gap-3 text-xs text-white font-bold group cursor-default">
                        <CheckCircle className="w-3 h-3 mt-0.5 text-white/20 group-hover:text-emerald-500 transition-colors" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-8 border-t border-primary/20">
                <ShareAssessmentModal subjectId={subjectId}>
                  <Button 
                    className="w-full h-12 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/40 hover:border-primary font-bold uppercase tracking-widest text-[10px] text-primary hover:text-white transition-all shadow-[0_0_20px_rgba(45,212,191,0.2)]"
                  >
                    <Share2 className="w-3 h-3 mr-2" /> Share Assessment
                  </Button>
                </ShareAssessmentModal>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Disclaimer */}
        <div className="pt-12 text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
            <Shield className="w-3 h-3 text-primary" />
            <p className="text-[10px] font-mono text-primary/80 uppercase tracking-[0.2em] leading-loose">
              AnemoScan Diagnostics: Clinical verification mandatory
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
