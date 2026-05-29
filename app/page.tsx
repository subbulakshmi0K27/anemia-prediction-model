"use client"

import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { FeaturesSection } from "@/components/features-section"
import { CTASection } from "@/components/cta-section"
import { Footer } from "@/components/footer"
import { ExportButton } from "@/components/export-button"
import { FileSpreadsheet, Database, TrendingUp, Download } from "lucide-react"

export function AdminExportSection() {
  return (
    <section className="relative min-h-[80vh] bg-[#0a0a10] border-t border-white/5 py-32 overflow-hidden text-white">
      {/* HUD Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] opacity-40"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] opacity-20"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* HUD Section Header */}
        <div className="text-center mb-20 flex flex-col items-center">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 mb-8">
            <Database className="w-5 h-5 text-primary" />
            <span className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.2em] leading-none">Diagnostic Intelligence Vault</span>
          </div>
          
          <h2 className="text-5xl md:text-6xl font-black tracking-tighter mb-6 uppercase leading-none">
            Intelligence <span className="text-primary italic">Export</span>
          </h2>
          <p className="text-sm font-mono text-white font-bold uppercase tracking-[0.3em] max-w-2xl text-center leading-relaxed">
            Extract comprehensive raw diagnostic data // Perform clinical macro-analysis on neural coefficients.
          </p>
        </div>
        
        {/* Main Export Card */}
        <div className="glass rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl relative bg-white/[0.01]">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent"></div>
          
          <div className="p-8 md:p-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              
              <div className="space-y-10">
                <div>
                  <h3 className="text-2xl font-black uppercase tracking-tight text-white mb-4 flex items-center gap-4">
                    <div className="p-3 rounded-2xl bg-primary/10">
                      <Download className="w-6 h-6 text-primary" />
                    </div>
                    Data Genesis Vault
                  </h3>
                  <p className="text-sm font-bold text-white leading-loose">
                    Download absolute system records including all patient parameters, neural coefficients, and prediction confidence intervals. Standardized for immediate clinical review.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {[
                    { title: "Longitudinal Trends", icon: TrendingUp, desc: "Temporal performance telemetry" },
                    { title: "Full Dataset", icon: Database, desc: "Raw input parameters and results" },
                    { title: "Standardized Output", icon: FileSpreadsheet, desc: "CSV clinical formatting" }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-start gap-6 p-6 rounded-[2rem] bg-white/5 border border-white/5 hover:bg-white/[0.08] hover:border-primary/20 transition-all group">
                      <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-black transition-all">
                        <item.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-widest text-white mb-1">{item.title}</h4>
                        <p className="text-[10px] font-mono text-white font-bold uppercase tracking-widest">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Action Side */}
              <div className="flex flex-col items-center justify-center p-12 lg:p-20 bg-white/[0.02] rounded-[3rem] border border-white/5 shadow-inner h-full relative overflow-hidden group">
                <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                <Database className="w-24 h-24 text-primary/10 mb-12 group-hover:text-primary/20 transition-colors duration-1000" />
                
                <p className="text-xs font-mono font-bold uppercase tracking-[0.4em] text-white/40 mb-12 relative z-10 text-center">
                  Extraction Hub Ready
                </p>
                
                <div className="w-full relative z-10">
                  <ExportButton />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a10] text-white selection:bg-primary/30 selection:text-primary">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <AdminExportSection />
        <FeaturesSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}
