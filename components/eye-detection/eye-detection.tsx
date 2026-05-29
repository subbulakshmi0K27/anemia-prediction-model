"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Camera, Upload, Eye, AlertCircle, Loader2 } from "lucide-react"

interface EyeDetectionProps {
  onDetectionComplete?: (result: EyeDetectionResult) => void
  userId?: number
  assessmentId?: number
}

interface EyeDetectionResult {
  prediction: string
  confidence: number
  pallorScore: number
  conjunctivaColor: string
  imagePath: string
  imageName: string
}

export function EyeDetection({ onDetectionComplete, userId, assessmentId }: EyeDetectionProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<EyeDetectionResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isCameraActive, setIsCameraActive] = useState(false)

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setSelectedImage(result)
        setResult(null)
        setError(null)
        
        // AUTO-TRIGGER ANALYSIS
        setTimeout(() => {
          analyzeEyeImageFromUrl(result)
        }, 100)
      }
      reader.readAsDataURL(file)
    }
  }

  const startCamera = async () => {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } 
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsCameraActive(true) // Visibility early
        
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(e => {
            console.error("Autoplay blocked:", e)
            setError("Playback blocked. Tap the screen to start the camera view.")
          })
        }
      }
    } catch (err) {
      setError("Camera access denied. Please click the camera icon in your address bar to allow permissions.")
    }
  }

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(track => track.stop())
      videoRef.current.srcObject = null
      setIsCameraActive(false)
    }
  }

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas")
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0)
        const dataUrl = canvas.toDataURL("image/jpeg")
        setSelectedImage(dataUrl)
        stopCamera()
        setResult(null)
        setError(null)
        
        // AUTO-TRIGGER ANALYSIS
        setTimeout(() => {
          analyzeEyeImageFromUrl(dataUrl)
        }, 300)
      }
    }
  }

  const analyzeEyeImageFromUrl = async (imageUrl: string) => {
    if (!imageUrl) return

    setIsAnalyzing(true)
    setError(null)

    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const file = new File([blob], "eye-image.jpg", { type: "image/jpeg" })

      const formData = new FormData()
      formData.append("image", file)
      if (userId) formData.append("userId", userId.toString())
      if (assessmentId) formData.append("assessmentId", assessmentId.toString())

      const apiResponse = await fetch("/api/eye-detection", {
        method: "POST",
        body: formData,
      })

      if (apiResponse.ok) {
        const result = await apiResponse.json()
        setResult(result)
        onDetectionComplete?.(result)
      } else {
        const errorData = await apiResponse.json()
        setError(errorData.error || "Failed to analyze eye image")
      }
    } catch (err) {
      setError("Network error. Please try again.")
    } finally {
      setIsAnalyzing(false)
    }
  }

  // Preserve the original analyzeEyeImage for backward compatibility if needed
  const analyzeEyeImage = () => analyzeEyeImageFromUrl(selectedImage || "")

  const resetImage = () => {
    setSelectedImage(null)
    setResult(null)
    setError(null)
    stopCamera()
  }

  return (
    <div className="w-full">
      <div className="space-y-6">
        {error && (
          <Alert variant="destructive" className="bg-red-500/10 border-red-500/50 text-red-400 rounded-xl">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs font-mono uppercase tracking-widest">{error}</AlertDescription>
          </Alert>
        )}

        {!selectedImage ? (
          <div className="space-y-4">
            {/* Camera / Upload Section */}
            <div className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-500 ${isCameraActive ? 'border-primary/50' : 'border-white/10 hover:border-white/20'}`}>
              
              {/* Camera Feed Context (Always in DOM to prevent Ref race conditions) */}
              <div className={`${isCameraActive ? 'block' : 'hidden'} w-full p-6 animate-in fade-in duration-500`}>
                <div className="w-full relative group">
                  <div className="aspect-video w-full max-w-lg mx-auto rounded-xl overflow-hidden bg-black/40 border border-primary/30 relative shadow-2xl">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      onClick={() => videoRef.current?.play()}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Scanner HUD FX */}
                    <div className="absolute inset-0 pointer-events-none border-[1px] border-primary/20">
                      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary/60"></div>
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary/60"></div>
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary/60"></div>
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary/60"></div>
                      <div className="absolute top-1/2 left-0 w-full h-[1px] bg-primary/30 animate-scan shadow-[0_0_10px_rgba(45,212,191,0.5)]"></div>
                    </div>

                    {/* Manual Play Fallback */}
                    {videoRef.current?.paused && isCameraActive && (
                      <div 
                        className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 cursor-pointer"
                        onClick={() => videoRef.current?.play()}
                      >
                        <p className="text-white font-mono text-xs font-bold uppercase tracking-widest animate-pulse">Tap to Start Feed</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 justify-center mt-6">
                    <Button onClick={capturePhoto} className="btn-primary h-12 px-8 rounded-xl font-bold uppercase tracking-widest text-xs">
                      <Camera className="w-4 h-4 mr-2 animate-pulse" />
                      Capture Photogram
                    </Button>
                    <Button variant="outline" onClick={stopCamera} className="h-12 px-8 rounded-xl font-bold uppercase tracking-widest text-xs border-white/10">
                      Deactivate
                    </Button>
                  </div>
                </div>
              </div>

              {/* Offline / Start State */}
              <div className={`${!isCameraActive ? 'flex' : 'hidden'} min-h-[300px] flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-500`}>
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto border border-white/10 group-hover:border-primary/30 group-hover:bg-primary/5 transition-all">
                  <Camera className="w-10 h-10 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground mb-2">Optical Sensor Offline</h3>
                  <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">
                    Activate your device camera or upload a high-resolution eye image for pallor analysis.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button onClick={startCamera} className="btn-primary h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-xs">
                      <Camera className="w-4 h-4 mr-2" />
                      Open Camera
                    </Button>
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="h-12 px-6 rounded-xl font-bold uppercase tracking-widest text-xs border-white/10">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Image
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Selected Image Preview with Analysis Overlay */}
            <div className="relative aspect-video w-full max-w-lg mx-auto rounded-2xl overflow-hidden border border-white/10 group shadow-2xl">
              <img
                src={selectedImage}
                alt="Eye Analysis Source"
                className="w-full h-full object-cover"
              />
              
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-2 border-primary/20 border-t-primary animate-spin"></div>
                    <Eye className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-primary animate-pulse" />
                  </div>
                  <div className="text-center">
                    <p className="text-primary font-mono text-xs font-bold uppercase tracking-widest animate-pulse">Analyzing Redness Index</p>
                    <div className="w-32 h-1 bg-white/10 rounded-full mx-auto mt-2 overflow-hidden">
                      <div className="h-full bg-primary animate-progress-indefinite"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Clinical Analysis Report (Appears after analysis) */}
            {result && !isAnalyzing && (
              <div className="animate-in fade-in slide-in-from-top-4 duration-700">
                <div className={`p-6 rounded-2xl border backdrop-blur-md relative overflow-hidden ${
                  result.prediction === 'Anemic' 
                    ? 'bg-red-500/5 border-red-500/20' 
                    : 'bg-emerald-500/5 border-emerald-500/20'
                }`}>
                  {/* Result Accent */}
                  <div className={`absolute top-0 left-0 w-1 h-full ${
                    result.prediction === 'Anemic' ? 'bg-red-500' : 'bg-emerald-500'
                  }`}></div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                      <h4 className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-[0.2em]">Diagnostic Outcome</h4>
                      <div className={`text-2xl font-black uppercase tracking-tight ${
                        result.prediction === 'Anemic' ? 'text-red-400' : 'text-emerald-400'
                      }`}>
                        {result.prediction === 'Anemic' ? 'Positive: Anemic Markers Detected' : 'Negative: Normal Redness Index'}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-6">
                      <div>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase mb-1">Assessment</p>
                        <p className="text-sm font-bold text-foreground uppercase tracking-widest">{result.prediction}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase mb-1">Hb Estimate</p>
                        <p className={`text-xl font-black ${result.prediction === 'Anemic' ? 'text-red-400' : 'text-emerald-400'}`}>
                          {result.predicted_hemoglobin || "---"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase mb-1">Red Index</p>
                        <p className="text-xl font-bold text-foreground">{(result.pallorScore / 100).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                    <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">
                      Protocol: Redness Index Analysis V2.0
                    </p>
                    <div className="flex gap-2">
                       <Button variant="ghost" onClick={resetImage} className="h-8 px-4 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-white/5">
                        Reset Scanner
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              {!isAnalyzing && !result && (
                <Button variant="outline" onClick={resetImage} className="h-12 px-8 rounded-xl font-bold uppercase tracking-widest text-xs border-white/10 hover:bg-white/5 transition-all">
                  Reset Scanner
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
