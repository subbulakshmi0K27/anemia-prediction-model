import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart, Activity, Shield, Sparkles, TrendingUp, Users, Clock, Award } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      {/* Animated Background with Grid */}
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='grid' width='60' height='60' patternUnits='userSpaceOnUse'%3E%3Cpath d='M 60 0 L 0 0 0 60' fill='none' stroke='rgba(255,255,255,0.05)' stroke-width='1'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23grid)'/%3E%3C/svg%3E")`
      }}></div>
      
      {/* Floating Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-tr from-pink-500/30 to-indigo-500/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      {/* Floating Medical Icons */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-32 left-16 animate-float">
          <Heart className="w-10 h-10 text-pink-400/50" />
        </div>
        <div className="absolute top-64 right-24 animate-float-delay-1">
          <Activity className="w-8 h-8 text-blue-400/50" />
        </div>
        <div className="absolute bottom-48 left-32 animate-float-delay-2">
          <Shield className="w-9 h-9 text-purple-400/50" />
        </div>
        <div className="absolute bottom-32 right-16 animate-float-delay-3">
          <Sparkles className="w-10 h-10 text-cyan-400/50" />
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Premium Badge */}
        <div className="inline-flex items-center gap-3 px-6 py-3 mb-10 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-md rounded-full border border-white/20 shadow-2xl">
          <Award className="w-5 h-5 text-yellow-400" />
          <span className="text-sm font-semibold text-white">Advanced AI Medical Technology</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black mb-8 leading-tight">
          <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-gradient">
            Anemia Risk
          </span>
          <span className="block bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent animate-gradient-delay-1">
            Prediction
          </span>
          <span className="block text-white/90 text-4xl sm:text-5xl lg:text-6xl mt-4">
            Powered by AI
          </span>
        </h1>

        {/* Enhanced Description */}
        <p className="text-xl sm:text-2xl text-white/80 mb-16 leading-relaxed max-w-5xl mx-auto font-light">
          Experience future of healthcare with our cutting-edge AI technology. 
          Get instant, accurate anemia risk assessment with personalized health insights 
          and comprehensive lifestyle analysis - all in under 30 seconds.
        </p>

        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16 max-w-5xl mx-auto">
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
            <div className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300 hover:scale-105">
              <TrendingUp className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
              <div className="text-4xl font-black text-white">98.5%</div>
              <div className="text-sm text-white/70 font-medium">Accuracy Rate</div>
            </div>
          </div>
          
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
            <div className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300 hover:scale-105">
              <Users className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <div className="text-4xl font-black text-white">50K+</div>
              <div className="text-sm text-white/70 font-medium">Users Helped</div>
            </div>
          </div>
          
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500/20 to-red-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
            <div className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300 hover:scale-105">
              <Clock className="w-8 h-8 text-pink-400 mx-auto mb-2" />
              <div className="text-4xl font-black text-white">&lt;30s</div>
              <div className="text-sm text-white/70 font-medium">Quick Results</div>
            </div>
          </div>
          
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
            <div className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300 hover:scale-105">
              <Shield className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
              <div className="text-4xl font-black text-white">24/7</div>
              <div className="text-sm text-white/70 font-medium">Available</div>
            </div>
          </div>
        </div>

        {/* Enhanced CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
          <Link href="/predict">
            <Button size="lg" className="group relative overflow-hidden w-full sm:w-auto bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 hover:from-cyan-600 hover:via-blue-600 hover:to-purple-600 text-white font-bold px-10 py-8 text-xl rounded-2xl shadow-2xl hover:shadow-cyan-500/25 transform hover:scale-105 transition-all duration-300 border-2 border-white/20">
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative flex items-center">
                <Activity className="w-6 h-6 mr-3 animate-pulse" />
                Start Assessment Now
              </span>
            </Button>
          </Link>
          
          <Link href="/about">
            <Button variant="outline" size="lg" className="group w-full sm:w-auto bg-white/10 backdrop-blur-md border-2 border-white/30 hover:border-white/60 hover:bg-white/20 text-white font-bold px-10 py-8 text-xl rounded-2xl transition-all duration-300 hover:scale-105">
              <span className="flex items-center">
                <Sparkles className="w-6 h-6 mr-3 group-hover:animate-spin" />
                Learn More
              </span>
            </Button>
          </Link>
        </div>

        {/* Enhanced Trust Indicators */}
        <div className="flex flex-wrap justify-center items-center gap-10 text-white/60 text-sm font-medium">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10">
            <Shield className="w-5 h-5 text-green-400" />
            <span>HIPAA Compliant</span>
          </div>
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10">
            <Heart className="w-5 h-5 text-red-400" />
            <span>Medical Grade</span>
          </div>
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10">
            <Activity className="w-5 h-5 text-blue-400" />
            <span>Real-time AI</span>
          </div>
        </div>
      </div>

      {/* Enhanced Scroll Indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-8 h-12 border-2 border-white/40 rounded-full flex justify-center backdrop-blur-sm bg-white/10">
          <div className="w-1.5 h-4 bg-gradient-to-b from-white/60 to-white rounded-full mt-3"></div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        @keyframes float-delay-1 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-25px) rotate(-5deg); }
        }
        @keyframes float-delay-2 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(3deg); }
        }
        @keyframes float-delay-3 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-30px) rotate(-3deg); }
        }
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes gradient-delay-1 {
          0%, 100% { background-position: 100% 50%; }
          50% { background-position: 0% 50%; }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-delay-1 { animation: float-delay-1 7s ease-in-out infinite; }
        .animate-float-delay-2 { animation: float-delay-2 8s ease-in-out infinite; }
        .animate-float-delay-3 { animation: float-delay-3 9s ease-in-out infinite; }
        .animate-gradient { 
          background-size: 200% 200%;
          animation: gradient 4s ease infinite;
        }
        .animate-gradient-delay-1 { 
          background-size: 200% 200%;
          animation: gradient-delay-1 5s ease infinite;
        }
      `}</style>
    </section>
  )
}
