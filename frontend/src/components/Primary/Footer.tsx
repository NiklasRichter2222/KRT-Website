import { Center, Text } from '@mantine/core'

function Footer() {
  const year = new Date().getFullYear()

  return (
    <Center component="footer" mih={50} py="sm" w="100%">
      <Text size="sm" c="dimmed" ta="center">
        {`© ${year} Knights of the Round Table`}
      </Text>
    </Center>
  )
}

export default Footer
