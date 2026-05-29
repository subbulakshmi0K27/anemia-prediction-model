import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ContactForm } from "@/components/contact/contact-form"
import { Droplet, Activity, Shield, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a10] text-white selection:bg-primary/30">
      <Header />
      
      <main className="flex-1 py-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* HUD Ambient FX */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-4xl mx-auto relative z-10 w-full">
          
          {/* Back Button */}
          <div className="flex justify-start mb-8">
            <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-xl hover:bg-primary/20 hover:border-primary transition-all group">
              <ArrowLeft className="w-4 h-4 text-primary group-hover:text-white transition-colors" />
              <span className="text-[10px] font-mono font-bold text-primary group-hover:text-white uppercase tracking-widest">Back</span>
            </Link>
          </div>
          
          {/* HUD Header Area */}
          <div className="text-center mb-16 flex flex-col items-center">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 mb-8">
              <Droplet className="w-4 h-4 text-primary animate-pulse" />
              <span className="text-[10px] font-mono font-bold text-white uppercase tracking-[0.2em] leading-none">Global Communications Protocol</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tighter uppercase leading-none">
              Inquire <span className="text-primary italic">The Matrix</span>
            </h1>
            
            <p className="text-sm font-mono text-white font-bold uppercase tracking-[0.3em] leading-relaxed max-w-2xl mx-auto">
              Initialize secure transmission // Connect with AnemoScan neural support systems.
            </p>
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out fill-mode-forwards">
            <ContactForm />
          </div>
          
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: 'Neural Support', value: '24/7 Monitoring', icon: Activity },
              { label: 'Secure Channel', value: 'AES-256 Encrypted', icon: Shield },
              { label: 'Global Access', value: 'Distributed Nodes', icon: Droplet },
            ].map((item, i) => (
              <div key={i} className="glass p-6 rounded-2xl border border-white/5 flex flex-col items-center text-center space-y-3">
                <item.icon className="w-5 h-5 text-primary/60" />
                <div>
                  <p className="text-[10px] font-mono text-black font-bold uppercase tracking-widest mb-1">{item.label}</p>
                  <p className="text-xs font-black uppercase text-white">{item.value}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </main>
      <Footer />
    </div>
  )
}
