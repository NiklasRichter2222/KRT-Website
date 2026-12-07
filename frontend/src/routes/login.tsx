import { Avatar, Button, Center, Paper, Stack, Text, Title } from '@mantine/core'
import { IconBrandDiscord } from '@tabler/icons-react'
import { createFileRoute, isRedirect, Link, redirect } from '@tanstack/react-router'

import Icon from '../assets/krt logo.webp'

const API_BASE_URL = 'http://localhost:8000'

export const Route = createFileRoute('/login')({
  beforeLoad: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        credentials: 'include',
      })
      if (response.ok) {
        throw redirect({ to: '/admin' })
      }
    }
    catch (error) {
      if (isRedirect(error)) {
        throw error
      }
      console.error('Error checking auth:', error)
    }
  },
  component: LoginPage,
})

function LoginPage() {
  return (
    <Center mih="100vh" p="md" bg="var(--bg-color)">
      <Paper bg="var(--element-bg-color)" withBorder shadow="md" p="xl" radius="md" w="100%" maw={400}>
        <Stack align="center" gap="md">
          <Avatar src={Icon} size={64} radius="md" />
          <Stack align="center" gap={4}>
            <Title order={2}>Admin Login</Title>
            <Text c="dimmed" size="sm" ta="center">
              Sign in with an authorized Discord account to access the admin panel.
            </Text>
          </Stack>

          <Button
            component="a"
            href={`${API_BASE_URL}/api/auth/discord/login`}
            fullWidth
            size="md"
            leftSection={<IconBrandDiscord size={20} />}
          >
            Login with Discord
          </Button>

          <Button
            component={Link}
            to="/"
            variant="subtle"
            size="sm"
            fullWidth
          >
            Back to Home
          </Button>
        </Stack>
      </Paper>
    </Center>
  )
}
