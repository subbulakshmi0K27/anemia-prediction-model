/**
 * API Configuration Utility
 * Automatically detects the correct API URL based on the current hostname
 */

/**
 * Get the API base URL
 * If accessing from localhost, uses localhost:5000
 * If accessing from network IP, uses the same IP with port 5000
 */
export function getApiBaseUrl(): string {
  // Check if environment variable is set
  if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace('/api/predict', '')
  }

  // Auto-detect based on current hostname
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname
    const protocol = window.location.protocol
    
    // If accessing from localhost, use localhost for API
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:5000'
    }
    
    // If accessing from network IP, use the same IP for API
    return `${protocol}//${hostname}:5000`
  }

  // Server-side fallback
  return 'http://localhost:5000'
}

/**
 * Get the full prediction API URL
 */
export function getPredictApiUrl(): string {
  return `${getApiBaseUrl()}/api/predict`
}

/**
 * Get the batch prediction API URL
 */
export function getBatchPredictApiUrl(): string {
  return `${getApiBaseUrl()}/api/predict/batch`
}
