import { Carousel } from '@mantine/carousel'
import { Image } from '@mantine/core'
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
    <Carousel
      slideSize="33.333%"
      slideGap="md"
      withIndicators
      height={200}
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
          <Image src={src} alt={`Gallery image ${index + 1}`} h={200} fit="cover" />
        </Carousel.Slide>
      ))}
    </Carousel>
  )
}

export default Gallery
