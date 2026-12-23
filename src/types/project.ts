export interface Project {
  id: number
  slug: string
  title: string
  category: string
  tags: string[]
  year: string
  description: string
  image: string
  featured?: boolean

  client?: string
  role?: string
  services?: string[]
  challenge?: string
  solution?: string
  outcome?: string
}
