'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Button } from './button'
import { Globe } from 'lucide-react'

export function LanguageSwitcher() {
  const router = useRouter()
  const pathname = usePathname()

  const toggleLanguage = () => {
    const currentLang = pathname.startsWith('/fr') ? 'fr' : 'en'
    const newLang = currentLang === 'en' ? 'fr' : 'en'
    
    // Remove current language prefix and add new one
    const newPathname = pathname.replace(/^\/(en|fr)/, '') || '/'
    const newUrl = newLang === 'en' ? newPathname : `/fr${newPathname}`
    
    router.push(newUrl)
  }

  const currentLang = pathname.startsWith('/fr') ? 'FR' : 'EN'

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleLanguage}
      className="flex items-center gap-2"
    >
      <Globe className="h-4 w-4" />
      {currentLang}
    </Button>
  )
}