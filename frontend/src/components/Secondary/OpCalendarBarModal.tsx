import { Button, Group, Popover, Stack, Text } from '@mantine/core'
import { type DateStringValue } from '@mantine/dates'
import { ScheduleHeader, type ScheduleViewLevel } from '@mantine/schedule'
import dayjs from 'dayjs'
import { useState } from 'react'

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

interface MonthYearPickerProps {
  date: DateStringValue
  setDate: (date: DateStringValue) => void
  view: ScheduleViewLevel
}

function OpCalendarBarModal({ date, setDate, view }: MonthYearPickerProps) {
  const [opened, setOpened] = useState(false)

  const current = dayjs(date)
  const currentMonth = current.month()
  const currentYear = current.year()
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i)

  const selectMonth = (monthIndex: number) => {
    setDate(current.month(monthIndex).format('YYYY-MM-DD') as DateStringValue)
  }

  const selectYear = (year: number) => {
    setDate(current.year(year).format('YYYY-MM-DD') as DateStringValue)
  }

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-start"
      shadow="md"
    >
      <Popover.Target>
        <ScheduleHeader.Control
          interactive={true}
          onClick={() => setOpened(o => !o)}
        >
          {current.format(view === 'month' ? 'MMMM YYYY' : 'MMM D, YYYY')}
        </ScheduleHeader.Control>
      </Popover.Target>

      <Popover.Dropdown p="sm">
        <Group align="flex-start" gap="lg">
          <Stack gap={2}>
            <Text size="sm" fw={600} px="xs" pb={4}>
              Month
            </Text>
            {MONTHS.map((label, idx) => (
              <Button
                key={label}
                size="xs"
                justify="flex-start"
                variant={idx === currentMonth ? 'filled' : 'subtle'}
                color={idx === currentMonth ? undefined : 'gray'}
                onClick={() => selectMonth(idx)}
              >
                {label}
              </Button>
            ))}
          </Stack>

          <Stack gap={2}>
            <Text size="sm" fw={600} px="xs" pb={4}>
              Year
            </Text>
            {years.map(year => (
              <Button
                key={year}
                size="xs"
                justify="flex-start"
                variant={year === currentYear ? 'filled' : 'subtle'}
                color={year === currentYear ? undefined : 'gray'}
                onClick={() => selectYear(year)}
              >
                {year}
              </Button>
            ))}
          </Stack>
        </Group>
      </Popover.Dropdown>
    </Popover>
  )
}

export default OpCalendarBarModal
