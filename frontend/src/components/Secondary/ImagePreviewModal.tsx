import { Image, Modal } from '@mantine/core'

export interface ImagePreviewModalProps {
  src: string | null
  alt?: string
  onClose: () => void
}

function ImagePreviewModal({ src, alt = 'Image preview', onClose }: ImagePreviewModalProps) {
  return (
    <Modal
      opened={src !== null}
      onClose={onClose}
      centered
      size="auto"
      radius="md"
      padding="sm"
      overlayProps={{ backgroundOpacity: 0.65, blur: 3 }}
      styles={{
        content: { backgroundColor: 'var(--element-bg-color)' },
        header: { backgroundColor: 'var(--element-bg-color)' },
      }}
    >
      {src && (
        <Image
          src={src}
          alt={alt}
          fit="contain"
          radius="sm"
          mah="80vh"
          maw="85vw"
        />
      )}
    </Modal>
  )
}

export default ImagePreviewModal
