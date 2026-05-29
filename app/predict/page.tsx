"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PredictionForm } from "@/components/prediction/prediction-form"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import ProtectedRoute from "@/components/auth/protected-route"
import { useState } from "react"
import { FileText, Activity, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function PredictPage() {
  const { user } = useAuth()
  
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-[#0a0a10] text-white selection:bg-primary/30 selection:text-primary">
        <Header />
        
        <main className="flex-1 relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
          {/* Ambient HUD Lighting */}
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none"></div>
          
          <div className="max-w-4xl mx-auto relative z-10 w-full">
            
            {/* Back Button */}
            <div className="flex justify-start mb-8">
              <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-xl hover:bg-primary/20 hover:border-primary transition-all group">
                <ArrowLeft className="w-4 h-4 text-primary group-hover:text-white transition-colors" />
                <span className="text-[10px] font-mono font-bold text-primary group-hover:text-white uppercase tracking-widest">Back</span>
              </Link>
            </div>
            
            {/* Header Area */}
            <div className="mb-12 flex flex-col items-center justify-center text-center">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 mb-8">
                <Activity className="w-4 h-4 text-primary animate-pulse" />
                <span className="text-[10px] font-mono font-bold text-white tracking-[0.2em] uppercase leading-none">Diagnostic Protocol Matrix v2.0</span>
              </div>
              
              <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tighter uppercase leading-none">
                Neural <span className="text-primary italic">Prediction Engine</span>
              </h1>
              <p className="text-sm font-mono text-white font-bold uppercase tracking-[0.3em] leading-relaxed max-w-2xl text-center">
                Initialize secure analysis protocol // Complete the clinical assessment parameters below.
              </p>
            </div>
            
            {/* Prediction Form */}
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out fill-mode-forwards">
              <PredictionForm />
            </div>
            
          </div>
        </main>
        <Footer />
      </div>
    </ProtectedRoute>
  )
}
