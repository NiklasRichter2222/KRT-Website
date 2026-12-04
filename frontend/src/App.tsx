import { Center, Stack } from '@mantine/core'
import dayjs from 'dayjs'

import FirstLook from './components/Primary/FirstLook'
import Footer from './components/Primary/Footer'
import Gallery from './components/Primary/Gallery'
import Header from './components/Primary/Header'
import OpCalendar from './components/Primary/OpCalendar'
import Videos from './components/Primary/Videos'

interface UpcomingEvent {
  id: string
  title: string
  description: string
  start: string // YYYY-MM-DD HH:mm:ss
  color: string
}
const events: UpcomingEvent[] = [
  {
    id: 'team-meeting',
    title: 'Team Meeting',
    description: 'Monthly sync on roadmap progress and open tasks.',
    start: dayjs().add(1, 'day').format('YYYY-MM-DD 09:00:00'),
    color: 'blue',
  },
  {
    id: 'client-call',
    title: 'Client Call',
    description: 'Q&A session and feedback round on the latest release.',
    start: dayjs().add(4, 'day').format('YYYY-MM-DD 14:00:00'),
    color: 'green',
  },
  {
    id: 'community-night',
    title: 'Community Game Night',
    description: 'Casual hangout on Discord with mini-tournaments.',
    start: dayjs().add(12, 'day').format('YYYY-MM-DD 19:00:00'),
    color: 'violet',
  },
  {
    id: 'future-event',
    title: 'Release Party',
    description: 'Celebrating the next major milestone together.',
    start: dayjs().add(40, 'day').format('YYYY-MM-DD 18:00:00'),
    color: 'cyan',
  },
]
function App() {
  return (
    <Center>
      <Stack w="clamp(400px, 80%, 1300px)" mih="100vh">
        <Header />
        <FirstLook events={events} />
        <OpCalendar events={events} />
        <Gallery />
        <Videos />
        <Footer />
      </Stack>
    </Center>
  )
}

export default App
