import { Paper } from '@mantine/core'
import { Schedule, type ScheduleEventData, type ScheduleEventProps, type ScheduleViewLevel } from '@mantine/schedule'
import dayjs from 'dayjs'
import { useState } from 'react'

import type { UpcomingEvent } from '../../types/types'
import OpCalendarBar from '../Secondary/OpCalendarBar'
import EventDetails from './EventDetails'

interface OpCalendarProps {
  events: UpcomingEvent[]
  onEventClick?: (event: UpcomingEvent) => void
  onEventHover?: (event: UpcomingEvent) => void
  timezone?: string
  setTimezone?: (tz: string) => void
  userTimeZone?: string
}

const allowedViews: ScheduleViewLevel[] = ['week', 'month']

function OpCalendar({ events, onEventClick, onEventHover, timezone, setTimezone, userTimeZone }: OpCalendarProps) {
  const defaultUserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const [internalTimezone, setInternalTimezone] = useState<string>(defaultUserTimeZone)
  const [view, setView] = useState<ScheduleViewLevel>('month')
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'))

  const activeUserTimeZone = userTimeZone ?? defaultUserTimeZone
  const activeTimezone = timezone ?? internalTimezone
  const handleSetTimezone = setTimezone ?? setInternalTimezone

  const scheduleEvents: ScheduleEventData[] = events.map((event) => {
    const start = dayjs.utc(event.start).tz(activeTimezone)
    const end = event.end
      ? dayjs.utc(event.end).tz(activeTimezone)
      : start.add(1, 'hour')

    return {
      id: event.id,
      title: event.title,
      start: start.format('YYYY-MM-DD HH:mm:ss'),
      end: end.format('YYYY-MM-DD HH:mm:ss'),
      color: event.color,
      payload: { description: event.description },
    }
  })

  const handleEventClick = (scheduleEvent: ScheduleEventData) => {
    if (!onEventClick) {
      return
    }
    const matched = events.find(event => event.id === String(scheduleEvent.id))
    if (matched) {
      onEventClick(matched)
    }
  }

  const handleEventHover = (scheduleEvent: ScheduleEventData) => {
    if (!onEventHover) {
      return
    }
    const matched = events.find(event => event.id === String(scheduleEvent.id))
    if (matched) {
      onEventHover(matched)
    }
  }

  const renderEvent: ScheduleEventProps['renderEvent'] = (event, props) => (
    <EventDetails
      title={event.title}
      text={event.payload?.description ?? 'No description'}
      eventProps={props}
    />
  )

  return (
    <Paper bg="var(--element-bg-color)" bdrs="md" p="md" shadow="sm">
      <OpCalendarBar userTimeZone={activeUserTimeZone} allowedViews={allowedViews} view={view} setView={setView} timezone={activeTimezone} setTimezone={handleSetTimezone} date={date} setDate={setDate} />
      <Schedule
        view={view}
        onViewChange={setView}
        date={date}
        onDateChange={setDate}
        events={scheduleEvents}
        onEventClick={onEventClick ? handleEventClick : undefined}
        monthViewProps={{ withHeader: false, renderEvent }}
        weekViewProps={{
          withHeader: false,
          renderEvent,
          scrollAreaProps: { mah: 500 },
          startScrollTime: '08:00:00',
        }}
      />
    </Paper>
  )
}

export default OpCalendar
