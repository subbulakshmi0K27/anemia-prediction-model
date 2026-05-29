"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Menu, X, HeartPulse, Shield, LogOut, User, Droplet, TestTube, Heart } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"

// Header component for navigation

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navItems = [
    { name: 'Home', href: '/', icon: HeartPulse },
    { name: 'Predict', href: '/predict', icon: TestTube },
    { name: 'Blood', href: '/blood', icon: Heart },
    { name: 'About', href: '/about', icon: Shield },
    { name: 'Contact', href: '/contact', icon: Droplet },
  ]

  return (
    <header 
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        scrolled 
          ? "bg-gradient-to-r from-[#0a0a14]/95 via-[#0d1117]/95 to-[#05050a]/95 backdrop-blur-xl border-b border-primary/30 shadow-[0_4px_30px_rgba(45,212,191,0.15)]" 
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-24">
          {/* Logo */}
          <Link 
            href="/" 
            className="flex items-center space-x-4 group"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-primary/20 border border-primary/40 shadow-[0_0_25px_rgba(45,212,191,0.3)] group-hover:border-primary group-hover:shadow-[0_0_35px_rgba(45,212,191,0.5)] transition-all duration-500 overflow-hidden">
              <div className="absolute inset-0 bg-primary/30 group-hover:translate-x-full transition-transform duration-700 ease-in-out -skew-x-12 translate-x-[-150%]"></div>
              <Droplet className="w-5 h-5 text-primary animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tighter text-white uppercase italic group-hover:text-primary transition-colors">
                Anemo<span className="text-primary group-hover:text-white transition-colors">Scan</span>
              </span>
              <span className="text-[9px] uppercase font-mono tracking-[0.4em] text-primary/70 font-bold">Blood Health Diagnostics</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 bg-primary/10 backdrop-blur-md px-2 py-1.5 rounded-2xl border border-primary/30">
            {navItems.map((item) => {
              const IconComponent = item.icon
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="relative px-5 py-2.5 text-[10px] font-mono font-bold uppercase tracking-widest text-white/60 hover:text-primary transition-all rounded-xl hover:bg-primary/20 group"
                >
                  <div className="flex items-center space-x-2">
                    <IconComponent className="w-3.5 h-3.5 text-primary/60 group-hover:text-primary transition-opacity" />
                    <span>{item.name}</span>
                  </div>
                </Link>
              )
            })}
          </nav>

          {/* User Actions */}
          <div className="hidden md:flex items-center space-x-6">
            {isAuthenticated ? (
              <div className="flex items-center space-x-5">
                <Link href="/profile" className="flex items-center space-x-3 px-4 py-2 bg-primary/10 border border-primary/30 rounded-xl hover:bg-primary/20 hover:border-primary transition-all cursor-pointer group">
                  <User className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest group-hover:text-primary transition-colors">
                    {user?.name || user?.email}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 hover:bg-rose-500/40 hover:border-rose-500 text-rose-400 hover:text-white transition-all shadow-[0_0_15px_rgba(244,63,94,0.2)]"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link href="/predict">
                <button className="btn-primary px-8 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(45,212,191,0.2)] flex items-center space-x-3 group">
                  <span>Initialize</span>
                  <TestTube className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
                </button>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-3 rounded-xl bg-primary/20 border border-primary/40 hover:bg-primary/30 hover:border-primary transition-all shadow-[0_0_15px_rgba(45,212,191,0.2)]"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-primary" />
              ) : (
                <Menu className="w-6 h-6 text-primary" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div 
        className={`md:hidden absolute top-full left-0 w-full glass-dark border-b border-border/50 overflow-hidden transition-all duration-300 ease-in-out ${
          mobileMenuOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 py-6 space-y-4">
          {/* Mobile Menu Logo */}
          <div className="flex items-center space-x-3 pb-4 border-b border-primary/20">
            <div className="flex items-center justify-center w-10 h-10 bg-primary/20 border border-primary/40 rounded-xl shadow-[0_0_20px_rgba(45,212,191,0.3)]">
              <Droplet className="w-5 h-5 text-primary animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black tracking-tighter text-white uppercase italic">
                Anemo<span className="text-primary">Scan</span>
              </span>
              <span className="text-[9px] uppercase font-mono tracking-[0.3em] text-primary/60 font-bold">Blood Health Diagnostics</span>
            </div>
          </div>
          {navItems.map((item) => {
            const IconComponent = item.icon
            return (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center space-x-3 px-4 py-3 rounded-2xl text-base font-medium text-white/70 hover:text-primary hover:bg-primary/10 transition-all duration-300"
                onClick={() => setMobileMenuOpen(false)}
              >
                <IconComponent className="w-5 h-5 text-primary/60" />
                <span>{item.name}</span>
              </Link>
            )
          })}
          
          <div className="pt-4 mt-2 border-t border-border/30">
            {isAuthenticated ? (
              <button
                onClick={() => {
                  logout()
                  setMobileMenuOpen(false)
                }}
                className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-destructive/10 text-destructive font-semibold rounded-2xl hover:bg-destructive/20 transition-all duration-300"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <Link href="/predict" onClick={() => setMobileMenuOpen(false)}>
                <button className="w-full btn-primary flex items-center justify-center space-x-2 px-6 py-3 font-semibold rounded-2xl">
                  <TestTube className="w-5 h-5" />
                  <span>Start Analysis</span>
                </button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
