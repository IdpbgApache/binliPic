export type MediaType = 'image' | 'video'

export interface ImageItem {
  id: string
  src: string
  thumbnail: string
  name: string
  width: number
  height: number
  type: MediaType
  size?: number
  createdAt?: string
}

export interface GalleryState {
  images: ImageItem[]
  currentIndex: number
  isViewerOpen: boolean
  loading: boolean
}
