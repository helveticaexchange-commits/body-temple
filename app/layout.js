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
      <body className={`${inter.className} antialiased bg-background text-foreground`}>
        {children}
      </body>
    </html>
  )
}