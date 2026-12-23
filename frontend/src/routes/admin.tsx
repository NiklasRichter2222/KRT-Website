import { Button, Center, Group, Stack } from '@mantine/core'
import { IconPlus } from '@tabler/icons-react'
import { createFileRoute, isRedirect, redirect } from '@tanstack/react-router'
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'

import AdminHeader from '../components/Primary/AdminHeader'
import EditEvent from '../components/Primary/EditEvent'
import OpCalendar from '../components/Primary/OpCalendar'
import type { UpcomingEvent } from '../types/types'

export const Route = createFileRoute('/admin')({
  beforeLoad: async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      })
      if (!response.ok) {
        throw redirect({ to: '/login' })
      }
    }
    catch (error) {
      if (isRedirect(error)) {
        throw error
      }
      console.error('Error checking auth:', error)
      throw redirect({ to: '/login' })
    }
  },
  component: AdminPage,
})

function AdminPage() {
  const [events, setEvents] = useState<UpcomingEvent[]>([])
  const [selectedEvent, setSelectedEvent] = useState<UpcomingEvent | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/events/')
        if (!response.ok) {
          throw new Error(`Failed to fetch events: ${response.status}`)
        }
        const result = await response.json()
        setEvents(Array.isArray(result) ? result : [])
      }
      catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [])

  const handleAddEvent = () => {
    const start = dayjs().add(1, 'hour').startOf('hour')
    setIsCreating(true)
    setSelectedEvent({
      id: crypto.randomUUID(),
      title: '',
      description: '',
      start: start.format('YYYY-MM-DD HH:mm:ss'),
      end: start.add(1, 'hour').format('YYYY-MM-DD HH:mm:ss'),
      color: '#228be6',
      hideFromUpcoming: false,
    })
  }

  const handleSelectEvent = (event: UpcomingEvent) => {
    setIsCreating(false)
    setSelectedEvent(event)
  }

  const handleSaveEvent = async (updatedEvent: UpcomingEvent) => {
    setSaving(true)
    try {
      if (isCreating) {
        const response = await fetch('/api/events/', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedEvent),
        })
        if (!response.ok) {
          throw new Error('Failed to create event')
        }
        setEvents(prev => [...prev, updatedEvent])
      }
      else {
        const response = await fetch(
          `/api/events/?id=${encodeURIComponent(updatedEvent.id)}`,
          {
            method: 'PUT',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedEvent),
          },
        )
        if (!response.ok) {
          throw new Error('Failed to update event')
        }
        setEvents(prev =>
          prev.map(event => (event.id === updatedEvent.id ? updatedEvent : event)))
      }
      setSelectedEvent(null)
      setIsCreating(false)
    }
    catch (error) {
      console.error('Error saving event:', error)
    }
    finally {
      setSaving(false)
    }
  }

  const handleDeleteEvent = async (eventToDelete: UpcomingEvent) => {
    setSaving(true)
    try {
      const response = await fetch(
        `/api/events/?id=${encodeURIComponent(eventToDelete.id)}`,
        {
          method: 'DELETE',
          credentials: 'include',
        },
      )
      if (!response.ok) {
        throw new Error('Failed to delete event')
      }
      setEvents(prev => prev.filter(event => event.id !== eventToDelete.id))
      setSelectedEvent(null)
    }
    catch (error) {
      console.error('Error deleting event:', error)
    }
    finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setSelectedEvent(null)
    setIsCreating(false)
  }

  return (
    <Center bg="var(--bg-color)">
      <Stack w={{ base: '100%', sm: 'clamp(400px, 80%, 1300px)' }} px={{ base: 'xs', sm: 0 }} miw={0} mih="100vh">
        <AdminHeader />
        <Group justify="flex-end">
          <Button leftSection={<IconPlus size={18} />} onClick={handleAddEvent}>
            Add Event
          </Button>
        </Group>
        <OpCalendar events={events} onEventClick={handleSelectEvent} />
        <EditEvent
          event={selectedEvent}
          onChange={setSelectedEvent}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
          onCancel={handleCancel}
          loading={saving}
          isNew={isCreating}
        />
      </Stack>
    </Center>
  )
}
