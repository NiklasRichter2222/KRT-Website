import { type FloatingPosition, HoverCard, Image, Paper, Stack, Text, Title, UnstyledButton } from '@mantine/core'
import type { ScheduleEventData } from '@mantine/schedule'
import dayjs from 'dayjs'
import { useState } from 'react'

interface EventDetailsProps {
  event: ScheduleEventData
  timezone?: string
  position?: FloatingPosition
  eventProps?: React.ComponentPropsWithoutRef<'button'> & { children: React.ReactNode }
  children?: React.ReactNode
}

function formatDateTime(value: ScheduleEventData['start'] | undefined) {
  if (!value) {
    return null
  }
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed.format('MMM D, YYYY HH:mm') : String(value)
}

function EventDetails({ event, timezone, position = 'right', eventProps, children }: EventDetailsProps) {
  const startText = formatDateTime(event.start)
  const endText = formatDateTime(event.end)
  const imageSrc = event.payload?.imageid
    ? `/api/images/op/${encodeURIComponent(event.payload.imageid)}`
    : undefined
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  const showImage = Boolean(imageSrc && failedSrc !== imageSrc)
  const isImageLoaded = Boolean(imageSrc && loadedSrc === imageSrc)

  return (
    <HoverCard position={position} width={280} shadow="md" radius="md" closeDelay={100} withArrow arrowSize={14} withinPortal>
      <HoverCard.Target>
        {eventProps ? <UnstyledButton {...eventProps} title={undefined} /> : children}
      </HoverCard.Target>
      <HoverCard.Dropdown p={0} bg="var(--element-bg-color)">
        <Paper w="100%" bg="var(--element-bg-color)" bdrs="md" p="md" shadow="sm">
          <Stack gap="xs">
            {showImage && (
              <Image
                src={imageSrc}
                alt={event.title}
                w="100%"
                h={100}
                radius="md"
                fit="cover"
                style={isImageLoaded ? undefined : { display: 'none' }}
                onLoad={() => setLoadedSrc(imageSrc ?? null)}
                onError={() => setFailedSrc(imageSrc ?? null)}
              />
            )}
            <Title order={4}>{event.title}</Title>
            <Stack gap={2}>
              <Text size="xs" c="dimmed">
                Start:
                {' '}
                {startText ?? 'N/A'}
                {timezone ? ` (${timezone})` : ''}
              </Text>
              <Text size="xs" c="dimmed">
                End:
                {' '}
                {endText ?? 'N/A'}
                {timezone ? ` (${timezone})` : ''}
              </Text>
            </Stack>
            <Text size="sm">{event.payload?.description ?? 'No description'}</Text>
          </Stack>
        </Paper>
      </HoverCard.Dropdown>
    </HoverCard>
  )
}

export default EventDetails
