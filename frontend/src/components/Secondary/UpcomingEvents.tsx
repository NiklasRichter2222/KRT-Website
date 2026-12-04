import { Badge, Card, Group, Paper, Stack, Text, Title } from '@mantine/core'
import dayjs from 'dayjs'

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

function DimmingBackground({ events }: FirstLookProps) {
  // Always pick the next 3 upcoming events, regardless of how far out they are
  const nextThreeEvents = events
    .filter(event => dayjs(event.start).isAfter(dayjs()))
    .sort((a, b) => dayjs(a.start).valueOf() - dayjs(b.start).valueOf())
    .slice(0, 3)

  return (
    <Paper p="md" radius="md" withBorder shadow="sm">
      <Stack gap="sm">
        <Title order={4}>Upcoming Events</Title>

        {nextThreeEvents.length === 0
          ? (
              <Text size="sm" c="dimmed">
                No upcoming events scheduled.
              </Text>
            )
          : (
              nextThreeEvents.map(event => (
                <Card key={event.id} withBorder radius="sm" padding="sm">
                  <Group justify="space-between" mb={4} wrap="nowrap">
                    <Text fw={600} size="sm" truncate>
                      {event.title}
                    </Text>
                    <Badge color={event.color} variant="light" size="sm">
                      {dayjs(event.start).format('MMM D, HH:mm')}
                    </Badge>
                  </Group>
                  <Text size="xs" c="dimmed" lineClamp={2}>
                    {event.description}
                  </Text>
                </Card>
              ))
            )}
      </Stack>
    </Paper>
  )
}

export default DimmingBackground
