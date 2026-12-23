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

import type { UpcomingEvent } from '../../types/types'
import DimmingBackground from '../Secondary/DimmingBackground'
import UpcomingEvents from '../Secondary/UpcomingEvents'

interface FirstLookProps {
  events: UpcomingEvent[]
  timezone: string
  dclink: string
}

function FirstLook({ events, timezone, dclink }: FirstLookProps) {
  const colorScheme = useComputedColorScheme()

  return (
    <Paper w="100%" bg="var(--element-bg-color)" bdrs="md" shadow="sm" style={{ overflow: 'hidden' }}>

      <DimmingBackground
        src="/api/images/background"
        w="100%"
        mih={{ base: 'auto', md: 600 }}
        dimOpacity={colorScheme === 'dark' ? 0.5 : 0}
      >
        <Stack justify="space-between" mih={{ base: 'auto', md: 600 }} w="100%" p={{ base: 'md', sm: 'xl' }} pt={{ base: 'lg', md: '125px' }} gap="lg">
          <Grid align="center" w="100%">
            {/* Left column: Hero text */}
            <Grid.Col span={{ base: 12, md: 7 }}>
              <Stack gap="md">
                <Title order={1}>Welcome to the Knights of the Round Table</Title>
                <Text size="lg">
                  We are a tactical gaming community built on teamwork,
                  coordinated operations, and good company. Browse our upcoming
                  ops, check out highlights from past missions, and hop into
                  Discord to take your seat at the table.
                </Text>
              </Stack>
            </Grid.Col>

            {/* Right column: Next 3 upcoming events */}
            <Grid.Col span={{ base: 12, md: 5 }}>
              <UpcomingEvents events={events} timezone={timezone} />
            </Grid.Col>
          </Grid>

          {/* Bottom actions */}
          <Group justify="flex-start" gap="md">
            <Button
              size="lg"
              component="a"
              href={dclink}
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
