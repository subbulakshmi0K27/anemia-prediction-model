import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Shield, Brain, Microscope, Activity, Zap, CheckCircle2, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a10] text-white selection:bg-primary/30">
      <Header />
      
      <main className="flex-1 py-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* HUD Ambient FX */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1200px] h-[600px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-transparent pointer-events-none"></div>

        <div className="max-w-6xl mx-auto relative z-10 space-y-24">
          
          {/* Back Button */}
          <div className="flex justify-start">
            <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-xl hover:bg-primary/20 hover:border-primary transition-all group">
              <ArrowLeft className="w-4 h-4 text-primary group-hover:text-white transition-colors" />
              <span className="text-[10px] font-mono font-bold text-primary group-hover:text-white uppercase tracking-widest">Back</span>
            </Link>
          </div>
          
          {/* HUD Header */}
          <div className="flex flex-col items-center text-center space-y-8">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 mb-2">
              <Shield className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.2em]">Clinical Telemetry Protocol</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase leading-[0.8]">
              <span className="text-black">The Genesis of</span> <span className="text-primary italic">Precision</span>
            </h1>
            
            <p className="text-sm font-mono text-white font-bold uppercase tracking-[0.3em] leading-relaxed max-w-2xl mx-auto">
              Deciphering hematological patterns through neural-architecture // A higher standard of preventive diagnostics.
            </p>
          </div>

          {/* Core Knowledge Modules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass p-10 rounded-[2.5rem] border border-white/5 space-y-6 relative overflow-hidden group hover:border-primary/20 transition-all">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:rotate-12 transition-transform duration-700">
                <Activity className="w-32 h-32" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
                <span className="w-1.5 h-6 bg-primary rounded-full"></span>
                Pathological Context
              </h3>
              <p className="text-white font-bold leading-relaxed">
                Anemia represents a critical physiological state where the standard baseline of hemoglobin concentration falls below the threshold required for optimal oxygen delivery. Our engine is designed to recognize the sub-perceptible markers of this deficiency long before clinical symptoms manifest.
              </p>
            </div>

            <div className="glass p-10 rounded-[2.5rem] border border-white/5 space-y-6 relative overflow-hidden group hover:border-primary/20 transition-all">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:-rotate-12 transition-transform duration-700">
                <Brain className="w-32 h-32" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
                <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
                Neural Architecture
              </h3>
              <div className="space-y-4">
                {[
                  { name: 'Logistic Regression', desc: 'Linear pattern recognition' },
                  { name: 'Random Forest', desc: 'Ensemble decision matrices' },
                  { name: 'Support Vector Machines', desc: 'High-dimensional classification' }
                ].map((model, i) => (
                  <div key={i} className="flex justify-between items-center p-4 rounded-2xl bg-white/5 border border-white/5">
                    <span className="text-xs font-mono font-bold uppercase tracking-widest text-primary">{model.name}</span>
                    <span className="text-[10px] font-mono text-white font-bold uppercase">{model.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Matrix Analysis Grid */}
          <div className="space-y-12">
            <h2 className="text-xs font-mono font-bold text-white uppercase tracking-[0.4em] text-center">Biometric Telemetry Matrix</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'Dietary Markers', icon: Zap, items: ['Iron Synthesis', 'Vitamin C Saturation', 'Tea/Coffee Inhibition'] },
                { title: 'Lifestyle Loops', icon: Activity, items: ['Physical Exertion', 'Sleep Latency', 'Stress Biomarkers'] },
                { title: 'Toxicology', icon: Shield, items: ['Nicotine Impact', 'Alcohol Clearance', 'Environmental Factors'] },
                { title: 'Performance', icon: Microscope, items: ['92.5% Accuracy', 'Sub-400ms Latency', 'Neural Confidence'] },
              ].map((matrix, i) => (
                <div key={i} className="glass p-8 rounded-[2rem] border border-white/5 hover:bg-white/[0.03] transition-all">
                  <matrix.icon className="w-6 h-6 text-primary mb-6" />
                  <h4 className="text-sm font-black uppercase tracking-widest mb-4">{matrix.title}</h4>
                  <ul className="space-y-2">
                    {matrix.items.map((item, j) => (
                      <li key={j} className="text-[10px] uppercase font-mono text-white font-bold flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-primary/40"></div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Clinical Disclaimer HUD */}
          <div className="pt-24 border-t border-white/5 text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 text-rose-500/60 uppercase font-mono text-[10px] tracking-[0.2em]">
              <CheckCircle2 className="w-3 h-3" /> Mandatory Clinical Protocol
            </div>
            <p className="text-[10px] font-mono text-white font-bold uppercase tracking-widest leading-loose">
              Disclaimer: AnemoScan neural assessments are designed for informational biometric telemetry only. This system is not a board-certified clinical practitioner. Immediate consultation with a hematology professional is required for all suspicious markers identified by the matrix.
            </p>
          </div>

        </div>
      </main>
      <Footer />
    </div>
  )
}
