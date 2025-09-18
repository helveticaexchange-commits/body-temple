'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function ProCalendar() {
  const router = useRouter()

  // Simplified version without authentication to test deployment
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #0f172a, #065f46, #0f172a)',
      padding: '2rem',
      color: 'white',
      fontFamily: 'system-ui'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        textAlign: 'center',
        padding: '3rem',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '1rem',
        border: '1px solid rgba(16, 185, 129, 0.3)'
      }}>
        <h1 style={{
          fontSize: '2rem',
          fontWeight: 'bold',
          marginBottom: '1rem',
          color: '#10b981'
        }}>
          🎉 CALENDAR DEPLOYMENT SUCCESS!
        </h1>
        
        <p style={{
          fontSize: '1.2rem',
          marginBottom: '2rem',
          opacity: 0.9
        }}>
          The Professional Calendar has been successfully deployed to production!
        </p>
        
        <div style={{
          background: 'rgba(16, 185, 129, 0.2)',
          padding: '2rem',
          borderRadius: '0.5rem',
          marginBottom: '2rem'
        }}>
          <h3 style={{ marginBottom: '1rem' }}>✅ Deployment Confirmed</h3>
          <p>Timestamp: {new Date().toLocaleString()}</p>
          <p>Environment: Production</p>
          <p>Status: Successfully Deployed</p>
        </div>
        
        <button
          onClick={() => router.push('/pro/dashboard')}
          style={{
            background: '#059669',
            color: 'white',
            border: 'none',
            padding: '1rem 2rem',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            cursor: 'pointer',
            marginTop: '1rem'
          }}
        >
          ← Back to Professional Dashboard
        </button>
      </div>
    </div>
  )
}