import { Button, ColorInput, Group, Paper, Stack, Text, Textarea, TextInput, Title } from '@mantine/core'
import { DateTimePicker } from '@mantine/dates'
import dayjs from 'dayjs'
import type { FormEvent } from 'react'

import type { UpcomingEvent } from '../../types/types'

export interface EditEventProps {
  event: UpcomingEvent | null
  onChange: (event: UpcomingEvent | null) => void
  onSave?: (event: UpcomingEvent) => void | Promise<void>
  onDelete?: (event: UpcomingEvent) => void | Promise<void>
  onCancel?: () => void
  loading?: boolean
  isNew?: boolean
}

const COLOR_SWATCHES = [
  '#228be6',
  '#40c057',
  '#fab005',
  '#fa5252',
  '#be4bdb',
  '#15aabf',
  '#fd7e14',
]

function formatDateTime(value: string | null): string {
  if (!value) {
    return ''
  }
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed.format('YYYY-MM-DD HH:mm:ss') : value
}

function EditEvent({
  event,
  onChange,
  onSave,
  onDelete,
  onCancel,
  loading = false,
  isNew = false,
}: EditEventProps) {
  if (!event) {
    return (
      <Paper bg="var(--element-bg-color)" withBorder p="lg" radius="md">
        <Text c="dimmed" ta="center">
          Select an event to edit.
        </Text>
      </Paper>
    )
  }

  const updateField = <K extends keyof UpcomingEvent>(
    field: K,
    value: UpcomingEvent[K],
  ) => {
    onChange({
      ...event,
      [field]: value,
    })
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    await onSave?.(event)
  }

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    }
    else {
      onChange(null)
    }
  }

  return (
    <Paper bg="var(--element-bg-color)" withBorder p="lg" radius="md">
      <form onSubmit={handleSubmit}>
        <Stack gap="md">
          <Group justify="space-between" align="center">
            <Title order={3}>{isNew ? 'Add Event' : 'Edit Event'}</Title>
            <Text size="xs" c="dimmed">
              ID:
              {' '}
              {event.id}
            </Text>
          </Group>

          <TextInput
            label="Title"
            placeholder="Operation name"
            required
            value={event.title}
            onChange={e => updateField('title', e.currentTarget.value)}
          />

          <Textarea
            label="Description"
            placeholder="Event details"
            minRows={3}
            autosize
            value={event.description}
            onChange={e => updateField('description', e.currentTarget.value)}
          />

          <Group grow align="flex-start">
            <DateTimePicker
              label="Start"
              placeholder="Pick start date and time"
              required
              valueFormat="YYYY-MM-DD HH:mm:ss"
              value={event.start || null}
              onChange={value => updateField('start', formatDateTime(value))}
            />

            <DateTimePicker
              label="End"
              placeholder="Pick end date and time"
              clearable
              valueFormat="YYYY-MM-DD HH:mm:ss"
              value={event.end || null}
              onChange={value =>
                updateField('end', value ? formatDateTime(value) : undefined)}
            />
          </Group>

          <ColorInput
            label="Color"
            placeholder="Pick event color"
            swatches={COLOR_SWATCHES}
            value={event.color}
            onChange={value => updateField('color', value)}
          />

          <Group justify="space-between" mt="sm">
            {onDelete && !isNew
              ? (
                  <Button
                    color="red"
                    variant="light"
                    loading={loading}
                    onClick={() => onDelete(event)}
                  >
                    Delete
                  </Button>
                )
              : <div />}

            <Group gap="sm">
              <Button
                variant="subtle"
                disabled={loading}
                onClick={handleCancel}
              >
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                {isNew ? 'Create Event' : 'Save Changes'}
              </Button>
            </Group>
          </Group>
        </Stack>
      </form>
    </Paper>
  )
}

export default EditEvent
