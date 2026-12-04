import {
  BackgroundImage,
  type BackgroundImageProps,
  Box,
  Overlay,
  type OverlayProps,
} from '@mantine/core'
import type { ComponentPropsWithoutRef } from 'react'

export interface DimmingBackgroundProps
  extends BackgroundImageProps,
  Omit<ComponentPropsWithoutRef<'div'>, keyof BackgroundImageProps> {
  /** Opacity of the dimming overlay (0 to 1) @default 0.5 */
  dimOpacity?: number
  /** Color of the dimming overlay @default '#000' */
  dimColor?: OverlayProps['color']
  /** Additional props passed to the underlying Mantine Overlay */
  overlayProps?: OverlayProps
}

function DimmingBackground({
  children,
  dimOpacity = 0.5,
  dimColor = '#000',
  overlayProps,
  style,
  radius,
  ...others
}: DimmingBackgroundProps) {
  return (
    <BackgroundImage
      radius={radius}
      {...others}
      style={[{ position: 'relative', overflow: 'hidden' }, style]}
    >
      <Overlay
        color={dimColor}
        backgroundOpacity={dimOpacity}
        zIndex={0}
        radius={radius}
        {...overlayProps}
      />
      <Box pos="relative" w="100%" h="100%" style={{ zIndex: 1 }}>
        {children}
      </Box>
    </BackgroundImage>
  )
}

export default DimmingBackground
