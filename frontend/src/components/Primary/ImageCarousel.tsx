import { Carousel } from '@mantine/carousel'
import { AspectRatio, Image, Paper, UnstyledButton } from '@mantine/core'
import Autoplay from 'embla-carousel-autoplay'
import { useEffect, useState } from 'react'

import ImagePreviewModal from '../Secondary/ImagePreviewModal'

function ImageCarousel() {
  const [autoplay] = useState(() => Autoplay({ delay: 2000 }))
  const [images, setImages] = useState<string[]>([])
  const [selectedImage, setSelectedImage] = useState<{ src: string, alt: string } | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/images/gallery')
        if (!response.ok) {
          throw new Error(`Failed to fetch gallery images: ${response.status}`)
        }
        const result = await response.json()
        if (Array.isArray(result)) {
          setImages(result)
        }
      }
      catch (error) {
        console.error('Error fetching gallery images:', error)
      }
    }

    fetchData()
  }, [])

  const handleOpenImage = (src: string, index: number) => {
    autoplay.stop()
    setSelectedImage({ src, alt: `Gallery image ${index + 1}` })
  }

  const handleCloseImage = () => {
    setSelectedImage(null)
    autoplay.play()
  }

  if (images.length === 0) {
    return null
  }

  return (
    <>
      <Paper w="100%" bg="var(--bg-color)" bdrs="md" shadow="sm" style={{ overflow: 'hidden' }}>
        <Carousel
          id="gallery"
          slideSize={{ base: '100%', sm: '50%', md: '33.3333%' }}
          slideGap="var(--hgap)"
          withIndicators={false}
          plugins={[autoplay]}
          emblaOptions={{
            loop: true,
            dragFree: true,
            align: 'start',
          }}
          onMouseEnter={() => autoplay.stop()}
          onMouseLeave={() => {
            if (!selectedImage) {
              autoplay.play()
            }
          }}
        >
          {images.map((src, index) => (
            <Carousel.Slide key={src}>
              <UnstyledButton
                w="100%"
                display="block"
                onClick={() => handleOpenImage(src, index)}
                aria-label={`Open gallery image ${index + 1}`}
                style={{ cursor: 'pointer' }}
              >
                <AspectRatio
                  ratio={16 / 9}
                  maw={{ base: '100%', sm: 400 }}
                  mx="auto"
                  style={{ borderRadius: 'var(--mantine-radius-md)', overflow: 'hidden' }}
                >
                  <Image src={src} alt={`Gallery image ${index + 1}`} fit="cover" />
                </AspectRatio>
              </UnstyledButton>
            </Carousel.Slide>
          ))}
        </Carousel>
      </Paper>

      <ImagePreviewModal
        src={selectedImage?.src ?? null}
        alt={selectedImage?.alt}
        onClose={handleCloseImage}
      />
    </>
  )
}

export default ImageCarousel
