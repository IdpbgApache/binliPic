<template>
  <Teleport to="body">
    <Transition name="viewer-fade">
      <div
        v-if="isOpen"
        class="image-viewer"
        @click="handleBackdropClick"
        @touchstart="handleTouchStart"
        @touchmove="handleTouchMove"
        @touchend="handleTouchEnd"
      >
        <!-- 关闭按钮 -->
        <button class="close-btn" @click="handleClose">
          <el-icon><Close /></el-icon>
        </button>

        <!-- 顶部信息栏 -->
        <div class="viewer-header">
          <span class="image-counter">{{ currentIndex + 1 }} / {{ totalImages }}</span>
        </div>

        <!-- 左右切换按钮 -->
        <button
          v-if="hasPrev"
          class="nav-btn prev-btn"
          @click.stop="handlePrev"
        >
          <el-icon><ArrowLeft /></el-icon>
        </button>
        <button
          v-if="hasNext"
          class="nav-btn next-btn"
          @click.stop="handleNext"
        >
          <el-icon><ArrowRight /></el-icon>
        </button>

        <!-- 主内容区：图片 + 右侧缩略图 -->
        <div class="viewer-main" @click.stop>
          <!-- 图片容器 -->
          <div 
            class="viewer-content" 
            @dblclick="handleDoubleClick"
          >
            <div
              v-if="currentImage"
              :key="currentImage.id + '-' + showOriginal"
              class="image-wrapper"
              :class="{ 'is-zoomed': isZoomed }"
              :style="imageTransformStyle"
            >
              <!-- 缩略图 -->
              <img
                v-if="!showOriginal"
                :src="currentImage.thumbnail"
                :alt="currentImage.name"
                class="viewer-image thumbnail-view"
                draggable="false"
              />
              <!-- 原图 -->
              <img
                v-else
                :src="currentImage.src"
                :alt="currentImage.name"
                class="viewer-image original-view"
                @load="handleImageLoad"
                draggable="false"
              />
            </div>
            
            <!-- 缩放提示 -->
            <div v-if="isZoomed" class="zoom-hint" @click="resetZoom">
              <el-icon><ZoomOut /></el-icon>
              <span>点击还原</span>
            </div>
          </div>
          
          <!-- 查看原图按钮 -->
          <div 
            v-if="!showOriginal && currentImage" 
            class="view-original-hint" 
            @click.stop="showOriginalImage"
            @touchstart.stop
            @touchend.stop
            @touchmove.stop
          >
            <el-icon><ZoomIn /></el-icon>
            <span>查看原图</span>
          </div>

          <!-- 右侧缩略图导航 -->
          <div class="viewer-sidebar" :class="{ 'is-hidden': isZoomed }">
            <div class="thumbnail-list" ref="thumbnailListRef">
              <div
                v-for="(image, index) in images"
                :key="image.id"
                class="thumbnail-item"
                :class="{ active: index === currentIndex }"
                @click.stop="handleThumbnailClick(index)"
              >
                <img :src="image.thumbnail" :alt="image.name" />
              </div>
            </div>
          </div>
        </div>
        
        <!-- 移动端滑动提示 -->
        <div v-if="showSwipeHint" class="swipe-hint">
          <el-icon><ArrowLeft /></el-icon>
          <span>左右滑动切换</span>
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted, computed } from 'vue'
import { Close, ArrowLeft, ArrowRight, ZoomOut, ZoomIn } from '@element-plus/icons-vue'
import type { ImageItem } from '@/types/image'

interface Props {
  isOpen: boolean
  images: ImageItem[]
  currentIndex: number
  totalImages: number
  hasPrev: boolean
  hasNext: boolean
  currentImage: ImageItem | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'prev'): void
  (e: 'next'): void
  (e: 'goToIndex', index: number): void
}>()

const thumbnailListRef = ref<HTMLElement | null>(null)
const isImageLoading = ref(false)

// 是否显示原图
const showOriginal = ref(false)

// 触摸滑动相关
const touchStartX = ref(0)
const touchStartY = ref(0)
const touchEndX = ref(0)
const minSwipeDistance = 50
const showSwipeHint = ref(false)

// 缩放相关
const isZoomed = ref(false)
const zoomScale = ref(1)
const lastTouchDistance = ref(0)
const isPinching = ref(false)

// 键盘事件处理
function handleKeydown(event: KeyboardEvent) {
  if (!props.isOpen) return
  
  switch (event.key) {
    case 'Escape':
      handleClose()
      break
    case 'ArrowLeft':
      if (props.hasPrev) handlePrev()
      break
    case 'ArrowRight':
      if (props.hasNext) handleNext()
      break
  }
}

// 监听打开状态，添加/移除键盘事件
watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeydown)
    scrollToActiveThumbnail()
    // 重置为缩略图模式
    showOriginal.value = false
    // 显示滑动提示（仅移动端）
    if (window.innerWidth <= 768) {
      showSwipeHint.value = true
      setTimeout(() => {
        showSwipeHint.value = false
      }, 2000)
    }
  } else {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', handleKeydown)
    resetZoom()
  }
})

// 监听当前索引变化，滚动缩略图并重置原图显示状态
watch(() => props.currentIndex, () => {
  // 切换图片时重置为缩略图模式
  showOriginal.value = false
  isImageLoading.value = false
  nextTick(() => {
    scrollToActiveThumbnail()
  })
})

function scrollToActiveThumbnail() {
  if (!thumbnailListRef.value) return
  
  const activeThumbnail = thumbnailListRef.value.querySelector('.thumbnail-item.active') as HTMLElement
  if (activeThumbnail) {
    activeThumbnail.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }
}

function handleClose() {
  emit('close')
}

function handlePrev() {
  isImageLoading.value = true
  showOriginal.value = false
  emit('prev')
}

function handleNext() {
  isImageLoading.value = true
  showOriginal.value = false
  emit('next')
}

function handleThumbnailClick(index: number) {
  isImageLoading.value = true
  showOriginal.value = false
  emit('goToIndex', index)
}

// 显示原图
function showOriginalImage() {
  showOriginal.value = true
}

function handleBackdropClick() {
  handleClose()
}

function handleImageLoad() {
  isImageLoading.value = false
}

// 触摸事件处理 - 滑动切换
function handleTouchStart(event: TouchEvent) {
  if (isZoomed.value) return
  
  const touch = event.touches[0]
  if (!touch) return
  
  touchStartX.value = touch.clientX
  touchStartY.value = touch.clientY
  
  // 检测双指缩放
  if (event.touches.length === 2) {
    isPinching.value = true
    const distance = getTouchDistance(event.touches)
    lastTouchDistance.value = distance
  }
}

function handleTouchMove(event: TouchEvent) {
  if (isZoomed.value) return
  
  // 处理双指缩放
  if (event.touches.length === 2 && isPinching.value) {
    event.preventDefault()
    const distance = getTouchDistance(event.touches)
    const scale = distance / lastTouchDistance.value
    
    zoomScale.value = Math.min(Math.max(zoomScale.value * scale, 1), 3)
    isZoomed.value = zoomScale.value > 1.1
    
    lastTouchDistance.value = distance
    return
  }
  
  const touch = event.touches[0]
  if (touch) {
    touchEndX.value = touch.clientX
  }
}

function handleTouchEnd(event: TouchEvent) {
  if (isZoomed.value || isPinching.value) {
    isPinching.value = false
    return
  }
  
  const changedTouch = event.changedTouches[0]
  if (!changedTouch) return
  
  const swipeDistance = touchEndX.value - touchStartX.value
  const verticalDistance = Math.abs(changedTouch.clientY - touchStartY.value)
  
  // 防止垂直滑动误触发
  if (verticalDistance > Math.abs(swipeDistance) * 1.5) return
  
  if (Math.abs(swipeDistance) > minSwipeDistance) {
    if (swipeDistance > 0 && props.hasPrev) {
      handlePrev()
    } else if (swipeDistance < 0 && props.hasNext) {
      handleNext()
    }
  }
  
  // 重置
  touchStartX.value = 0
  touchEndX.value = 0
}

function getTouchDistance(touches: TouchList): number {
  const touch0 = touches[0]
  const touch1 = touches[1]
  if (!touch0 || !touch1) return 0
  
  const dx = touch0.clientX - touch1.clientX
  const dy = touch0.clientY - touch1.clientY
  return Math.sqrt(dx * dx + dy * dy)
}

// 双击放大
function handleDoubleClick() {
  if (window.innerWidth > 768) return // 仅移动端
  
  if (isZoomed.value) {
    resetZoom()
  } else {
    zoomScale.value = 2
    isZoomed.value = true
  }
}

function resetZoom() {
  zoomScale.value = 1
  isZoomed.value = false
}

// 计算图片变换样式
const imageTransformStyle = computed(() => {
  return {
    transform: `scale(${zoomScale.value})`,
    transition: isPinching.value ? 'none' : 'transform 0.3s ease'
  }
})

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.image-viewer {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  z-index: 9999;
  display: flex;
  flex-direction: column;
}

/* 关闭按钮 */
.close-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 44px;
  height: 44px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
  z-index: 10;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: scale(1.1);
}

/* 顶部信息栏 */
.viewer-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 80px;
  z-index: 5;
}

.image-counter {
  color: white;
  font-size: 16px;
  font-weight: 500;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

/* 导航按钮 */
.nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 80px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  z-index: 10;
  transition: all 0.3s ease;
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 0.25);
}

.prev-btn {
  left: 0;
  border-radius: 0 8px 8px 0;
}

.next-btn {
  right: 0;
  border-radius: 8px 0 0 8px;
}

/* 查看原图提示 */
.view-original-hint {
  position: absolute;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 107, 107, 0.9);
  color: white;
  padding: 12px 24px;
  border-radius: 25px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  z-index: 10;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.view-original-hint:hover {
  background: rgba(255, 107, 107, 1);
  transform: translateX(-50%) translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.view-original-hint .el-icon {
  font-size: 18px;
}

/* 主内容区布局 */
.viewer-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 图片内容区 */
.viewer-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  overflow: hidden;
  position: relative;
}

.image-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  max-height: 100%;
  transition: transform 0.3s ease;
}

.image-wrapper.is-zoomed {
  cursor: grab;
}

.viewer-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 4px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  user-select: none;
  -webkit-user-drag: none;
}

/* 缩放提示 */
.zoom-hint {
  position: absolute;
  bottom: 120px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  cursor: pointer;
  backdrop-filter: blur(10px);
  z-index: 100;
}

/* 滑动提示 */
.swipe-hint {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  pointer-events: none;
  animation: fadeInOut 2s ease forwards;
  z-index: 100;
}

@keyframes fadeInOut {
  0% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
  20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
}

/* 右侧缩略图栏 */
.viewer-sidebar {
  width: 140px;
  padding: 80px 10px 20px 10px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  transition: opacity 0.3s ease;
}

.viewer-sidebar.is-hidden {
  opacity: 0;
  pointer-events: none;
}

.thumbnail-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.3) transparent;
}

.thumbnail-list::-webkit-scrollbar {
  width: 6px;
}

.thumbnail-list::-webkit-scrollbar-track {
  background: transparent;
}

.thumbnail-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.thumbnail-item {
  flex-shrink: 0;
  width: 100%;
  height: 80px;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  opacity: 0.6;
}

.thumbnail-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-item:hover {
  opacity: 0.9;
  border-color: rgba(255, 255, 255, 0.5);
}

.thumbnail-item.active {
  opacity: 1;
  border-color: #409eff;
}

/* 过渡动画 */
.viewer-fade-enter-active,
.viewer-fade-leave-active {
  transition: opacity 0.3s ease;
}

.viewer-fade-enter-from,
.viewer-fade-leave-to {
  opacity: 0;
}

.image-switch-enter-active,
.image-switch-leave-active {
  transition: all 0.3s ease;
}

.image-switch-enter-from {
  opacity: 0;
  transform: scale(0.95);
}

.image-switch-leave-to {
  opacity: 0;
  transform: scale(1.05);
}

/* 响应式 */
@media (max-width: 768px) {
  .viewer-main {
    flex-direction: column;
  }
  
  .viewer-content {
    padding: 60px 0;
    touch-action: pan-y pinch-zoom;
  }
  
  .nav-btn {
    display: none; /* 移动端隐藏导航按钮，使用滑动 */
  }
  
  .close-btn {
    top: 10px;
    right: 10px;
    width: 40px;
    height: 40px;
    font-size: 18px;
    background: rgba(0, 0, 0, 0.5);
  }
  
  .viewer-header {
    height: 50px;
    padding: 0 60px;
  }
  
  .image-counter {
    font-size: 14px;
  }
  
  .viewer-sidebar {
    width: 100%;
    height: 80px;
    padding: 8px 12px;
    order: 2;
  }
  
  .viewer-sidebar.is-hidden {
    opacity: 0;
    pointer-events: none;
  }
  
  .thumbnail-list {
    flex-direction: row;
    gap: 6px;
    overflow-x: auto;
    overflow-y: hidden;
  }
  
  .thumbnail-list::-webkit-scrollbar {
    height: 4px;
    width: auto;
  }
  
  .thumbnail-item {
    width: 70px;
    height: 60px;
    flex-shrink: 0;
  }
  
  .zoom-hint {
    bottom: 100px;
    padding: 6px 12px;
    font-size: 12px;
  }
}
</style>
