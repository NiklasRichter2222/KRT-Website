import { parse } from 'yaml'

import rawConfig from '../config.yaml?raw'

export interface AppConfig {
  dclink: string
  ytembedd1: string
  ytembedd2: string
  ytembedd3: string
  ytembedd4: string
}

export const config = parse(rawConfig) as AppConfig
