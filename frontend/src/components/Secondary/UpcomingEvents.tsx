import { Badge, Card, Group, Paper, Stack, Text, Title } from '@mantine/core'
import type { ScheduleEventData } from '@mantine/schedule'
import dayjs from 'dayjs'

import type { UpcomingEvent } from '../../types/types'
import EventDetails from './EventDetails'

interface UpcomingEventsProps {
  events: UpcomingEvent[]
  timezone: string
}

function UpcomingEvents({ events, timezone }: UpcomingEventsProps) {
  // Always pick the next 3 upcoming events, regardless of how far out they are
  const nextThreeEvents = events
    .filter(event => !event.hideFromUpcoming && dayjs.utc(event.start).isAfter(dayjs()))
    .sort((a, b) => dayjs.utc(a.start).valueOf() - dayjs.utc(b.start).valueOf())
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
              nextThreeEvents.map((event) => {
                const start = dayjs.utc(event.start).tz(timezone)
                const end = event.end
                  ? dayjs.utc(event.end).tz(timezone)
                  : start.add(1, 'hour')

                const scheduleEvent: ScheduleEventData = {
                  id: event.id,
                  title: event.title,
                  start: start.format('YYYY-MM-DD HH:mm:ss'),
                  end: end.format('YYYY-MM-DD HH:mm:ss'),
                  color: event.color,
                  payload: {
                    description: event.description,
                    imageid: event.imageid,
                  },
                }

                return (
                  <EventDetails
                    key={event.id}
                    event={scheduleEvent}
                    timezone={timezone}
                    position="left"
                  >
                    <Card withBorder radius="sm" padding="sm">
                      <Group justify="space-between" mb={4} wrap="nowrap">
                        <Text fw={600} size="sm" truncate>
                          {event.title}
                        </Text>
                        <Badge color={event.color} variant="light" size="sm">
                          {start.format('MMM D, HH:mm')}
                        </Badge>
                      </Group>
                      <Text size="xs" c="dimmed" lineClamp={2}>
                        {event.description}
                      </Text>
                    </Card>
                  </EventDetails>
                )
              })
            )}
      </Stack>
    </Paper>
  )
}

export default UpcomingEvents
