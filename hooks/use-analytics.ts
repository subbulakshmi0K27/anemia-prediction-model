"use client"

import { useEffect, useRef } from 'react'

interface AnalyticsEvent {
  eventType: string
  page: string
  metadata?: Record<string, any>
}

const generateSessionId = () => {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function useAnalytics() {
  const sessionId = useRef<string>(generateSessionId())

  const getDeviceInfo = () => {
    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      screenResolution: `${screen.width}x${screen.height}`,
      timestamp: new Date().toISOString()
    }
  }

  const trackEvent = async (event: AnalyticsEvent) => {
    try {
      const deviceInfo = getDeviceInfo()
      
      await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventType: event.eventType,
          page: event.page,
          sessionId: sessionId.current,
          metadata: {
            ...event.metadata,
            ...deviceInfo
          }
        }),
      })
    } catch (error) {
      console.error('Analytics tracking error:', error)
    }
  }

  const trackPageView = (page: string) => {
    trackEvent({
      eventType: 'page_view',
      page,
      metadata: {
        referrer: document.referrer,
        title: document.title
      }
    })
  }

  const trackButtonClick = (buttonName: string, location: string) => {
    trackEvent({
      eventType: 'button_click',
      page: window.location.pathname,
      metadata: {
        buttonName,
        buttonLocation: location,
        timestamp: new Date().toISOString()
      }
    })
  }

  const trackFormSubmission = (formType: string, success: boolean) => {
    trackEvent({
      eventType: 'form_submission',
      page: window.location.pathname,
      metadata: {
        formType,
        success,
        timestamp: new Date().toISOString()
      }
    })
  }

  const trackAssessmentStart = () => {
    trackEvent({
      eventType: 'assessment_start',
      page: '/predict',
      metadata: {
        timestamp: new Date().toISOString()
      }
    })
  }

  const trackAssessmentComplete = (assessmentId: string, status: string) => {
    trackEvent({
      eventType: 'assessment_complete',
      page: '/predict',
      metadata: {
        assessmentId,
        status,
        timestamp: new Date().toISOString()
      }
    })
  }

  const trackFieldInteraction = (fieldName: string, fieldType: string) => {
    trackEvent({
      eventType: 'field_interaction',
      page: window.location.pathname,
      metadata: {
        fieldName,
        fieldType,
        timestamp: new Date().toISOString()
      }
    })
  }

  const trackExportDownload = (exportType: string) => {
    trackEvent({
      eventType: 'export_download',
      page: window.location.pathname,
      metadata: {
        exportType,
        timestamp: new Date().toISOString()
      }
    })
  }

  const trackError = (errorType: string, errorMessage: string) => {
    trackEvent({
      eventType: 'error',
      page: window.location.pathname,
      metadata: {
        errorType,
        errorMessage,
        timestamp: new Date().toISOString()
      }
    })
  }

  // Track page views on mount
  useEffect(() => {
    trackPageView(window.location.pathname)
  }, [])

  return {
    trackPageView,
    trackButtonClick,
    trackFormSubmission,
    trackAssessmentStart,
    trackAssessmentComplete,
    trackFieldInteraction,
    trackExportDownload,
    trackError
  }
}
