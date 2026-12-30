import type { ReactNode } from 'react'
import { Outlet, createRootRoute, HeadContent, Scripts } from '@tanstack/react-router'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { theme } from '../theme'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'LLM Model Rankings' },
      { name: 'description', content: 'Top OpenRouter text models by blended cost and strength, with modalities, retention, and best value.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'LLM Model Rankings' },
      { property: 'og:title', content: 'LLM Model Rankings' },
      { property: 'og:description', content: 'Top OpenRouter text models by blended cost and strength, with modalities, retention, and best value.' },
      { property: 'og:url', content: 'https://llmrankings.claybell.net/' },
      { property: 'og:image', content: 'https://llmrankings.claybell.net/og-image.png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
  }),
  shellComponent: RootDocument,
  component: RootComponent,
})

function RootComponent() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Outlet />
    </ThemeProvider>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
