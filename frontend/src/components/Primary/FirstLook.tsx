import { BackgroundImage, Box, Center } from '@mantine/core'

import Background from '../../assets/hero.png'

function FirstLook() {
  return (
    <Box w="100%" h="600px">
      <BackgroundImage
        src={Background}
        w="100%"
        h="100%"
        style={{
          backgroundSize: 'auto 100%',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <Center h="100%" w="100%">
          <h1>Welcome to Our Website</h1>
        </Center>
      </BackgroundImage>
    </Box>
  )
}

export default FirstLook
