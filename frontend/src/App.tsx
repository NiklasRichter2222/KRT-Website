import { Center, Stack } from '@mantine/core'
import { useEffect, useState } from 'react'

import FirstLook from './components/Primary/FirstLook'
import Footer from './components/Primary/Footer'
import Header from './components/Primary/Header'
import ImageCarousel from './components/Primary/ImageCarousel'
import OpCalendar from './components/Primary/OpCalendar'
import Videos from './components/Primary/Videos'
import type { UpcomingEvent } from './types/types'

function App() {
  const [events, setEvents] = useState<UpcomingEvent[]>([])
  const [dclink, setDclink] = useState<string>('')
  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const [timezone, setTimezone] = useState<string>(userTimeZone)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/events/')
        if (!response.ok) {
          throw new Error(`Failed to fetch events: ${response.status}`)
        }
        const result = await response.json()
        setEvents(Array.isArray(result) ? result : [])
      }
      catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [])
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/config/dclink')
        const result = await response.json()
        setDclink(result)
      }
      catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [])
  return (
    <Center bg="var(--bg-color)">
      <Stack w={{ base: '100%', sm: 'clamp(400px, 80%, 1300px)' }} px={{ base: 'xs', sm: 0 }} miw={0} mih="100vh" gap="var(--vgap)">
        <Header dclink={dclink} />
        <FirstLook events={events} timezone={timezone} dclink={dclink} />
        <OpCalendar events={events} timezone={timezone} setTimezone={setTimezone} userTimeZone={userTimeZone} />
        <ImageCarousel />
        <Videos />
        <Footer />
      </Stack>
    </Center>
  )
}

export default App
