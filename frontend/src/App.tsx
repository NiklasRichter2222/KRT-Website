import { Center, Stack } from '@mantine/core'
import { useEffect, useState } from 'react'

import FirstLook from './components/Primary/FirstLook'
import Footer from './components/Primary/Footer'
import Gallery from './components/Primary/Gallery'
import Header from './components/Primary/Header'
import OpCalendar from './components/Primary/OpCalendar'
import Videos from './components/Primary/Videos'
import type { UpcomingEvent } from './types/types'

function App() {
  const [events, setEvents] = useState<UpcomingEvent[]>([])
  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const [timezone, setTimezone] = useState<string>(userTimeZone)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/events/')
        const result = await response.json()
        setEvents(result)
      }
      catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [])
  return (
    <Center bg="var(--bg-color)">
      <Stack w="clamp(400px, 80%, 1300px)" mih="100vh" gap="var(--vgap)">
        <Header />
        <FirstLook events={events} timezone={timezone} />
        <OpCalendar events={events} timezone={timezone} setTimezone={setTimezone} userTimeZone={userTimeZone} />
        <Gallery />
        <Videos />
        <Footer />
      </Stack>
    </Center>
  )
}

export default App
