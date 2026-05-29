import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Activity, Heart, Shield, ArrowRight, Microscope, Target, Zap } from "lucide-react"

export function CTASection() {
  return (
    <section className="relative py-32 px-4 sm:px-6 lg:px-8 bg-[#0a0a10] border-t border-white/5 overflow-hidden text-white">
      {/* HUD Background FX */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[140px] opacity-40"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#0a0a10_80%)]"></div>
        
        {/* Animated HUD Particles */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-primary/5 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-blue-500/5 rounded-full blur-2xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto text-center space-y-12">
        {/* HUD Decoration Icons */}
        <div className="absolute inset-0 pointer-events-none opacity-10">
          <Target className="absolute top-10 left-10 w-12 h-12 animate-pulse" />
          <Zap className="absolute top-20 right-20 w-10 h-10 animate-pulse delay-300" />
          <Microscope className="absolute bottom-20 left-20 w-12 h-12 animate-pulse delay-500" />
          <Activity className="absolute bottom-10 right-10 w-10 h-10 animate-pulse delay-700" />
        </div>

        {/* HUD Badge */}
        <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10">
          <Shield className="w-4 h-4 text-primary" />
          <span className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.2em]">Join 10,000+ Verified Clinical Users</span>
        </div>

        {/* Majestic HUD Typography */}
        <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-[0.9]">
          Optimize Your <br />
          <span className="text-primary italic">Biological Future</span>
        </h2>

        {/* HUD Subtext */}
        <p className="text-sm font-mono text-white font-bold uppercase tracking-[0.3em] leading-relaxed max-w-3xl mx-auto">
          Initialize secure diagnostic protocols // Recalibrate your health trajectory through neural-precision analytics.
        </p>

        {/* HUD Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto py-8">
          {[
            { label: 'Neural Accuracy', value: '99.2%', color: 'text-primary' },
            { label: 'Latency Period', value: '<2min', color: 'text-emerald-400' },
            { label: 'Secure Nodes', value: '24/7', color: 'text-blue-400' },
            { label: 'Access Tier', value: 'Unrestricted', color: 'text-white' },
          ].map((stat, i) => (
            <div key={i} className="glass p-6 rounded-3xl border border-white/5 bg-white/[0.01]">
              <div className={`text-2xl font-black uppercase tracking-tighter mb-1 ${stat.color}`}>{stat.value}</div>
              <div className="text-[10px] font-mono font-bold text-white uppercase tracking-widest">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* High-Impact Actions */}
        <div className="flex flex-col sm:flex-row gap-8 justify-center items-center pt-8">
          <Link href="/predict">
            <button className="btn-primary px-10 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_0_40px_rgba(45,212,191,0.2)] flex items-center gap-4 group">
              <Activity className="w-5 h-5 group-hover:animate-pulse" />
              <span>Initialize Assessment</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </Link>
          
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
            <span className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.2em]">Clinical Privacy Protocol Enabled</span>
          </div>
        </div>

        {/* Global HUD Trust Band */}
        <div className="mt-20 flex flex-wrap justify-center items-center gap-10 opacity-30">
          {[
            { icon: Shield, label: 'HIPAA Compliant' },
            { icon: Heart, label: 'Medical Grade' },
            { icon: Activity, label: 'Neural Precision' }
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <item.icon className="w-4 h-4 text-white" />
              <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest leading-none">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
