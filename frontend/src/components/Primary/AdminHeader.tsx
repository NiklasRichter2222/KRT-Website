import { Avatar, Box, Button, Center, Group, useComputedColorScheme, useMantineColorScheme } from '@mantine/core'
import { IconBrightness } from '@tabler/icons-react'
import { Link, useNavigate } from '@tanstack/react-router'

import Icon from '../../assets/krt logo.webp'

function AdminHeader() {
  const computedColorScheme = useComputedColorScheme('light')
  const { setColorScheme } = useMantineColorScheme()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })
      if (response.ok) {
        await navigate({ to: '/login' })
      }
      else {
        console.error('Logout failed')
      }
    }
    catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <Box w="100%" h="100px">
      <Center h="100%" w="100%">
        <Group justify="space-between" gap="xl" w="100%">
          <Group justify="space-between" gap="xl">
            <Avatar src={Icon} radius="md" />
            <h1>Knights of the Round Table</h1>
          </Group>
          <Group justify="space-between" gap="sm">
            <Button
              px={6}
              onClick={handleLogout}
            >
              Logout
            </Button>
            <Button
              px={6}
              component={Link}
              to="/"
            >
              Home
            </Button>
            <Button
              px={6}
              onClick={() =>
                setColorScheme(computedColorScheme === 'dark' ? 'light' : 'dark')}
            >
              <IconBrightness size={24} stroke={2} />
            </Button>
          </Group>
        </Group>
      </Center>
    </Box>
  )
}

export default AdminHeader
