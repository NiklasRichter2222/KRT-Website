import { AspectRatio } from '@mantine/core'

interface YtEmbeddProps {
  link: string
}

function YtEmbedd({ link }: YtEmbeddProps) {
  return (
    <AspectRatio
      ratio={16 / 9}
      w="100%"
      maw={800}
      mx="auto"
      style={{ borderRadius: 'var(--mantine-radius-md)', overflow: 'hidden' }}
    >
      <iframe
        src={link}
        title="YouTube video player"
        style={{ border: 0, borderRadius: 'var(--mantine-radius-md)' }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </AspectRatio>
  )
}

export default YtEmbedd
