import { Box, SimpleGrid } from '@mantine/core'
import { useEffect, useState } from 'react'

import YtEmbedd from '../Secondary/YtEmbedd'

function Videos() {
  const [ytlinks, setYtlinks] = useState<string[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/config/ytlinks')
        const result = await response.json()
        setYtlinks(result)
      }
      catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [])

  if (ytlinks.length === 0) {
    return null
  }

  return (
    <Box w="100%">
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="var(--hgap)" verticalSpacing="calc(var(--vgap) / 2)">
        {ytlinks.map((link, index) => (
          <YtEmbedd key={`${link}-${index}`} link={link} />
        ))}
      </SimpleGrid>
    </Box>
  )
}

export default Videos
