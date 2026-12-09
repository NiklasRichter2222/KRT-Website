import { Carousel } from '@mantine/carousel'
import { AspectRatio, Image, Paper } from '@mantine/core'
import Autoplay from 'embla-carousel-autoplay'
import { useEffect, useState } from 'react'

function Gallery() {
  const [autoplay] = useState(() => Autoplay({ delay: 2000 }))
  const [images, setImages] = useState<string[]>([])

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

  if (images.length === 0) {
    return null
  }

  return (
    <Paper w="100%" bg="var(--bg-color)" bdrs="md" shadow="sm" style={{ overflow: 'hidden' }}>

      <Carousel
        id="gallery"
        slideSize="clamp(100px, 33.3333%, 400px)"
        slideGap="var(--hgap)"
        withIndicators={false}
        plugins={[autoplay]}
        emblaOptions={{
          loop: true,
          dragFree: true,
          align: 'start',
        }}
        onMouseEnter={() => autoplay.stop()}
        onMouseLeave={() => autoplay.play()}
      >
        {images.map((src, index) => (
          <Carousel.Slide key={src}>
            <AspectRatio
              ratio={16 / 9}
              maw={400}
              mx="auto"
              style={{ borderRadius: 'var(--mantine-radius-md)', overflow: 'hidden' }}
            >
              <Image src={src} alt={`Gallery image ${index + 1}`} fit="cover" />
            </AspectRatio>
          </Carousel.Slide>
        ))}
      </Carousel>
    </Paper>
  )
}

export default Gallery
