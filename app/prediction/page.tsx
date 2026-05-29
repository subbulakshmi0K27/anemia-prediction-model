'use client'

import { useEffect, useState } from 'react'
import { PredictionPage } from "@/components/prediction/prediction-page"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

interface PredictionData {
  age: number
  gender: string
  hemoglobin: string
  smokingStatus: string
  alcoholConsumption: string
  fatigue: string
  dizziness: string
  assessmentId: string
  storedAt: string
}

export default function Prediction() {
  const [predictionData, setPredictionData] = useState<PredictionData | null>(null)

  useEffect(() => {
    // Get prediction data from sessionStorage
    const storedData = sessionStorage.getItem('predictionData')
    if (storedData) {
      setPredictionData(JSON.parse(storedData))
      // Clear sessionStorage after loading
      sessionStorage.removeItem('predictionData')
    } else {
      // Fallback data if no stored data
      setPredictionData({
        age: 25,
        gender: 'female',
        hemoglobin: 'low',
        smokingStatus: 'yes',
        alcoholConsumption: 'no',
        fatigue: 'yes',
        dizziness: 'no',
        assessmentId: 'TEMP-' + Date.now(),
        storedAt: new Date().toISOString()
      })
    }
  }, [])

  if (!predictionData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          {/* Back Button */}
          <div className="flex justify-start mb-4">
            <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-all group">
              <ArrowLeft className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-600">Back</span>
            </Link>
          </div>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading prediction results...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="p-4">
        <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-all group">
          <ArrowLeft className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-600">Back</span>
        </Link>
      </div>
      <PredictionPage predictionData={predictionData} />
    </div>
  )
}
