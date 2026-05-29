"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Camera, RotateCw, Upload, AlertCircle, Eye, Loader2, Activity } from "lucide-react"
import { PredictionResult } from "./prediction-result"

export function CameraPrediction() {
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [prediction, setPrediction] = useState<any>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [isInitializing, setIsInitializing] = useState(false)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Check browser compatibility on mount and auto-start camera
  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.log('=== CAMERA SENSOR DETECTION ===')
      console.log('Browser info:', {
        userAgent: navigator.userAgent,
        hasWindow: typeof window !== 'undefined',
        hasNavigator: typeof navigator !== 'undefined',
        hasMediaDevices: !!navigator?.mediaDevices,
        hasGetUserMedia: !!navigator?.mediaDevices?.getUserMedia,
        isSecure: location.protocol === 'https:' || location.hostname === 'localhost',
        currentUrl: location.href,
        protocol: location.protocol,
        hostname: location.hostname
      })

      // Try multiple camera access methods
      const tryCameraAccess = async (): Promise<MediaStream | null> => {
        try {
          console.log('🎥 Attempting camera access...')
          
          let stream: MediaStream | null = null
          
          // Method 1: Standard getUserMedia
          if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            console.log('✅ Method 1: Standard getUserMedia available')
            stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { min: 640, ideal: 1280 },
              height: { min: 480, ideal: 720 }
            },
            audio: false
          })
            console.log('📹 Camera stream obtained successfully:', stream)
            return stream
          }
          
          // Method 2: Legacy getUserMedia (for older browsers)
          else if ((navigator as any).getUserMedia) {
            console.log('✅ Method 2: Legacy getUserMedia available')
            stream = await new Promise<MediaStream>((resolve, reject) => {
              (navigator as any).getUserMedia({
                video: true,
                audio: false
              }, resolve, reject)
            })
            console.log('📹 Legacy camera stream obtained:', stream)
            return stream
          }
          
          // Method 3: WebKit prefix
          else if ((navigator as any).webkitGetUserMedia) {
            console.log('✅ Method 3: WebKit getUserMedia available')
            stream = await new Promise<MediaStream>((resolve, reject) => {
              (navigator as any).webkitGetUserMedia({
                video: true,
                audio: false
              }, resolve, reject)
            })
            console.log('📹 WebKit camera stream obtained:', stream)
            return stream
          }
          
          // Method 4: Moz prefix
          else if ((navigator as any).mozGetUserMedia) {
            console.log('✅ Method 4: Mozilla getUserMedia available')
            stream = await new Promise<MediaStream>((resolve, reject) => {
              (navigator as any).mozGetUserMedia({
                video: true,
                audio: false
              }, resolve, reject)
            })
            console.log('📹 Mozilla camera stream obtained:', stream)
            return stream
          }
          
          throw new Error('No camera access method available')
          
        } catch (error) {
          console.error('❌ Camera access failed:', error)
          throw error
        }
      }

      // Check security context
      const isSecure = location.protocol === 'https:' || 
                       location.hostname === 'localhost' || 
                       location.hostname === '127.0.0.1' ||
                       location.hostname.startsWith('192.168.') ||
                       location.hostname.startsWith('10.')
      
      if (!isSecure) {
        console.log('🔒 Not secure connection')
        setCameraError('Camera access requires HTTPS connection. Please use https:// or localhost, or upload an image below.')
        return
      }
      
      // Try to access camera
      setIsInitializing(true)
      setCameraError(null)
      
      const timer = setTimeout(async () => {
        try {
          console.log('🚀 Starting camera initialization...')
          const stream = await tryCameraAccess()
          
          if (videoRef.current && stream) {
            console.log('📺 Setting up video element...')
            videoRef.current.srcObject = stream
            streamRef.current = stream
            
            videoRef.current.onloadedmetadata = () => {
              if (videoRef.current) {
                console.log('▶️ Video metadata loaded, playing...')
                setIsCameraActive(true) // Set active as soon as metadata is loaded
                videoRef.current.play().then(() => {
                  console.log('🎉 Camera successfully activated!')
                  setIsInitializing(false)
                  setCameraError(null)
                }).catch((error) => {
                  console.error('❌ Video play error:', error)
                  setCameraError('Video playback failed. Tap the screen to start the camera feed.')
                  setIsInitializing(false)
                })
              }
            }
            
            videoRef.current.onerror = (error) => {
              console.error('❌ Video element error:', error)
              setCameraError('Video element error. Please refresh the page or upload an image below.')
              setIsCameraActive(false)
              setIsInitializing(false)
            }
          }
          
        } catch (error: any) {
          console.error('❌ Camera initialization failed:', error)
          setIsInitializing(false)
          
          let errorMessage = 'Camera sensor not available. '
          if (error.name === 'NotAllowedError') {
            errorMessage = 'Camera access denied. Please click the camera icon in your browser address bar to allow permissions.'
          } else if (error.name === 'NotFoundError') {
            errorMessage = 'No camera device detected. Please ensure your camera is connected.'
          } else if (error.name === 'NotReadableError') {
            errorMessage = 'Camera hardware is busy. Please close other applications using the camera.'
          } else if (error.name === 'OverconstrainedError') {
            errorMessage = 'Your camera does not meet the required specifications.'
          } else {
            errorMessage = 'Camera sensor initialization failed. Please use the manual upload option below.'
          }
          
          setCameraError(errorMessage)
        }
      }, 1000)

      return () => clearTimeout(timer)
    }
  }, [])

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track: MediaStreamTrack) => track.stop())
      }
    }
  }, [])

  const forceStartCamera = async () => {
    console.log('🚀 FORCE START CAMERA - Direct Approach')
    
    if (typeof window === 'undefined') {
      alert('❌ Camera not available in this environment')
      return
    }
    
    setIsInitializing(true)
    setCameraError(null)
    
    try {
      // Direct approach - try most common method first
      console.log('📹 Attempting direct camera access...')
      
      let stream: MediaStream | null = null
      
      // Try modern approach
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        console.log('✅ Modern getUserMedia available')
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { min: 640, ideal: 1280 },
              height: { min: 480, ideal: 720 }
            },
            audio: false
          })
          console.log('🎉 Modern camera stream obtained:', stream)
        } catch (err) {
          console.error('❌ Modern method failed:', err)
          throw err
        }
      }
      
      // Fallback to legacy methods
      if (!stream && (navigator as any).getUserMedia) {
        console.log('✅ Trying legacy getUserMedia')
        try {
          stream = await new Promise<MediaStream>((resolve, reject) => {
            (navigator as any).getUserMedia({
              video: true,
              audio: false
            }, resolve, reject)
          })
          console.log('🎉 Legacy camera stream obtained:', stream)
        } catch (err) {
          console.error('❌ Legacy method failed:', err)
          throw err
        }
      }
      
      if (stream && videoRef.current) {
        console.log('📺 Setting video stream...')
        videoRef.current.srcObject = stream
        streamRef.current = stream
        
        // Force play with user interaction
        const playVideo = () => {
          if (videoRef.current) {
            setIsCameraActive(true) // Show video immediately
            videoRef.current.play().then(() => {
              console.log('🎊 CAMERA SUCCESSFULLY ACTIVATED! 🎥')
              setIsInitializing(false)
              setCameraError(null)
            }).catch((error) => {
              console.error('❌ Video play failed:', error)
              setCameraError('Video playback blocked. Tap the "Play" button above to start the feed.')
              setIsInitializing(false)
            })
          }
        }
        
        videoRef.current.onloadedmetadata = () => {
          console.log('📹 Video metadata loaded')
          playVideo()
        }
        
        // Fallback: try to play immediately
        setTimeout(() => {
          if (!isCameraActive) {
            console.log('🔄 Forcing video play...')
            playVideo()
          }
        }, 1000)
      } else {
        // Don't throw error, just show upload option
        console.log('📸 Camera not available, showing upload option')
        setCameraError('Camera not available in this browser. Please use the upload option below for anemia prediction.')
        setIsInitializing(false)
      }
      
    } catch (error: any) {
      console.error('❌ Force camera start failed:', error)
      setIsInitializing(false)
      
      let errorMsg = 'Camera not accessible. '
      if (error.name === 'NotAllowedError') {
        errorMsg = '🚫 Camera permission denied. Please:\n1. Click camera icon 📷 in your browser address bar\n2. Allow camera access\n3. Refresh this page'
      } else if (error.name === 'NotFoundError') {
        errorMsg = '📷 No camera found. Please:\n1. Connect a camera device\n2. Check if camera is working in other apps\n3. Try again'
      } else if (error.name === 'NotReadableError') {
        errorMsg = '🔄 Camera busy. Please:\n1. Close other apps using camera\n2. Refresh this page\n3. Try again'
      } else {
        errorMsg = '⚠️ Camera error. Please:\n1. Use Chrome, Firefox, or Edge\n2. Allow camera permissions\n3. Try upload option below'
      }
      
      setCameraError(errorMsg)
    }
  }

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsCameraActive(false)
  }, [])

  const analyzeImageWithUrl = useCallback(async (imageUrl: string) => {
    if (!imageUrl) {
      setCameraError('No image to analyze. Please capture or upload an image first.')
      return
    }

    setIsProcessing(true)
    setCameraError(null)
    
    try {
      console.log('Starting image analysis...')
      
      // Convert base64 to blob for sending to backend
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      
      // Create form data for image upload
      const formData = new FormData()
      formData.append('image', blob, 'eye-image.jpg')
      
      // Use the app route directly so camera prediction works even without the Python server.
      const API_URL = '/api/predict-image'
      console.log('Sending image for analysis:', API_URL)
      
      const apiResponse = await fetch(API_URL, {
        method: 'POST',
        body: formData,
      })

      if (!apiResponse.ok) {
        const errorData = await apiResponse.json().catch(() => ({}))
        throw new Error(errorData.message || `Server error: ${apiResponse.status}`)
      }

      const result = await apiResponse.json()
      console.log('Analysis result:', result)
      
      // Normalize field names from backend response
      const normalizedResult = {
        ...result,
        riskLevel: result.riskLevel || result.risk_level,
        riskScore: result.riskScore ?? result.risk_score,
        confidence: result.confidence,
        anemiaStatus: result.anemiaStatus,
        recommendation: result.recommendation,
        recommendations: result.recommendations || [],
        predicted_hemoglobin: result.predicted_hemoglobin,
        analysis_method: result.analysis_method,
      }
      
      setPrediction(normalizedResult)
      setShowResult(true)
      
    } catch (error) {
      console.error('Image analysis error:', error)
      let errorMessage = 'Failed to analyze image.'
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = 'Cannot analyze the image right now. Please try again with another image.'
      } else if (error instanceof Error) {
        errorMessage = error.message
      }
      
      setCameraError(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }, [])

  const analyzeImage = useCallback(async () => {
    if (capturedImage) {
      await analyzeImageWithUrl(capturedImage)
    }
  }, [capturedImage, analyzeImageWithUrl])

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')
      
      if (context) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        context.drawImage(video, 0, 0, canvas.width, canvas.height)
        
        const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8)
        setCapturedImage(imageDataUrl)
        stopCamera()
        
        // Trigger analysis immediately
        analyzeImageWithUrl(imageDataUrl)
      }
    }
  }, [stopCamera, analyzeImageWithUrl])

  const retakePhoto = useCallback(() => {
    setCapturedImage(null)
    setCameraError(null)
    forceStartCamera()
  }, [])

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('🔥 File upload triggered')
    const file = event.target.files?.[0]
    console.log('📁 Selected file:', file?.name, file?.type, file?.size)
    
    if (!file) {
      console.log('❌ No file selected')
      return
    }
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      console.log('❌ Invalid file type:', file.type)
      setCameraError('Please select a valid image file (JPG, PNG, etc.)')
      return
    }
    
    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      console.log('❌ File too large:', file.size)
      setCameraError('Image file is too large. Please select an image smaller than 10MB.')
      return
    }
    
    // Clear any previous errors
    setCameraError(null)
    stopCamera()
    
    console.log('📖 Starting file read...')
    const reader = new FileReader()
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string
      console.log('✅ File read successfully, setting captured image and triggering analysis')
      setCapturedImage(imageUrl)
      // Pass imageUrl directly — don't rely on state, which is async
      analyzeImageWithUrl(imageUrl)
    }
    
    reader.onerror = (error) => {
      console.error('❌ FileReader error:', error)
      setCameraError('Failed to read the image file. Please try again.')
    }
    
    reader.readAsDataURL(file)
  }, [stopCamera, analyzeImageWithUrl])

  const reset = useCallback(() => {
    setCapturedImage(null)
    setShowResult(false)
    setPrediction(null)
    setCameraError(null)
    stopCamera()
  }, [stopCamera])

  if (showResult && prediction) {
    return <PredictionResult prediction={prediction} onReset={reset} />
  }

  return (
    <div className="w-full relative">
      {/* Target Reticle Overlay */}
      <div className="hidden md:block absolute -left-12 top-1/2 -translate-y-1/2 w-8 h-[1px] bg-primary/50"></div>
      <div className="hidden md:block absolute -right-12 top-1/2 -translate-y-1/2 w-8 h-[1px] bg-primary/50"></div>
      
      <div className="glass dark:glass w-full max-w-4xl mx-auto rounded-3xl border border-primary/20 bg-background/60 shadow-2xl relative overflow-hidden">
        {/* HUD Corners */}
        <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-primary/50 rounded-tl-3xl opacity-70"></div>
        <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-primary/50 rounded-tr-3xl opacity-70"></div>
        <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-primary/50 rounded-bl-3xl opacity-70"></div>
        <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-primary/50 rounded-br-3xl opacity-70"></div>

        <div className="p-8 border-b border-white/10 relative overflow-hidden bg-gradient-to-b from-primary/5 to-transparent">
          <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] opacity-20 pointer-events-none"></div>
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 relative">
              <Eye className="w-6 h-6 text-primary relative z-10" />
              <div className="absolute inset-0 rounded-full animate-ping opacity-30 bg-primary"></div>
            </div>
            <div>
              <h2 className="text-2xl font-black text-foreground uppercase tracking-widest text-glow">
                Optical Scanner
              </h2>
              <p className="text-muted-foreground font-mono text-xs tracking-widest uppercase mt-1">
                Conjunctival Pallor Detection Pipeline Active
              </p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Camera View Area */}
          {!capturedImage && (
            <div className="space-y-6">
              <div className="relative rounded-2xl overflow-hidden glass border border-primary/20 bg-black shadow-[0_0_30px_rgba(45,212,191,0.1)]" style={{ minHeight: '400px' }}>
                
                {/* Scanner Frame UI (always visible) */}
                <div className="absolute inset-0 z-10 pointer-events-none">
                  {isCameraActive && (
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-primary animate-scan shadow-[0_0_15px_rgba(45,212,191,1)]"></div>
                  )}
                  {/* Crosshairs */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[100px] border border-primary/30 rounded-[50%] opacity-50 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-primary/50"></div>
                  </div>
                  <div className="absolute top-4 left-4 text-primary font-mono text-xs opacity-70">REC // {isCameraActive ? 'ACTIVE' : 'STANDBY'}</div>
                  <div className="absolute bottom-4 right-4 text-primary font-mono text-xs opacity-70">1080P_60FPS</div>
                </div>

                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  onClick={() => videoRef.current?.play()} // Manual play on click
                  className={`w-full h-full object-cover absolute inset-0 ${isCameraActive ? 'opacity-100' : 'opacity-0'}`}
                />

                {/* Manual Play Overlay Fallback */}
                {isCameraActive && videoRef.current?.paused && (
                  <div 
                    className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 cursor-pointer"
                    onClick={() => videoRef.current?.play()}
                  >
                    <div className="text-center">
                      <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center border border-primary animate-pulse mx-auto mb-4">
                        <Activity className="size-8 text-primary" />
                      </div>
                      <p className="text-white font-bold uppercase tracking-widest text-sm">Tap to Start Feed</p>
                    </div>
                  </div>
                )}
                
                {isCameraActive ? null : isInitializing ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-zinc-950">
                    <div className="text-center space-y-6">
                      <div className="relative inline-flex">
                        <Loader2 className="w-16 h-16 text-primary animate-spin opacity-80" />
                        <div className="absolute inset-0 border-4 border-primary/20 rounded-full border-t-primary animate-spin duration-1000"></div>
                      </div>
                      <div>
                        <p className="text-primary font-mono font-bold uppercase tracking-widest text-sm mb-2">Initializing Sensor</p>
                        <p className="text-muted-foreground text-xs uppercase tracking-wider">Awaiting User Permissions...</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-zinc-950 p-8">
                    <div className="text-center space-y-6 max-w-md w-full">
                      <div className="w-20 h-20 mx-auto bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                        <Camera className="w-8 h-8 text-muted-foreground opacity-50" />
                      </div>
                      
                      {/* Diagnostic Tools */}
                      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-6 relative overflow-hidden text-left">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-yellow-500/50"></div>
                        <p className="text-yellow-500 font-mono text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" /> Sensor Offline
                        </p>
                        
                        <div className="space-y-3">
                          <Button 
                            onClick={async () => {
                              try {
                                if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                                  await navigator.mediaDevices.getUserMedia({video: true})
                                  window.location.reload()
                                }
                              } catch(e) { /* ignore */ }
                            }}
                            variant="outline"
                            className="w-full bg-zinc-950 border-zinc-800 hover:bg-zinc-800 hover:text-white"
                          >
                            <Loader2 className="w-4 h-4 mr-2" /> Run Diagnostics
                          </Button>
                          
                          <Button 
                            onClick={forceStartCamera}
                            className="w-full btn-primary text-black font-bold uppercase tracking-wider text-xs"
                          >
                            <Camera className="w-4 h-4 mr-2" />
                            Open Camera
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {isCameraActive && (
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Button 
                    onClick={capturePhoto} 
                    className="h-14 px-8 rounded-xl btn-primary font-black uppercase tracking-widest shadow-[0_0_30px_rgba(45,212,191,0.3)] hover:scale-105 transition-transform"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
                      Capture Image
                    </div>
                  </Button>
                  <Button 
                    onClick={stopCamera} 
                    variant="outline"
                    className="h-14 px-8 rounded-xl bg-transparent border-white/10 hover:bg-white/5 font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Deactivate Camera
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Captured Preview */}
          {capturedImage && (
            <div className="space-y-6 animate-in zoom-in-95 duration-500">
              <div className="relative rounded-2xl overflow-hidden glass border border-primary/40 bg-black shadow-[0_0_50px_rgba(45,212,191,0.2)] group">
                {/* HUD Overlay on Picture */}
                <div className="absolute inset-0 bg-primary/10 mix-blend-overlay pointer-events-none z-10"></div>
                <div className="absolute top-4 left-4 z-20 text-primary font-mono text-xs font-bold">ANALYSIS_READY</div>
                <div className={`absolute inset-0 z-20 pointer-events-none transition-opacity flex items-center justify-center bg-black/40 backdrop-blur-sm ${isProcessing ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                  <div className="text-center space-y-4">
                    <Activity className={`w-16 h-16 text-primary ${isProcessing ? 'animate-bounce' : 'animate-pulse'}`} />
                    {isProcessing && (
                      <div className="space-y-2">
                        <p className="text-primary font-mono text-sm font-bold uppercase tracking-widest animate-pulse">Analyzing Conjunctival Redness</p>
                        <div className="w-32 h-1 bg-white/10 rounded-full mx-auto overflow-hidden">
                          <div className="h-full bg-primary animate-progress-indefinite"></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <img
                  src={capturedImage}
                  alt="Subject Preview"
                  className="w-full h-auto object-cover max-h-[500px]"
                />
              </div>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                {!isProcessing && (
                  <>
                    <Button 
                      onClick={retakePhoto} 
                      variant="outline"
                      className="h-14 px-8 rounded-xl bg-transparent border-white/10 hover:bg-white/5 font-bold uppercase tracking-wider text-muted-foreground"
                    >
                      <RotateCw className="w-4 h-4 mr-2" /> Retake
                    </Button>
                  </>
                )}
                {isProcessing && (
                  <div className="h-14 flex items-center px-8 text-primary font-mono text-xs uppercase tracking-widest bg-primary/10 rounded-xl border border-primary/20">
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> 
                    Streaming to Neural API...
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Fallback Manual Upload Dropzone */}
          {!capturedImage && (
            <div className="pt-8 mt-8 border-t border-white/5 relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1 bg-background text-[10px] font-mono tracking-widest text-muted-foreground uppercase border border-white/5 rounded-full">
                Secondary Method
              </div>
              
              <div 
                className="group relative cursor-pointer"
                onClick={() => {
                  const input = document.getElementById('enhanced-file-input') as HTMLInputElement
                  if (input) input.click()
                }}
              >
                <div className="absolute inset-0 bg-primary/5 rounded-2xl blur-xl group-hover:bg-primary/20 transition-all duration-500"></div>
                <div className="relative border border-dashed border-primary/30 rounded-2xl p-10 bg-black/40 hover:bg-black/60 transition-colors flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                    <Upload className="w-8 h-8 text-primary" />
                  </div>
                  <h4 className="text-xl font-bold uppercase tracking-wider text-glow mb-2">Upload Subject Image</h4>
                  <p className="text-sm font-mono text-muted-foreground max-w-sm">
                    Supply a high-resolution optical image for neural network processing.
                  </p>
                  <p className="text-[10px] text-primary/50 font-mono tracking-widest mt-6 uppercase">
                    Supported: JPG/PNG • Max Payload: 10MB
                  </p>
                </div>
                
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="enhanced-file-input"
                />
              </div>
            </div>
          )}

          {/* Error Banner */}
          {cameraError && (
            <div className="glass border border-red-500/50 p-4 rounded-xl bg-red-500/10 flex gap-4 items-center">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-200 font-mono font-medium">{cameraError}</p>
            </div>
          )}

          {/* Protocol Instructions */}
          {!capturedImage && (
            <div className="bg-black/20 border border-white/5 rounded-xl p-6">
              <h5 className="font-mono text-[10px] font-bold tracking-widest text-primary uppercase mb-4 opacity-70">Capture Protocol Guidelines</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-8">
                {[
                  "Ensure optimal ambient lighting (>300 lux)",
                  "Maintain fixed focus on optical region",
                  "Remove visual obstructions (glasses, hair)",
                  "Keep subject eyes wide",
                  "Eliminate motion blur/shatter"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/50"></div>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Hidden Canvas Context */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  )
}
