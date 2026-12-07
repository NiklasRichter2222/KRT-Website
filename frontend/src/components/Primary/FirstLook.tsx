import {
  Button,
  Grid,
  Group,
  Paper,
  Stack,
  Text,
  Title,
  useComputedColorScheme,
} from '@mantine/core'

import Background from '../../assets/20E71C1.jpg'
import { config } from '../../config'
import DimmingBackground from '../Secondary/DimmingBackground'
import UpcomingEvents from '../Secondary/UpcomingEvents'
interface FirstLookProps {
  events: UpcomingEvent[]
}
interface UpcomingEvent {
  id: string
  title: string
  description: string
  start: string // YYYY-MM-DD HH:mm:ss
  color: string
}

function FirstLook({ events }: FirstLookProps) {
  const colorScheme = useComputedColorScheme()

  return (
    <Paper w="100%" bg="var(--element-bg-color)" bdrs="md" shadow="sm" style={{ overflow: 'hidden' }}>

      <DimmingBackground
        src={Background}
        w="100%"
        h="600px"
        dimOpacity={colorScheme === 'dark' ? 0.5 : 0}
      >
        <Stack justify="space-between" h="100%" w="100%" p="xl" pt="125px">
          <Grid align="center" w="100%">
            {/* Left column: Hero text */}
            <Grid.Col span={{ base: 12, md: 7 }}>
              <Stack gap="md">
                <Title order={1}>Welcome to Our Website</Title>
                <Text size="lg">
                  Discover the latest news, events, and updates from our
                  community. Join us and be part of the journey!
                </Text>
              </Stack>
            </Grid.Col>

            {/* Right column: Next 3 upcoming events */}
            <Grid.Col span={{ base: 12, md: 5 }}>
              <UpcomingEvents events={events} />
            </Grid.Col>
          </Grid>

          {/* Bottom actions */}
          <Group justify="flex-start" gap="md">
            <Button
              size="lg"
              component="a"
              href={config.dclink}
              target="_blank"
              rel="noopener noreferrer"
            >
              Join our Discord
            </Button>
            <Button
              size="lg"
              variant="default"
              onClick={() => {
                document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              Gallery
            </Button>
          </Group>
        </Stack>
      </DimmingBackground>
    </Paper>
  )
}

export default FirstLook
