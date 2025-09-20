import './globals.css'
import './theme.css'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Body Temple Massage & Spa',
  description: 'Un sanctuaire de bien-être inspiré de la tradition persane - A wellness sanctuary inspired by Persian tradition',
  keywords: 'spa, massage, wellness, Persian, luxury, Body Temple, relaxation',
  authors: [{ name: 'Body Temple Spa' }],
  openGraph: {
    title: 'Body Temple Massage & Spa',
    description: 'Un sanctuaire de bien-être inspiré de la tradition persane',
    type: 'website',
    locale: 'fr_FR',
    alternateLocale: 'en_US',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className="scroll-smooth">
      <head>
        <script src="/app/theme-init.js" />
      </head>
      <body className={`${inter.className} antialiased bg-background text-foreground`}>
        {children}
        <script dangerouslySetInnerHTML={{
          __html: `
            // Apply saved theme immediately on page load
            try {
              const savedTheme = localStorage.getItem('pro_theme') || 'light';
              const savedLanguage = localStorage.getItem('pro_language') || 'fr';
              
              document.documentElement.setAttribute('data-theme', savedTheme);
              document.body.setAttribute('data-theme', savedTheme);
              document.documentElement.setAttribute('lang', savedLanguage);
              
              if (savedTheme === 'dark') {
                document.body.style.backgroundColor = '#1a1a1a';
                document.body.style.color = '#ffffff';
              } else {
                document.body.style.backgroundColor = '#ffffff';
                document.body.style.color = '#0a0a0a';
              }
              
              console.log('✅ Theme applied on page load:', savedTheme);
            } catch (e) {
              console.error('❌ Theme init error:', e);
            }
          `
        }} />
      </body>
    </html>
  )
}