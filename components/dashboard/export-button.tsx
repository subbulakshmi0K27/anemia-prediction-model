'use client'

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"

export function ExportButton() {
  const { token } = useAuth()

  const handleExport = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/export/excel', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to export data')
      }

      // Get the blob from the response
      const blob = await response.blob()
      
      // Create a download link and trigger download
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      const contentDisposition = response.headers.get('content-disposition')
      let filename = 'anemia_export.xlsx'
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
        if (filenameMatch != null && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '')
        }
      }
      
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      
      // Clean up
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      toast.success('Export successful! Your download should start shortly.')
    } catch (error) {
      console.error('Export error:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to export data')
    }
  }

  return (
    <Button 
      variant="outline" 
      size="sm" 
      className="ml-2"
      onClick={handleExport}
    >
      <Download className="mr-2 h-4 w-4" />
      Export to Excel
    </Button>
  )
}
