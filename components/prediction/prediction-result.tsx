"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Eye, Download, Activity, AlertCircle } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { getPredictApiUrl } from "@/lib/api-config"
import { useAuth } from "@/contexts/auth-context"

interface PredictionResultProps {
  prediction: {
    riskScore?: string | number
    riskLevel?: string
    confidence?: string | number
    recommendation?: string
    anemiaStatus?: string
    risk_score?: string | number
    analysis_method?: string
    predicted_hemoglobin?: string
    recommendations?: string[]
  }
  onReset: () => void
}

export function PredictionResult({ prediction, onReset }: PredictionResultProps) {
  const { token } = useAuth()
  
  const getRiskColor = (level?: string) => {
    if (!level) return ""
    switch (level) {
      case "High":
        return "bg-destructive/10 border-destructive/50 text-destructive"
      case "Medium":
      case "Moderate":
        return "bg-accent/10 border-accent/50 text-accent"
      case "Low":
        return "bg-chart-4/10 border-chart-4/50 text-chart-4"
      default:
        return ""
    }
  }

  const getAnemiaStatusColor = (status?: string) => {
    if (!status) return "bg-chart-4/10 border-chart-4/50" // Default to no anemia green
    return status === "Anemia" ? "bg-destructive/10 border-destructive/50" : "bg-chart-4/10 border-chart-4/50"
  }

  const handleExportToExcel = async () => {
    try {
      const API_URL = getPredictApiUrl().replace('/predict', '/export/excel');
      
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }
      
      // Add authorization header if token is available
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
      
      const response = await fetch(API_URL, {
        method: 'GET',
        headers,
      });
      
      if (!response.ok) {
        throw new Error('Failed to export data');
      }
      
      // Get the filename from the Content-Disposition header or use a default one
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1].replace(/"/g, '') 
        : `anemia_assessment_${new Date().toISOString().split('T')[0]}.xlsx`;
      
      // Convert the response to a blob
      const blob = await response.blob();
      
      // Create a download link and trigger the download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Export Successful",
        description: "Your prediction data has been exported to Excel",
      });
      
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Export Failed",
        description: "Failed to export prediction data. Please try again.",
        variant: "destructive",
      });
    }
  };


  return (
    <div className="space-y-6">
      <Card className={`border-2 ${getAnemiaStatusColor(prediction.anemiaStatus)} overflow-hidden relative`}>
        <div className="absolute top-0 right-0 p-2 opacity-10">
          <Activity className="size-24" />
        </div>
        <CardContent className="pt-6 relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-mono uppercase tracking-widest text-muted-foreground mb-1">Status Analysis</h2>
              <p className="text-3xl font-black uppercase tracking-tighter">
                {prediction.anemiaStatus === "Anemia" ? "Anemia Detected" : "No Anemia Detected"}
              </p>
              <div className="flex items-center gap-2 mt-4">
                <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary uppercase tracking-widest">
                  Hb: {prediction.predicted_hemoglobin || "N/A"}
                </div>
                <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  Confidence: {prediction.confidence ? `${(parseFloat(prediction.confidence as string) * 100).toFixed(1)}%` : "N/A"}
                </div>
              </div>
            </div>
            <div className="text-right">
              <Eye className={`size-16 ${(prediction.anemiaStatus === "Anemia") ? "text-destructive animate-pulse" : "text-chart-4"}`} />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-black/40 border-white/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-mono uppercase tracking-widest text-primary">Redness Index</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black">
              {prediction.riskScore ? 
                `${(parseFloat(prediction.riskScore as string) * 100).toFixed(0)}/100` : 
                '0/100'
              }
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-mono">Higher scores correlate with conjunctival pallor intensity.</p>
          </CardContent>
        </Card>

        <Card className="bg-black/40 border-white/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-mono uppercase tracking-widest text-primary">Risk Priority</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-4xl font-black uppercase tracking-tighter ${getRiskColor(prediction.riskLevel)?.split(' ')[2]}`}>
              {prediction.riskLevel || 'Unknown'}
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-mono">Priority clinical ranking based on optical markers.</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-black/40 border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Activity className="size-5 text-primary" />
            Clinical Insights & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
            <h3 className="font-bold text-sm uppercase tracking-wider mb-2 text-primary">Synthesis</h3>
            <p className="text-sm text-foreground/80 leading-relaxed italic">"{prediction.recommendation}"</p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-3">
              <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Recommended Protocols</h3>
              <ul className="space-y-2">
                {prediction.recommendations?.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-foreground/80 bg-white/5 p-3 rounded-md border border-white/5">
                    <span className="text-primary font-bold">{i + 1}.</span>
                    {rec}
                  </li>
                )) || (
                  <li className="text-sm text-muted-foreground opacity-50">Standard wellness protocols advised.</li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/5 text-[10px] font-mono text-muted-foreground uppercase tracking-widest flex items-center gap-2">
            <AlertCircle className="size-3 text-yellow-500" />
            DISCLAIMER: Non-clinical screening tool. Not a substitute for laboratory blood analysis.
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Button 
          onClick={onReset} 
          variant="outline"
          className="w-full"
        >
          New Assessment
        </Button>
        <Button 
          onClick={handleExportToExcel}
          className="w-full bg-green-600 hover:bg-green-700 text-white"
        >
          <Download className="mr-2 h-4 w-4" />
          Download Excel
        </Button>
      </div>
    </div>
  )
}
