import type { Metadata } from "next"
import { ToasterProvider } from "@/components/toaster-provider"
import "./globals.css"

export const metadata: Metadata = {
  title: {
    default: "warungmakanbuuul · Masakan Rumahan Malang",
    template: "%s · warungmakanbuuul",
  },
  description:
    "Menu, lokasi, dan informasi warung makan rumahan di Kota Malang.",
  openGraph: {
    title: "warungmakanbuuul",
    description: "Masakan rumahan, rasa yang selalu dirindukan.",
    type: "website",
    locale: "id_ID",
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body>
        {children}
        <ToasterProvider />
      </body>
    </html>
  )
}
