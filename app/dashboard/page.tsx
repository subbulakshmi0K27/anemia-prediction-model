"use client"

import { useState } from 'react';
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import ProtectedRoute from "@/components/auth/protected-route"
import { toast } from "@/components/ui/use-toast"
import { AnalyticsPanel } from "@/components/analytics/analytics-panel"
import { ArrowLeft } from "lucide-react"

function DashboardContent() {
  const { user, logout, token } = useAuth()
  
  const [isExporting, setIsExporting] = useState(false);
  const [toastId, setToastId] = useState<string | null>(null);

  const handleExportToExcel = async () => {
    if (isExporting) return; // Prevent multiple clicks
    
    const showError = (message: string, title: string = 'Export Failed') => {
      console.error(`[Export Error] ${title}:`, message);
      toast({
        title,
        description: message,
        variant: 'destructive',
      });
    };
    
    setIsExporting(true);

    try {
      console.log('[Export] Starting export process...');
      
      // Get token from localStorage
      const authToken = localStorage.getItem('token');
      
      if (!authToken) {
        const errorMsg = 'No authentication token found. Please log in again.';
        showError(errorMsg, 'Authentication Required');
        return;
      }
      
      console.log('[Export] Token found, showing loading state...');
      
      // Show loading state
      const toastId = Date.now().toString();
      setToastId(toastId);
      toast({
        title: 'Preparing export...',
        description: 'Please wait while we prepare your data.',
        duration: 10000,
      });
      
      try {
        console.log('[Export] Making API request to export endpoint...');
        const apiUrl = 'http://localhost:5000/api/export/excel';
        console.log(`[Export] Request URL: ${apiUrl}`);
        
        // Add timestamp to prevent caching
        const timestamp = new Date().getTime();
        const urlWithTimestamp = `${apiUrl}?t=${timestamp}`;
        
        const response = await fetch(urlWithTimestamp, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          },
          credentials: 'include'
        });
        
        console.log(`[Export] Response status: ${response.status} ${response.statusText}`);
        console.log('[Export] Response headers:', Object.fromEntries(response.headers.entries()));
        
        // Check if the response is an error
        if (!response.ok) {
          let errorMessage = `Server responded with status: ${response.status} ${response.statusText}`;
          let errorDetails: any = { status: response.status };
          
          try {
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
              const errorData = await response.json();
              errorMessage = errorData.message || errorData.error || errorMessage;
              console.error('[Export] API error response:', errorData);
              errorDetails = { ...errorDetails, ...errorData };
            } else {
              const text = await response.text();
              console.error('[Export] Non-JSON error response:', text);
              errorMessage = text || response.statusText || errorMessage;
              errorDetails.rawResponse = text;
            }
          } catch (e) {
            const error = e as Error;
            console.error('[Export] Error parsing error response:', error);
            errorMessage = `Failed to parse error response: ${error.message || 'Unknown error'}`;
            errorDetails.parseError = error.message || 'Unknown error';
          }
          
          if (response.status === 401) {
            // Handle unauthorized (token expired/invalid)
            showError('Your session has expired. Please log in again.', 'Session Expired');
            // Optionally clear the invalid token
            localStorage.removeItem('authToken');
          } else if (response.status === 403) {
            showError('You do not have permission to export data.', 'Permission Denied');
          } else if (response.status === 404) {
            showError('The export service is currently unavailable.', 'Service Unavailable');
          } else {
            showError(`Failed to export data: ${errorMessage}`, 'Export Failed');
          }
          
          console.error('[Export] Full error details:', errorDetails);
          return; // Stop execution on error
        }
        
        // Get the filename from the Content-Disposition header or use a default one
        const contentDisposition = response.headers.get('Content-Disposition');
        let filename = 'anemia_predictions.xlsx';
        
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          if (filenameMatch != null && filenameMatch[1]) {
            filename = filenameMatch[1].replace(/['"]/g, '');
          }
        }
        
        console.log('Converting response to blob...');
        const blob = await response.blob();
        console.log('Blob size:', blob.size, 'bytes');
        
        // Check if the blob is empty (this can happen if there's no data to export)
        if (blob.size <= 0) {
          throw new Error('No data available to export. Please make some predictions first.');
        }
        
        // Create a download link and trigger the download
        console.log('Creating download link...');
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
          title: 'Export completed successfully!',
          description: `File '${filename}' has been downloaded.`,
          variant: 'default',
        });
        
      } catch (error) {
        console.error('Export error:', error);
        showError(error instanceof Error ? error.message : 'Failed to export data');
      } finally {
        setIsExporting(false);
        // Clear the loading state
        setToastId(null);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      showError('An unexpected error occurred. Please try again.');
    }
  };
  
  const recentPredictions = [
    { id: 1, date: "2024-01-10", riskLevel: "Low", score: 25 },
    { id: 2, date: "2024-01-05", riskLevel: "Medium", score: 52 },
    { id: 3, date: "2024-01-01", riskLevel: "Low", score: 18 },
  ]

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 p-4 md:p-8 bg-gray-50">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Back Button */}
          <div className="flex justify-start">
            <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-all group">
              <ArrowLeft className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-600">Back</span>
            </Link>
          </div>
          
          {/* Header Section */}
          <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-center">
            <div>
              <h1 className="text-3xl font-bold">Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {user?.name || 'User'}</p>
            </div>
            <Button 
              variant="outline" 
              onClick={() => {
                logout();
              }}
            >
              Sign Out
            </Button>
          </div>

          {/* Analytics Panel */}
          <AnalyticsPanel />

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Total Predictions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">12</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Current Risk Level</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-chart-4">Low</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Last Assessment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">Today</div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Predictions */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Recent Predictions</CardTitle>
                  <CardDescription>Your last 3 assessments</CardDescription>
                </div>
                <Button 
                  onClick={handleExportToExcel} 
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={isExporting}
                >
                  {isExporting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Exporting...
                    </>
                  ) : (
                    'Export to Excel'
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentPredictions.map((pred) => (
                  <div key={pred.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{pred.date}</p>
                      <p className="text-sm text-foreground/70">Risk Score: {pred.score}%</p>
                    </div>
                    <div
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        pred.riskLevel === "Low"
                          ? "bg-chart-4/20 text-chart-4"
                          : pred.riskLevel === "Medium"
                            ? "bg-accent/20 text-accent"
                            : "bg-destructive/20 text-destructive"
                      }`}
                    >
                      {pred.riskLevel}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Link href="/predict">
            <Button size="lg" className="w-full md:w-auto">
              Take New Assessment
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}
