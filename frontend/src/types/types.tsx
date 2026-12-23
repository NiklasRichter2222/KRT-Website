export interface UpcomingEvent {
  id: string
  title: string
  description: string
  start: string // YYYY-MM-DD HH:mm:ss
  end?: string // YYYY-MM-DD HH:mm:ss
  color: string
  imageid?: string
  hideFromUpcoming?: boolean
}
