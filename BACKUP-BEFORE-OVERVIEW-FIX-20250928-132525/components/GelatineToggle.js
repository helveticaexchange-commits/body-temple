'use client'

import React from 'react'
import { Button } from '@/components/ui/button'

export default function GelatineToggle({ 
  options = [], 
  value, 
  onChange, 
  size = 'md',
  className = '' 
}) {
  
  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'text-sm p-2'
      case 'lg': return 'text-lg p-4'
      default: return 'text-base p-3'
    }
  }

  return (
    <div className={`inline-flex bg-gray-100 rounded-xl p-1 ${className}`}>
      {options.map((option) => (
        <Button
          key={option.value}
          variant={value === option.value ? 'default' : 'ghost'}
          onClick={() => onChange(option.value)}
          className={`
            ${getSizeClasses()}
            transition-all duration-300 ease-out
            ${value === option.value ? 
              'bg-white shadow-lg transform scale-105 font-semibold' : 
              'hover:bg-white/50 hover:shadow-md hover:transform hover:scale-102'
            }
            active:transform active:scale-95
            focus:outline-none focus:ring-2 focus:ring-offset-2
            rounded-lg relative overflow-hidden
          `}
          style={{
            background: value === option.value ? 
              'linear-gradient(135deg, #046A38 0%, #D4AF37 100%)' : 
              undefined,
            boxShadow: value === option.value ? 
              '0 8px 16px rgba(4, 106, 56, 0.3), 0 0 0 1px rgba(212, 175, 55, 0.1)' : 
              undefined,
            color: value === option.value ? 'white' : undefined
          }}
        >
          {/* Gelatine animation overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out" />
          
          <span className="relative z-10 flex items-center gap-2">
            {option.icon && option.icon}
            {option.label}
          </span>
        </Button>
      ))}
    </div>
  )
}

// Body Temple Design Tokens
export const BodyTempleTokens = {
  colors: {
    primary: '#046A38',
    secondary: '#D4AF37',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#3B82F6',
    gray: {
      50: '#F9FAFB',
      100: '#F3F4F6',
      200: '#E5E7EB',
      500: '#6B7280',
      900: '#111827'
    }
  },
  
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    bodyTemple: '0 8px 16px rgba(4, 106, 56, 0.3), 0 0 0 1px rgba(212, 175, 55, 0.1)'
  },
  
  borderRadius: {
    sm: '0.375rem',
    md: '0.5rem', 
    lg: '0.75rem',
    xl: '1rem'
  },
  
  spacing: {
    xs: '0.5rem',
    sm: '0.75rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem'
  },
  
  animations: {
    gelatine: 'gelatine 0.6s ease-out',
    bounce: 'bounce 1s infinite',
    pulse: 'pulse 2s infinite'
  }
}

// Add gelatine animation to global CSS
export const GelatineCSS = `
  @keyframes gelatine {
    from, to { transform: scale(1, 1); }
    25% { transform: scale(0.9, 1.1); }
    50% { transform: scale(1.1, 0.9); }
    75% { transform: scale(0.95, 1.05); }
  }
  
  .gelatine-hover:hover {
    animation: gelatine 0.6s ease-out;
  }
  
  .body-temple-gradient {
    background: linear-gradient(135deg, #046A38 0%, #D4AF37 100%);
  }
  
  .body-temple-shadow {
    box-shadow: 0 8px 16px rgba(4, 106, 56, 0.3), 0 0 0 1px rgba(212, 175, 55, 0.1);
  }
`