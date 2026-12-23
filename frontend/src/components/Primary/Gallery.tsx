import { AspectRatio, Box, Center, Image, Loader, Modal, SimpleGrid, Text, UnstyledButton } from '@mantine/core'
import { IconCheck } from '@tabler/icons-react'
import { useEffect, useState } from 'react'

export interface OpImage {
  imageid: string
  url: string
}

export interface GalleryProps {
  opened: boolean
  selectedImageId?: string
  onSelect: (imageid: string) => void
  onClose: () => void
}

function Gallery({ opened, selectedImageId, onSelect, onClose }: GalleryProps) {
  const [images, setImages] = useState<OpImage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!opened) {
      return
    }

    let cancelled = false

    const fetchImages = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch('/api/images/op', {
          credentials: 'include',
        })
        if (!response.ok) {
          throw new Error(`Failed to fetch op images (${response.status})`)
        }
        const result: unknown = await response.json()
        if (!cancelled) {
          setImages(Array.isArray(result) ? (result as OpImage[]) : [])
        }
      }
      catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load uploaded images.')
        }
      }
      finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchImages()

    return () => {
      cancelled = true
    }
  }, [opened])

  const handleSelect = (imageid: string) => {
    onSelect(imageid)
    onClose()
  }

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Select an Uploaded Op Image"
      centered
      size="xl"
      radius="md"
      overlayProps={{ backgroundOpacity: 0.65, blur: 3 }}
      styles={{
        content: { backgroundColor: 'var(--element-bg-color)' },
        header: { backgroundColor: 'var(--element-bg-color)' },
      }}
    >
      {loading && (
        <Center py="xl">
          <Loader />
        </Center>
      )}

      {!loading && error && (
        <Text c="red" ta="center" py="lg">
          {error}
        </Text>
      )}

      {!loading && !error && images.length === 0 && (
        <Text c="dimmed" ta="center" py="lg">
          No uploaded op images available yet.
        </Text>
      )}

      {!loading && !error && images.length > 0 && (
        <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="sm">
          {images.map((image) => {
            const isSelected = image.imageid === selectedImageId
            return (
              <UnstyledButton
                key={image.imageid}
                onClick={() => handleSelect(image.imageid)}
                aria-label={`Select image ${image.imageid}`}
                aria-pressed={isSelected}
                style={{
                  position: 'relative',
                  borderRadius: 'var(--mantine-radius-md)',
                  overflow: 'hidden',
                  border: isSelected
                    ? '2px solid var(--mantine-color-blue-6)'
                    : '2px solid transparent',
                  cursor: 'pointer',
                }}
              >
                <AspectRatio ratio={16 / 9}>
                  <Image
                    src={image.url}
                    alt={image.imageid}
                    fit="cover"
                  />
                </AspectRatio>
                {isSelected && (
                  <Box
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      backgroundColor: 'var(--mantine-color-blue-6)',
                      color: 'white',
                      borderRadius: '50%',
                      width: 24,
                      height: 24,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <IconCheck size={14} stroke={2.5} />
                  </Box>
                )}
              </UnstyledButton>
            )
          })}
        </SimpleGrid>
      )}
    </Modal>
  )
}

export default Gallery
