"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Activity, FileText, Download, CheckCircle, AlertCircle, Loader2 } from "lucide-react"

export function CRTResultsForm() {
  const [formData, setFormData] = useState({
    userId: "",
    assessmentId: "",
    predictionResult: "",
    assessmentDate: "",
    hemoglobin: "",
    hematocrit: "",
    rbcCount: "",
    wbcCount: "",
    plateletCount: "",
    mcv: "",
    mch: "",
    mchc: "",
    rdw: "",
    iron: "",
    ferritin: "",
    vitaminB12: "",
    folate: "",
    tibc: "",
    uiBC: "",
    transferrinSat: "",
    crp: "",
    esr: "",
    reticulocyteCount: "",
    anemiaType: "",
    severity: "",
    notes: ""
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<any[]>([])

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const response = await fetch('/api/crt-results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const result = await response.json()
        setIsSubmitted(true)
        console.log('CRT results saved:', result)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to save CRT results')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchResults = async () => {
    try {
      const response = await fetch('/api/crt-results')
      if (response.ok) {
        const data = await response.json()
        setResults(data.crtResults || [])
      }
    } catch (err) {
      console.error('Error fetching results:', err)
    }
  }

  const resetForm = () => {
    setFormData({
      userId: "",
      assessmentId: "",
      predictionResult: "",
      assessmentDate: "",
      hemoglobin: "",
      hematocrit: "",
      rbcCount: "",
      wbcCount: "",
      plateletCount: "",
      mcv: "",
      mch: "",
      mchc: "",
      rdw: "",
      iron: "",
      ferritin: "",
      vitaminB12: "",
      folate: "",
      tibc: "",
      uiBC: "",
      transferrinSat: "",
      crp: "",
      esr: "",
      reticulocyteCount: "",
      anemiaType: "",
      severity: "",
      notes: ""
    })
    setIsSubmitted(false)
    setError(null)
  }

  const exportToExcel = () => {
    // Calculate anemia statistics
    const anemicCount = results.filter(r => r.prediction_result === 'Anemic').length;
    const nonAnemicCount = results.filter(r => r.prediction_result === 'Non-Anemic').length;
    const possibleCount = results.filter(r => r.prediction_result === 'Possible').length;
    
    // Create CSV content for Excel export
    const headers = [
      'ID', 'User ID', 'Assessment ID', 'Prediction Result', 'Assessment Date',
      'Hemoglobin (g/dL)', 'Hematocrit (%)', 'RBC Count (M/µL)', 'WBC Count (K/µL)',
      'Platelet Count (K/µL)', 'MCV (fL)', 'MCH (pg)', 'MCHC (g/dL)', 'RDW (%)',
      'Iron (µg/dL)', 'Ferritin (ng/mL)', 'Vitamin B12 (pg/mL)', 'Folate (ng/mL)',
      'TIBC (µg/dL)', 'UIBC (µg/dL)', 'Transferrin Sat (%)', 'CRP (mg/L)', 'ESR (mm/hr)',
      'Reticulocyte Count (%)', 'Anemia Type', 'Severity', 'Test Date', 'Notes'
    ];

    // Add summary rows at the beginning
    const summaryRows = [
      'ANEMIA SUMMARY REPORT',
      '',
      'Total Records', results.length,
      '',
      'Anemic Cases', anemicCount,
      'Non-Anemic Cases', nonAnemicCount,
      'Possible Cases', possibleCount,
      '',
      'Anemia Percentage', results.length > 0 ? `${((anemicCount / results.length) * 100).toFixed(1)}%` : '0%',
      '',
      'DETAILED RESULTS',
      ...headers
    ];

    const csvContent = [
      summaryRows.join(','),
      ...results.map(result => [
        result.id,
        result.user_id || '',
        result.assessment_id || '',
        result.prediction_result || '',
        result.assessment_date ? new Date(result.assessment_date).toLocaleDateString() : '',
        result.hemoglobin,
        result.hematocrit,
        result.rbc_count,
        result.wbc_count,
        result.platelet_count,
        result.mcv,
        result.mch,
        result.mchc,
        result.rdw,
        result.iron,
        result.ferritin,
        result.vitamin_b12,
        result.folate,
        result.tibc,
        result.uibc,
        result.transferrin_sat,
        result.crp,
        result.esr,
        result.reticulocyte_count,
        result.anemia_type,
        result.severity,
        new Date(result.test_date).toLocaleDateString(),
        result.notes || ''
      ].map(field => `"${field || ''}"`).join(','))
    ].join('\n');

    // Create and download CSV file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `crt_results_anemia_summary_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (isSubmitted) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader className="bg-gradient-to-r from-green-600 to-blue-600 text-white text-center">
          <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">CRT Results Saved!</CardTitle>
          <CardDescription className="text-green-100">
            Complete Blood Count results have been stored successfully
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8">
          <div className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">Submitted Results:</h4>
              <div className="text-sm text-green-700 space-y-1">
                <p><strong>Prediction Result:</strong> {formData.predictionResult}</p>
                <p><strong>Assessment Date:</strong> {formData.assessmentDate || 'Not specified'}</p>
                <p><strong>Hemoglobin:</strong> {formData.hemoglobin} g/dL</p>
                <p><strong>Hematocrit:</strong> {formData.hematocrit}%</p>
                <p><strong>Anemia Type:</strong> {formData.anemiaType}</p>
                <p><strong>Severity:</strong> {formData.severity}</p>
              </div>
            </div>
            
            <div className="flex gap-4 justify-center">
              <Button
                onClick={resetForm}
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
              >
                Add Another CRT Result
              </Button>
              <Button
                onClick={fetchResults}
                variant="outline"
              >
                View All Results
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-6 h-6" />
          Complete Blood Count (CRT) Results
        </CardTitle>
        <CardDescription>
          Enter laboratory blood test results for anemia assessment
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="userId">User ID</Label>
              <Input
                id="userId"
                type="number"
                value={formData.userId}
                onChange={(e) => handleInputChange("userId", e.target.value)}
                placeholder="User ID (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assessmentId">Assessment ID</Label>
              <Input
                id="assessmentId"
                type="number"
                value={formData.assessmentId}
                onChange={(e) => handleInputChange("assessmentId", e.target.value)}
                placeholder="Assessment ID (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="predictionResult">Prediction Result</Label>
              <Select value={formData.predictionResult} onValueChange={(value) => handleInputChange("predictionResult", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select prediction result" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Anemic">Anemic</SelectItem>
                  <SelectItem value="Non-Anemic">Non-Anemic</SelectItem>
                  <SelectItem value="Possible">Possible</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="assessmentDate">Assessment Date</Label>
              <Input
                id="assessmentDate"
                type="date"
                value={formData.assessmentDate}
                onChange={(e) => handleInputChange("assessmentDate", e.target.value)}
                placeholder="Select assessment date"
              />
            </div>
          </div>

          {/* Red Blood Cell Parameters */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Red Blood Cell Parameters</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="hemoglobin">Hemoglobin (g/dL) *</Label>
                <Input
                  id="hemoglobin"
                  type="number"
                  step="0.1"
                  value={formData.hemoglobin}
                  onChange={(e) => handleInputChange("hemoglobin", e.target.value)}
                  placeholder="12.5"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hematocrit">Hematocrit (%)</Label>
                <Input
                  id="hematocrit"
                  type="number"
                  step="0.1"
                  value={formData.hematocrit}
                  onChange={(e) => handleInputChange("hematocrit", e.target.value)}
                  placeholder="37.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rbcCount">RBC Count (M/µL)</Label>
                <Input
                  id="rbcCount"
                  type="number"
                  step="0.01"
                  value={formData.rbcCount}
                  onChange={(e) => handleInputChange("rbcCount", e.target.value)}
                  placeholder="4.5"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="wbcCount">WBC Count (K/µL)</Label>
                <Input
                  id="wbcCount"
                  type="number"
                  step="0.1"
                  value={formData.wbcCount}
                  onChange={(e) => handleInputChange("wbcCount", e.target.value)}
                  placeholder="7.5"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="plateletCount">Platelet Count (K/µL)</Label>
                <Input
                  id="plateletCount"
                  type="number"
                  step="1"
                  value={formData.plateletCount}
                  onChange={(e) => handleInputChange("plateletCount", e.target.value)}
                  placeholder="250"
                />
              </div>
            </div>
          </div>

          {/* Red Blood Cell Indices */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-800 mb-4">Red Blood Cell Indices</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="mcv">MCV (fL)</Label>
                <Input
                  id="mcv"
                  type="number"
                  step="0.1"
                  value={formData.mcv}
                  onChange={(e) => handleInputChange("mcv", e.target.value)}
                  placeholder="90.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mch">MCH (pg)</Label>
                <Input
                  id="mch"
                  type="number"
                  step="0.1"
                  value={formData.mch}
                  onChange={(e) => handleInputChange("mch", e.target.value)}
                  placeholder="30.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mchc">MCHC (g/dL)</Label>
                <Input
                  id="mchc"
                  type="number"
                  step="0.1"
                  value={formData.mchc}
                  onChange={(e) => handleInputChange("mchc", e.target.value)}
                  placeholder="33.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rdw">RDW (%)</Label>
                <Input
                  id="rdw"
                  type="number"
                  step="0.1"
                  value={formData.rdw}
                  onChange={(e) => handleInputChange("rdw", e.target.value)}
                  placeholder="13.0"
                />
              </div>
            </div>
          </div>

          {/* Iron Studies */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-green-800 mb-4">Iron Studies</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="iron">Iron (µg/dL)</Label>
                <Input
                  id="iron"
                  type="number"
                  step="0.1"
                  value={formData.iron}
                  onChange={(e) => handleInputChange("iron", e.target.value)}
                  placeholder="60.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ferritin">Ferritin (ng/mL)</Label>
                <Input
                  id="ferritin"
                  type="number"
                  step="0.1"
                  value={formData.ferritin}
                  onChange={(e) => handleInputChange("ferritin", e.target.value)}
                  placeholder="30.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tibc">TIBC (µg/dL)</Label>
                <Input
                  id="tibc"
                  type="number"
                  step="0.1"
                  value={formData.tibc}
                  onChange={(e) => handleInputChange("tibc", e.target.value)}
                  placeholder="450.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="uiBC">UIBC (µg/dL)</Label>
                <Input
                  id="uiBC"
                  type="number"
                  step="0.1"
                  value={formData.uiBC}
                  onChange={(e) => handleInputChange("uiBC", e.target.value)}
                  placeholder="180.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="transferrinSat">Transferrin Saturation (%)</Label>
                <Input
                  id="transferrinSat"
                  type="number"
                  step="0.1"
                  value={formData.transferrinSat}
                  onChange={(e) => handleInputChange("transferrinSat", e.target.value)}
                  placeholder="20.0"
                />
              </div>
            </div>
          </div>

          {/* Additional Markers */}
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-purple-800 mb-4">Additional Markers</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vitaminB12">Vitamin B12 (pg/mL)</Label>
                <Input
                  id="vitaminB12"
                  type="number"
                  step="0.1"
                  value={formData.vitaminB12}
                  onChange={(e) => handleInputChange("vitaminB12", e.target.value)}
                  placeholder="500.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="folate">Folate (ng/mL)</Label>
                <Input
                  id="folate"
                  type="number"
                  step="0.1"
                  value={formData.folate}
                  onChange={(e) => handleInputChange("folate", e.target.value)}
                  placeholder="10.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="crp">CRP (mg/L)</Label>
                <Input
                  id="crp"
                  type="number"
                  step="0.1"
                  value={formData.crp}
                  onChange={(e) => handleInputChange("crp", e.target.value)}
                  placeholder="5.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="esr">ESR (mm/hr)</Label>
                <Input
                  id="esr"
                  type="number"
                  step="0.1"
                  value={formData.esr}
                  onChange={(e) => handleInputChange("esr", e.target.value)}
                  placeholder="15.0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reticulocyteCount">Reticulocyte Count (%)</Label>
                <Input
                  id="reticulocyteCount"
                  type="number"
                  step="0.1"
                  value={formData.reticulocyteCount}
                  onChange={(e) => handleInputChange("reticulocyteCount", e.target.value)}
                  placeholder="1.5"
                />
              </div>
            </div>
          </div>

          {/* Assessment */}
          <div className="bg-orange-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-orange-800 mb-4">Anemia Assessment</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="anemiaType">Anemia Type</Label>
                <Select value={formData.anemiaType} onValueChange={(value) => handleInputChange("anemiaType", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select anemia type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="microcytic">Microcytic</SelectItem>
                    <SelectItem value="macrocytic">Macrocytic</SelectItem>
                    <SelectItem value="normocytic">Normocytic</SelectItem>
                    <SelectItem value="dimorphic">Dimorphic</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="severity">Severity</Label>
                <Select value={formData.severity} onValueChange={(value) => handleInputChange("severity", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mild">Mild</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="severe">Severe</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleInputChange("notes", e.target.value)}
                placeholder="Enter any additional notes..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>
          </div>

          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving CRT Results...
                </>
              ) : (
                <>
                  <Activity className="w-4 h-4 mr-2" />
                  Save CRT Results
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={fetchResults}
              className="flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              View All Results
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={exportToExcel}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export to Excel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
