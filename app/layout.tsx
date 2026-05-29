import type { Metadata } from "next"
import { Analytics } from "@vercel/analytics/next"
import { Providers } from "@/components/providers"
import "./globals.css"

export const metadata: Metadata = {
  title: "Anemia Prediction System",
  description: "Predict anemia risk using lifestyle factors and health data with our advanced ML model",
  icons: {
    icon: [
      {
        url: "/anemia.jpg",
        type: "image/jpg",
      },
    ],
    apple: [
      {
        url: "/anemia.jpg",
        type: "image/jpg",
      },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground font-sans" suppressHydrationWarning>
        <Providers>
          {children}
          <Analytics />
        </Providers>
      </body>
    </html>
  )
}
