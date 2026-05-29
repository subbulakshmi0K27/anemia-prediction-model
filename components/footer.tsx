import Link from "next/link"
import { Heart, Mail, Shield, Sparkles, Github, Twitter, Linkedin, Activity, Droplet, Zap } from "lucide-react"

export function Footer() {
  return (
    <footer className="relative bg-gradient-to-br from-[#0a0a14] via-[#0d1117] to-[#05050a] border-t border-primary/20 overflow-hidden">
      {/* HUD Background Pattern */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(rgba(45,212,191,.1)_1px,transparent_1px),linear-gradient(90deg,rgba(45,212,191,.1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
      </div>
      {/* Glow Effect */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-16 mb-20">
          {/* Brand Section */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-12 h-12 bg-primary/20 border border-primary/40 rounded-2xl shadow-[0_0_30px_rgba(45,212,191,0.3)]">
                <Droplet className="w-6 h-6 text-primary animate-pulse" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-2xl font-black tracking-tighter text-white uppercase italic">
                  Anemo<span className="text-primary">Scan</span>
                </h3>
                <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-white font-bold">Blood Health Diagnostics Unit</span>
              </div>
            </div>
            <p className="text-sm font-bold text-white leading-loose max-w-md">
              Harnessing proprietary <span className="text-primary font-medium">neural-architecture</span> for sub-perceptible hematological pattern recognition. We define the threshold of <span className="text-primary font-medium">preventive diagnostic telemetry</span>.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              {[Twitter, Linkedin, Github].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center hover:bg-primary/30 hover:border-primary hover:shadow-[0_0_20px_rgba(45,212,191,0.4)] transition-all group">
                  <Icon className="w-4 h-4 text-primary group-hover:text-white transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {/* HUD Navigation Modules */}
          {[
            { 
              title: 'Navigation', 
              icon: Zap, 
              links: [
                { name: 'Predict', href: '/predict' },
                { name: 'Blood', href: '/blood' },
                { name: 'About', href: '/about' },
                { name: 'Contact', href: '/contact' }
              ] 
            },
            { 
              title: 'System', 
              icon: Shield, 
              links: [
                { name: 'Neural Model', href: '/about' },
                { name: 'Protocols', href: '#' },
                { name: 'Diagnostics', href: '#' }
              ] 
            },
            { 
              title: 'Security', 
              icon: Mail, 
              links: [
                { name: 'Sovereignty', href: '#' },
                { name: 'Compliance', href: '#' },
                { name: 'Encryption', href: '#' }
              ] 
            },
          ].map((column, i) => (
            <div key={i}>
              <h4 className="text-[10px] font-mono font-black text-primary uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                <column.icon className="w-3 h-3 text-primary" />
                {column.title}
              </h4>
              <ul className="space-y-4">
                {column.links.map((link, j) => (
                  <li key={j}>
                    <Link href={link.href} className="text-xs font-bold uppercase tracking-widest text-white hover:text-primary transition-all flex items-center group">
                      <span className="w-0 group-hover:w-4 h-[2px] bg-primary shadow-[0_0_10px_rgba(45,212,191,0.8)] transition-all mr-0 group-hover:mr-3"></span>
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Global HUD Status Line */}
        <div className="border-t border-white/5 pt-12 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest">Systems Nominal</span>
            </div>
            <div className="h-4 w-[1px] bg-white/10 hidden md:block"></div>
            <p className="text-[10px] font-mono text-white font-bold uppercase tracking-widest">
              &copy; 2026 AnemoScan Diagnostics // v2.0.4 Clinical
            </p>
          </div>
          
          {/* Clinical Certificates */}
          <div className="flex items-center gap-8">
            {[
              { icon: Shield, label: 'HIPAA Secured' },
              { icon: Heart, label: 'Medical Tier' },
              { icon: Activity, label: 'Neural Precision' }
            ].map((badge, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-lg">
                <badge.icon className="w-3 h-3 text-primary" />
                <span className="text-[9px] font-mono font-bold text-primary/80 uppercase tracking-widest">{badge.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
