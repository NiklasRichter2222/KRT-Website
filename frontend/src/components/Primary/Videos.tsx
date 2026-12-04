import { Box, Group, Stack } from '@mantine/core'

import YtEmbedd from '../Secondary/YtEmbedd'

function Videos() {
  return (
    <Box w="100%">
      <Stack justify="space-between">
        <Group justify="space-between" gap="xl" grow>
          <YtEmbedd link="https://www.youtube.com/embed/FcbwVXk83U8" />
          <YtEmbedd link="https://www.youtube.com/embed/FcbwVXk83U8" />
        </Group>
        <Group justify="space-between" gap="xl" grow>
          <YtEmbedd link="https://www.youtube.com/embed/FcbwVXk83U8" />
          <YtEmbedd link="https://www.youtube.com/embed/FcbwVXk83U8" />
        </Group>
      </Stack>
    </Box>
  )
}

export default Videos
