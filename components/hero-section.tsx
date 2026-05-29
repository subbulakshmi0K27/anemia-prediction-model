"use client"

import Link from "next/link"
import { Activity, Shield, Sparkles, TrendingUp, Users, Clock, Award, ArrowRight, Microscope } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0a0a10] text-white">
      
      {/* HUD Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] opacity-40"></div>
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] opacity-20"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#0a0a10_70%)]"></div>
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 md:mt-0 pt-20 pb-16">
        <div className="flex flex-col items-center text-center space-y-10">
          
          {/* Clinical HUD Badge */}
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 animate-fade-in-up">
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </div>
            <span className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.2em]">AnemoScan Blood Health Diagnostics Live</span>
          </div>

          {/* Majestic HUD Typography */}
          <h1 className="text-6xl sm:text-7xl lg:text-[7rem] font-black tracking-tighter leading-[0.9] max-w-5xl mx-auto uppercase">
            Next-Gen <span className="text-primary italic">Anemia Detection</span>
          </h1>

          {/* HUD Subtext */}
          <p className="text-sm font-mono text-white font-bold uppercase tracking-[0.3em] leading-relaxed max-w-2xl mx-auto">
            Experience clinical-grade healthcare technology // Predict anemia risk coefficients with neural-accuracy in sub-second intervals.
          </p>

          {/* High-Performance CTA */}
          <div className="flex flex-col sm:flex-row gap-5 items-center justify-center w-full max-w-md sm:max-w-none pt-4">
            <Link href="/predict" className="w-full sm:w-auto">
              <button className="btn-primary w-full sm:w-auto px-10 py-5 rounded-2xl text-xs font-black uppercase tracking-[0.2em] flex items-center justify-center gap-4 shadow-[0_0_40px_rgba(45,212,191,0.2)] hover:shadow-[0_0_60px_rgba(45,212,191,0.4)] transition-all">
                <Microscope className="w-5 h-5" />
                <span>Initialize Diagnostics</span>
                <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
              </button>
            </Link>
            
            <Link href="/about" className="w-full sm:w-auto">
              <button className="w-full sm:w-auto px-10 py-5 rounded-2xl text-xs font-black uppercase tracking-[0.2em] bg-white/5 text-white border border-white/10 hover:bg-white/10 transition-all">
                <span>Access Protocols</span>
              </button>
            </Link>
          </div>

          {/* HUD Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-16 w-full max-w-5xl">
            {[
              { label: 'Neural Accuracy', value: '99.2%', icon: TrendingUp },
              { label: 'Latency Period', value: '<3s', icon: Clock },
              { label: 'Encryption Standard', value: 'AES-256', icon: Shield },
              { label: 'Active Telemetry', value: '100k+', icon: Users },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="glass dark:glass h-full p-6 lg:p-8 rounded-3xl flex flex-col items-start justify-between text-left group hover:border-primary/30 transition-all duration-500 ease-out border border-white/5 space-y-4">
                  <div className="p-3 rounded-2xl bg-primary/10 text-primary w-fit group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-3xl sm:text-4xl font-black tracking-tighter text-white mb-2">{stat.value}</div>
                    <div className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
