"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Download, FileSpreadsheet, Database, TrendingUp } from "lucide-react"
import { useAnalytics } from "@/hooks/use-analytics"

export function ExportButton() {
  const [isExporting, setIsExporting] = useState(false)
  const { trackExportDownload } = useAnalytics()

  const handleExport = async () => {
    try {
      setIsExporting(true)
      
      // Track export download action
      trackExportDownload('comprehensive_anemia_report')
      
      const response = await fetch('/api/export')
      
      if (!response.ok) {
        throw new Error('Failed to export data')
      }
      
      // Get the blob from the response
      const blob = await response.blob()
      
      // Create a download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `comprehensive-anemia-report-${new Date().toISOString().split('T')[0]}.csv`
      
      // Trigger the download
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      // Clean up the URL
      window.URL.revokeObjectURL(url)
      
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export data. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Button
      onClick={handleExport}
      disabled={isExporting}
      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 text-lg shadow-lg transform transition-all duration-200 hover:scale-105 border-0"
    >
      <span className="flex items-center">
        {isExporting ? (
          <>
            <Database className="w-6 h-6 mr-3 animate-spin" />
            Exporting Data...
          </>
        ) : (
          <>
            <Download className="w-6 h-6 mr-3" />
            Export Assessment Data
          </>
        )}
      </span>
    </Button>
  )
}
