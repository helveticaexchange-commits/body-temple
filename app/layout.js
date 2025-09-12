import { Inter, Playfair_Display } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })
const playfair = Playfair_Display({ subsets: ["latin"] })

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
  title: "Body Temple Massage & Spa - A sanctuary. An experience. An art.",
  description: "Immerse yourself in Persian-inspired luxury where every touch tells a story and every moment becomes a sacred ritual. Professional massage therapy, spa treatments, and wellness experiences.",
  keywords: "spa, massage, wellness, Persian spa, luxury treatments, body temple",
  authors: [{ name: "Body Temple Spa" }],
  creator: "Body Temple Spa",
  publisher: "Body Temple Spa",
  openGraph: {
    title: "Body Temple Massage & Spa",
    description: "A sanctuary. An experience. An art. Persian-inspired luxury spa treatments.",
    url: process.env.NEXT_PUBLIC_BASE_URL,
    siteName: "Body Temple Spa",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Body Temple Spa"
      }
    ],
    locale: "en_US",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Body Temple Massage & Spa",
    description: "A sanctuary. An experience. An art.",
    images: ["/og-image.jpg"]
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png"
  }
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#1e3a8a" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Body Temple" />
      </head>
      <body className={`${inter.className} ${playfair.variable} antialiased`}>
        <style jsx global>{`
          :root {
            --font-playfair: ${playfair.style.fontFamily};
          }
        `}</style>
        {children}
      </body>
    </html>
  )
}