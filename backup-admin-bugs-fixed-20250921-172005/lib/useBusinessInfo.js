// Business Info Hook - for dynamic branding across all pages
import { useState, useEffect } from 'react'

export const useBusinessInfo = () => {
  const [businessInfo, setBusinessInfo] = useState({
    name: 'Body Temple',
    slogan: 'Massage & Spa',
    logoUrl: '',
    copyright: '© 2025 Body Temple Massage & Spa – All Rights Reserved',
    phone: '',
    email: '',
    address: ''
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBusinessInfo = async () => {
      try {
        const response = await fetch('/api/business-info')
        if (response.ok) {
          const data = await response.json()
          setBusinessInfo(data)
        }
      } catch (error) {
        console.error('Error fetching business info:', error)
        // Keep default values on error
      } finally {
        setLoading(false)
      }
    }

    fetchBusinessInfo()
  }, [])

  return { businessInfo, loading }
}

export default useBusinessInfo