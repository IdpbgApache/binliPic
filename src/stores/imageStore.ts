import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ImageItem } from '@/types/image'

// 媒体类型
export type MediaType = 'image' | 'video'

// 分类配置
export type CategoryType = 'all' | 'family' | 'classmate' | 'marry' | 'video'

export interface CategoryConfig {
  key: CategoryType
  label: string
  path: string | string[]
  type: MediaType
}

export const categories: CategoryConfig[] = [
  { key: 'family', label: '家人', path: 'family', type: 'image' },
  { key: 'classmate', label: '同学', path: 'classmate', type: 'image' },
  { key: 'marry', label: '新人', path: 'marry', type: 'image' },
  { key: 'all', label: '全部', path: ['family', 'classmate', 'marry'], type: 'image' },
  { key: 'video', label: '视频', path: 'video', type: 'video' }
]

// 在构建时获取各目录的文件列表
const familyFiles = Object.keys(import.meta.glob('/public/family/*.{jpg,jpeg,png,gif,webp,JPG,JPEG,PNG,GIF,WEBP}')).map(path => path.split('/').pop() || '').filter(Boolean)
const classmateFiles = Object.keys(import.meta.glob('/public/classmate/*.{jpg,jpeg,png,gif,webp,JPG,JPEG,PNG,GIF,WEBP}')).map(path => path.split('/').pop() || '').filter(Boolean)
const marryFiles = Object.keys(import.meta.glob('/public/marry/*.{jpg,jpeg,png,gif,webp,JPG,JPEG,PNG,GIF,WEBP}')).map(path => path.split('/').pop() || '').filter(Boolean)
const videoFiles = Object.keys(import.meta.glob('/public/video/*.{mp4,mov,avi,MP4,MOV,AVI}')).map(path => path.split('/').pop() || '').filter(Boolean)

// 各分类的文件名列表（自动从目录读取）
const categoryFiles: Record<Exclude<CategoryType, 'all'>, string[]> = {
  family: familyFiles,
  classmate: classmateFiles,
  marry: marryFiles,
  video: videoFiles
}

export const useImageStore = defineStore('image', () => {
  // State
  const images = ref<ImageItem[]>([])
  const currentIndex = ref(0)
  const isViewerOpen = ref(false)
  const loading = ref(false)
  const currentCategory = ref<CategoryType>('all')

  // Getters
  const currentImage = computed(() => images.value[currentIndex.value] || null)
  const totalImages = computed(() => images.value.length)
  const hasPrev = computed(() => currentIndex.value > 0)
  const hasNext = computed(() => currentIndex.value < images.value.length - 1)
  const currentCategoryLabel = computed(() => {
    const cat = categories.find(c => c.key === currentCategory.value)
    return cat?.label || '全部'
  })

  // Actions
  function loadImages(category: CategoryType = 'all') {
    loading.value = true
    currentCategory.value = category
    
    // 先清空图片，显示加载状态
    images.value = []
    
    // 使用 setTimeout 让 UI 有机会显示 loading 状态
    setTimeout(() => {
      let allImages: ImageItem[] = []
      let index = 0
      
      if (category === 'all') {
        // 按指定顺序加载：family -> classmate -> marry
        const loadOrder: Array<keyof typeof categoryFiles> = ['family', 'classmate', 'marry']
        loadOrder.forEach((cat) => {
          const files = categoryFiles[cat]
          files.forEach((filename: string) => {
            allImages.push({
              id: `img-${index++}`,
              src: `/${cat}/${filename}`,
              thumbnail: `/${cat}/thumb/${filename}`,
              name: filename.replace(/\.(jpg|jpeg|png|gif|webp)$/i, ''),
              type: 'image' as const,
              width: 1920,
              height: 1280
            })
          })
        })
      } else if (category === 'video') {
        // 加载视频文件 - 封面直接使用 video 目录下的 jpg 图片
        const files = categoryFiles[category] || []
        allImages = files.map((filename: string, idx: number) => ({
          id: `video-${idx}`,
          src: `/${category}/${filename}`,
          thumbnail: `/${category}/${filename.replace(/\.(mp4|mov|avi)$/i, '.jpg')}`,
          name: filename.replace(/\.(mp4|mov|avi)$/i, ''),
          type: 'video' as const,
          width: 1920,
          height: 1080
        }))
      } else {
        // 加载指定分类的图片
        const files = categoryFiles[category] || []
        allImages = files.map((filename: string, idx: number) => ({
          id: `img-${idx}`,
          src: `/${category}/${filename}`,
          thumbnail: `/${category}/thumb/${filename}`,
          name: filename.replace(/\.(jpg|jpeg|png|gif|webp)$/i, ''),
          type: 'image' as const,
          width: 1920,
          height: 1280
        }))
      }
      
      images.value = allImages
      loading.value = false
    }, 100)
  }

  function setCategory(category: CategoryType) {
    if (currentCategory.value !== category) {
      loadImages(category)
    }
  }

  function openViewer(index: number) {
    currentIndex.value = index
    isViewerOpen.value = true
  }

  function closeViewer() {
    isViewerOpen.value = false
  }

  function goToPrev() {
    if (hasPrev.value) {
      currentIndex.value--
    }
  }

  function goToNext() {
    if (hasNext.value) {
      currentIndex.value++
    }
  }

  function goToIndex(index: number) {
    if (index >= 0 && index < images.value.length) {
      currentIndex.value = index
    }
  }

  return {
    images,
    currentIndex,
    isViewerOpen,
    loading,
    currentImage,
    totalImages,
    hasPrev,
    hasNext,
    currentCategory,
    currentCategoryLabel,
    loadImages,
    setCategory,
    openViewer,
    closeViewer,
    goToPrev,
    goToNext,
    goToIndex
  }
})
