import { Box, Center } from '@mantine/core'

import FirstLook from './components/Primary/FirstLook'
import Footer from './components/Primary/Footer'
import Gallery from './components/Primary/Galery'
import Header from './components/Primary/Header'
import OpCalendar from './components/Primary/OpCalendar'
import Videos from './components/Primary/Videos'

function App() {
  return (
    <Center>
      <Box w="clamp(400px, 80%, 1000px)" h="100vh">
        <Header />
        <FirstLook />
        <OpCalendar />
        <Gallery />
        <Videos />
        <Footer />
      </Box>
    </Center>
  )
}

export default App
