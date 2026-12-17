import '@mantine/core/styles.css'
import '@mantine/dates/styles.css'
import '@mantine/carousel/styles.css'
import '@mantine/carousel/styles.css'
import '@mantine/schedule/styles.css'
import '@mantine/dropzone/styles.css'
import '@mantine/notifications/styles.css'
import './global.css'

import { createTheme, type MantineColorsTuple, MantineProvider, virtualColor } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import dayjs from 'dayjs'
import timezonePlugin from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { routeTree } from './routeTree.gen'

dayjs.extend(utc)
dayjs.extend(timezonePlugin)

const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Paste your generated light palette here
const lightPrimary: MantineColorsTuple = [
  '#eef1ff',
  '#d8dfff',
  '#aebdff',
  '#8098ff',
  '#5978ff',
  '#3f63ff', // Primary shade in dark mode
  '#244bff', // Primary shade in light mode
  '#143ae6',
  '#0b2fc9',
  '#0022ad',
]

// Paste your generated dark palette here
const darkPrimary: MantineColorsTuple = [
  '#faf0fc',
  '#f0dcf5',
  '#dfb6ea',
  '#ce8cdf',
  '#bf6ad5',
  '#b653cf',
  '#a83fc4',
  '#8f2ea9',
  '#782590',
  '#5f1a75',
]

export const theme = createTheme({
  primaryColor: 'primary',
  colors: {
    lightPrimary,
    darkPrimary,
    primary: virtualColor({
      name: 'primary',
      light: 'lightPrimary',
      dark: 'darkPrimary',
    }),
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="auto">
      <Notifications />

      <RouterProvider router={router} />
    </MantineProvider>
  </StrictMode>,
)
