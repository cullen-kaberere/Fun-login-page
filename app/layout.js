import '../styles/globals.css'

export const metadata = {
  title: 'Funny Login',
  description: 'A fun login page with animated characters',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}