import { Avatar, Box, Button, Center, Group, useComputedColorScheme, useMantineColorScheme } from '@mantine/core'
import { IconBrightness } from '@tabler/icons-react'
import { Link, useNavigate } from '@tanstack/react-router'

function AdminHeader() {
  const computedColorScheme = useComputedColorScheme('light')
  const { setColorScheme } = useMantineColorScheme()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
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
    <Box w="100%" mih={{ base: 'auto', sm: 100 }} py={{ base: 'sm', sm: 0 }}>
      <Center mih="inherit" w="100%">
        <Group justify="space-between" gap="sm" w="100%">
          <Group gap="sm" wrap="nowrap">
            <Avatar src="/api/images/logo" radius="md" />
            <h1 style={{ margin: 0, fontSize: 'clamp(1.15rem, 4vw, 2rem)', lineHeight: 1.2 }}>Knights of the Round Table</h1>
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
