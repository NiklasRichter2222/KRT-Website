import { BackgroundImage, HoverCard, Paper, Stack, UnstyledButton } from '@mantine/core'

interface EventDetailsProps {
  title?: string
  text: string
  imageid?: string
  eventProps: React.ComponentPropsWithoutRef<'button'> & { children: React.ReactNode }
}

function EventDetails({ title = 'Event Details', text, imageid, eventProps }: EventDetailsProps) {
  return (
    <HoverCard position="right" width={280} shadow="md" radius="md" closeDelay={100} withArrow arrowSize={14} withinPortal>
      <HoverCard.Target>
        <UnstyledButton {...eventProps} title={undefined} />
      </HoverCard.Target>
      <HoverCard.Dropdown p={0} bg="var(--element-bg-color)">
        <Paper w="100%" bg="var(--element-bg-color)" bdrs="md" p="md" shadow="sm">
          <Stack>
            {imageid && (
              <BackgroundImage
                src={`/api/images/op/${encodeURIComponent(imageid)}`}
                w="100%"
                h="100px"
                radius="md"
              />
            )}
            <h3>{title}</h3>
            <p>{text}</p>
          </Stack>
        </Paper>
      </HoverCard.Dropdown>
    </HoverCard>
  )
}

export default EventDetails
