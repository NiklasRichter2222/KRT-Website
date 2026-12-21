import { Box, Button, Group } from '@mantine/core'
import { type DateStringValue } from '@mantine/dates'
import { ScheduleHeader, type ScheduleViewLevel } from '@mantine/schedule'
import dayjs from 'dayjs'

import OpCalendarBarModal from './OpCalendarBarModal'

interface OpCalendarProps {
  date: DateStringValue
  setDate: (date: DateStringValue) => void
  view: ScheduleViewLevel
  setView: (view: ScheduleViewLevel) => void
  timezone: string
  setTimezone: (tz: string) => void
  allowedViews: ScheduleViewLevel[]
  userTimeZone: string
}

function OpCalendarBar({ view, setView, timezone, setTimezone, date, setDate, allowedViews, userTimeZone }: OpCalendarProps) {
  const step = (dir: 1 | -1) => {
    const unit = view === 'month' ? 'month' : 'week'
    setDate(dayjs(date).add(dir, unit).format('YYYY-MM-DD') as DateStringValue)
  }
  return (
    <Box bg="var(--element-bg-color)" bdrs="md">

      <ScheduleHeader>
        <Group justify="space-between" w="100%" gap="xs">
          <Group gap="4">
            <ScheduleHeader.Previous onClick={() => step(-1)} />
            <OpCalendarBarModal date={date} setDate={setDate} view={view} />
            <ScheduleHeader.Next onClick={() => step(1)} />
            <ScheduleHeader.Today
              onClick={() => setDate(dayjs().format('YYYY-MM-DD') as DateStringValue)}
            />
          </Group>
          <Group gap="xs">
            <Group gap="4">
              <Button
                size="xs"
                onClick={() => setTimezone?.('UTC')}
                variant={timezone === 'UTC' ? 'filled' : 'default'}
              >
                UTC
              </Button>
              <Button
                size="xs"
                onClick={() => setTimezone?.(userTimeZone)}
                variant={timezone !== 'UTC' ? 'filled' : 'default'}
              >
                {userTimeZone}
              </Button>
            </Group>
            <ScheduleHeader.ViewSelect
              value={view}
              onChange={setView}
              views={allowedViews}
            />
          </Group>
        </Group>

      </ScheduleHeader>
    </Box>
  )
}

export default OpCalendarBar
