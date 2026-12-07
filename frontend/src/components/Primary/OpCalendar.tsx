import { Paper } from '@mantine/core'
import { Schedule, type ScheduleEventData, type ScheduleViewLevel } from '@mantine/schedule'
import dayjs from 'dayjs'
import { useState } from 'react'

import type { UpcomingEvent } from '../../types/types'

interface OpCalendarProps {
  events: UpcomingEvent[]
  onEventClick?: (event: UpcomingEvent) => void
}

const allowedViews: ScheduleViewLevel[] = ['week', 'month']

function OpCalendar({ events, onEventClick }: OpCalendarProps) {
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'))

  const scheduleEvents: ScheduleEventData[] = events.map(event => ({
    id: event.id,
    title: event.title,
    start: event.start,
    end: event.end ?? dayjs(event.start).add(1, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    color: event.color,
    payload: { description: event.description },
  }))

  const handleEventClick = (scheduleEvent: ScheduleEventData) => {
    if (!onEventClick) {
      return
    }
    const matched = events.find(event => event.id === String(scheduleEvent.id))
    if (matched) {
      onEventClick(matched)
    }
  }

  return (
    <Paper bg="var(--element-bg-color)" bdrs="md" p="md" shadow="sm">
      <Schedule
        defaultView="month"
        date={date}
        onDateChange={setDate}
        events={scheduleEvents}
        onEventClick={onEventClick ? handleEventClick : undefined}
        monthViewProps={{ viewSelectProps: { views: allowedViews } }}
        weekViewProps={{
          viewSelectProps: { views: allowedViews },
          scrollAreaProps: { mah: 500 },
          startScrollTime: '08:00:00',
        }}
      />
    </Paper>
  )
}

export default OpCalendar
