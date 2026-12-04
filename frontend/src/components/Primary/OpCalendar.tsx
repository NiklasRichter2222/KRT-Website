import { Schedule, type ScheduleEventData, type ScheduleViewLevel } from '@mantine/schedule'
import dayjs from 'dayjs'
import { useState } from 'react'

import type { UpcomingEvent } from '../../types/types'

interface OpCalendarProps {
  events: UpcomingEvent[]
}

const allowedViews: ScheduleViewLevel[] = ['week', 'month']

function OpCalendar({ events }: OpCalendarProps) {
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'))

  const scheduleEvents: ScheduleEventData[] = events.map(event => ({
    id: event.id,
    title: event.title,
    start: event.start,
    end: event.end ?? dayjs(event.start).add(1, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    color: event.color,
    payload: { description: event.description },
  }))

  return (
    <Schedule
      defaultView="month"
      date={date}
      onDateChange={setDate}
      events={scheduleEvents}
      monthViewProps={{ viewSelectProps: { views: allowedViews } }}
      weekViewProps={{
        viewSelectProps: { views: allowedViews },
        scrollAreaProps: { mah: 500 },
        startScrollTime: '08:00:00',
      }}
    />
  )
}

export default OpCalendar
