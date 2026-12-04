import { Box, Button, Center, Group } from '@mantine/core'

function Header() {
  return (
    <Box w="100%" h="100px">
      <Center h="100%" w="100%">
        <Group justify="space-between" gap="xl" w="100%">
          <h1>I am Header</h1>
          <Button>Join the Discord</Button>
        </Group>
      </Center>
    </Box>
  )
}

export default Header
