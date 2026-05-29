import { BloodAnalysisDashboard } from "@/components/blood-analysis"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function BloodPage() {
  return (
    <div className="min-h-screen bg-[#0a0a10]">
      {/* Back Button */}
      <div className="fixed top-24 left-4 z-40">
        <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-xl hover:bg-primary/20 hover:border-primary transition-all group">
          <ArrowLeft className="w-4 h-4 text-primary group-hover:text-white transition-colors" />
          <span className="text-[10px] font-mono font-bold text-primary group-hover:text-white uppercase tracking-widest">Back</span>
        </Link>
      </div>
      <BloodAnalysisDashboard />
    </div>
  )
}
