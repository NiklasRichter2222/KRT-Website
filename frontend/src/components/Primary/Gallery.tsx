import { Carousel } from '@mantine/carousel'
import { AspectRatio, Image, Paper } from '@mantine/core'
import Autoplay from 'embla-carousel-autoplay'
import { useState } from 'react'

const imageModules = import.meta.glob('../../assets/gallery/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>

const images = Object.values(imageModules)

function Gallery() {
  const [autoplay] = useState(() => Autoplay({ delay: 2000 }))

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
