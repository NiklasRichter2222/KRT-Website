import { Box, Group, Stack } from '@mantine/core'

import { config } from '../../config'
import YtEmbedd from '../Secondary/YtEmbedd'

function Videos() {
  return (
    <Box w="100%">
      <Stack justify="space-between" gap="calc(var(--vgap) / 2)">
        <Group justify="space-between" gap="var(--hgap)" grow>
          <YtEmbedd link={config.ytembedd1} />
          <YtEmbedd link={config.ytembedd2} />
        </Group>
        <Group justify="space-between" gap="var(--hgap)" grow>
          <YtEmbedd link={config.ytembedd3} />
          <YtEmbedd link={config.ytembedd4} />
        </Group>
      </Stack>
    </Box>
  )
}

export default Videos
