import { Button, ColorInput, Group, Image, Paper, parseThemeColor, SimpleGrid, Stack, Switch, Text, Textarea, TextInput, Title, useMantineTheme } from '@mantine/core'
import { DateTimePicker } from '@mantine/dates'
import { Dropzone, type DropzoneProps, type FileWithPath, IMAGE_MIME_TYPE } from '@mantine/dropzone'
import { notifications } from '@mantine/notifications'
import { IconPhoto, IconUpload, IconX } from '@tabler/icons-react'
import dayjs from 'dayjs'
import { type FormEvent, useEffect, useState } from 'react'

import type { UpcomingEvent } from '../../types/types'
import Gallery from './Gallery'

export interface EditEventProps {
  event: UpcomingEvent | null
  onChange: (event: UpcomingEvent | null) => void
  onSave?: (event: UpcomingEvent) => void | Promise<void>
  onDelete?: (event: UpcomingEvent) => void | Promise<void>
  onCancel?: () => void
  loading?: boolean
  isNew?: boolean
  dropzoneProps?: Partial<DropzoneProps>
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
  dropzoneProps,
}: EditEventProps) {
  const theme = useMantineTheme()
  const [preview, setPreview] = useState<{ eventId: string, url: string } | null>(null)
  const [uploading, setUploading] = useState(false)
  const [galleryOpened, setGalleryOpened] = useState(false)

  // Clean up object URL when component unmounts or a new file is selected
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview.url)
      }
    }
  }, [preview])

  if (!event) {
    return (
      <Paper bg="var(--element-bg-color)" withBorder p="lg" radius="md">
        <Text c="dimmed" ta="center">
          Select an event to edit.
        </Text>
      </Paper>
    )
  }

  const previewUrl = preview?.eventId === event.id ? preview.url : null
  const colorValue = event.color ? parseThemeColor({ color: event.color, theme }).value : ''

  const updateField = <K extends keyof UpcomingEvent>(
    field: K,
    value: UpcomingEvent[K],
  ) => {
    onChange({
      ...event,
      [field]: value,
    })
  }

  const handleDrop = async (droppedFiles: FileWithPath[]) => {
    const file = droppedFiles[0]
    if (!file) return

    const objectUrl = URL.createObjectURL(file)
    setPreview({ eventId: event.id, url: objectUrl })
    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/images/op', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (!response.ok) {
        throw new Error(`Upload failed (${response.status})`)
      }

      const data: { imageid: string } = await response.json()

      updateField('imageid', data.imageid)

      notifications.show({
        color: 'green',
        title: 'Image Uploaded',
        message: 'Event image saved successfully.',
      })
    }
    catch (err) {
      setPreview(null)
      notifications.show({
        color: 'red',
        title: 'Error Uploading File',
        message: err instanceof Error ? err.message : 'Could not upload the selected image.',
      })
    }
    finally {
      setUploading(false)
    }
  }

  const handleSelectExistingImage = (imageid: string) => {
    setPreview(null)
    updateField('imageid', imageid)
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

  // Show local preview while/after uploading, or existing saved image if present
  const displayedImage = previewUrl ?? (event.imageid ? `/api/images/op/${encodeURIComponent(event.imageid)}` : undefined)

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

          <SimpleGrid cols={{ base: 1, sm: 2 }}>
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
          </SimpleGrid>

          <Stack gap="xs">
            <Group justify="space-between" align="center">
              <Text size="sm" fw={500}>
                Event Image
              </Text>
              <Button
                type="button"
                variant="light"
                size="xs"
                leftSection={<IconPhoto size={16} />}
                disabled={uploading}
                onClick={() => setGalleryOpened(true)}
              >
                Choose Existing Image
              </Button>
            </Group>

            <Dropzone
              multiple={false}
              maxFiles={1}
              loading={uploading}
              onDrop={handleDrop}
              onReject={() => {
                notifications.show({
                  color: 'red',
                  title: 'Error Uploading File',
                  message: 'The image you selected could not be uploaded.',
                })
              }}
              maxSize={5 * 1024 ** 2}
              accept={IMAGE_MIME_TYPE}
              {...dropzoneProps}
            >
              {displayedImage
                ? (
                    <Image
                      src={displayedImage}
                      alt="Uploaded preview"
                      mah={220}
                      fit="contain"
                      radius="sm"
                      style={{ pointerEvents: 'none' }}
                    />
                  )
                : (
                    <Group justify="center" gap="xl" mih={50} style={{ pointerEvents: 'none' }}>
                      <Dropzone.Accept>
                        <IconUpload size={52} color="var(--mantine-color-blue-6)" stroke={1.5} />
                      </Dropzone.Accept>
                      <Dropzone.Reject>
                        <IconX size={52} color="var(--mantine-color-red-6)" stroke={1.5} />
                      </Dropzone.Reject>
                      <Dropzone.Idle>
                        <IconPhoto size={52} color="var(--mantine-color-dimmed)" stroke={1.5} />
                      </Dropzone.Idle>

                      <div>
                        <Text size="xl" inline>
                          Drag an image here or click to select a file
                        </Text>
                        <Text size="sm" c="dimmed" inline mt={7}>
                          File should not exceed 5 MB
                        </Text>
                      </div>
                    </Group>
                  )}
            </Dropzone>
          </Stack>

          <ColorInput
            label="Color"
            placeholder="Pick event color"
            swatches={COLOR_SWATCHES}
            value={colorValue}
            onChange={value => updateField('color', value)}
          />

          <Switch
            label="Hide from upcoming events"
            description="Keep this event on the calendar without showing it in the Upcoming Events list"
            checked={Boolean(event.hideFromUpcoming)}
            onChange={e => updateField('hideFromUpcoming', e.currentTarget.checked)}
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
                disabled={loading || uploading}
                onClick={handleCancel}
              >
                Cancel
              </Button>
              <Button type="submit" loading={loading} disabled={uploading}>
                {isNew ? 'Create Event' : 'Save Changes'}
              </Button>
            </Group>
          </Group>
        </Stack>
      </form>

      <Gallery
        opened={galleryOpened}
        selectedImageId={event.imageid}
        onSelect={handleSelectExistingImage}
        onClose={() => setGalleryOpened(false)}
      />
    </Paper>
  )
}

export default EditEvent
