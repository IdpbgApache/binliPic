<template>
  <div class="gallery-view">
    <!-- 页面头部 -->
    <header class="gallery-header" :style="{ backgroundImage: `url('${currentBackground}')` }">
      <div class="header-content">
        <h1 class="gallery-title">谭胜利&谢启斌婚礼照片墙</h1>
        <p class="gallery-subtitle">
          共 {{ imageStore.totalImages }} {{ imageStore.currentCategory === 'video' ? '个视频' : '张照片' }}
        </p>
        
        <!-- 分类菜单 -->
        <nav class="category-menu">
          <button
            v-for="cat in categories"
            :key="cat.key"
            class="category-btn"
            :class="{ active: imageStore.currentCategory === cat.key }"
            @click="handleCategoryChange(cat.key)"
          >
            {{ cat.label }}
          </button>
        </nav>
      </div>
    </header>

    <!-- 图片网格 -->
    <main class="gallery-main">
      <Transition name="fade" mode="out-in">
        <div v-if="imageStore.loading" class="loading-container" key="loading">
          <el-icon class="loading-icon" :size="40"><Loading /></el-icon>
          <span class="loading-text">加载中...</span>
        </div>
        <ImageGrid
          v-else
          :images="imageStore.images"
          :category="imageStore.currentCategory"
          @image-click="handleImageClick"
          key="grid"
        />
      </Transition>
    </main>

    <!-- 返回顶部按钮 - 仅图片分类显示 -->
    <Transition name="fade">
      <button
        v-if="showBackToTop && !isVideoCategory"
        class="back-to-top"
        @click="scrollToTop"
        title="返回顶部"
      >
        <el-icon><ArrowUp /></el-icon>
      </button>
    </Transition>

    <!-- 大图查看器 -->
    <ImageViewer
      :is-open="imageStore.isViewerOpen"
      :images="imageStore.images"
      :current-index="imageStore.currentIndex"
      :total-images="imageStore.totalImages"
      :has-prev="imageStore.hasPrev"
      :has-next="imageStore.hasNext"
      :current-image="imageStore.currentImage"
      @close="handleCloseViewer"
      @prev="handlePrev"
      @next="handleNext"
      @go-to-index="handleGoToIndex"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { useImageStore, categories, type CategoryType } from '@/stores/imageStore'
import ImageGrid from '@/components/ImageGrid.vue'
import ImageViewer from '@/components/ImageViewer.vue'
import { ArrowUp } from '@element-plus/icons-vue'

const imageStore = useImageStore()

// 返回顶部按钮显示状态
const showBackToTop = ref(false)

// 判断是否为视频分类
const isVideoCategory = computed(() => imageStore.currentCategory === 'video')

// 监听滚动事件
function handleScroll() {
  showBackToTop.value = window.scrollY > 300
}

// 返回顶部
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

onMounted(() => {
  imageStore.loadImages('family')
  window.addEventListener('scroll', handleScroll)
})

// 各分类对应的背景图（使用缩略图）
const categoryBackgrounds: Record<CategoryType, string> = {
  family: '/family/thumb/MEITU_20260309_224859908_1773289285543edit.jpg',
  classmate: '/classmate/thumb/MEITU_20260307_172230024_1773288745874edit.jpg',
  marry: '/marry/thumb/DSC08495.jpg',
  all: '/family/thumb/mmexport1771743923509.jpg',
  video: '/marry/thumb/CGZH9292.jpg'
}

// 当前分类的背景图
const currentBackground = computed(() => categoryBackgrounds[imageStore.currentCategory])

function handleCategoryChange(category: CategoryType) {
  imageStore.setCategory(category)
}

function handleImageClick(index: number) {
  imageStore.openViewer(index)
}

function handleCloseViewer() {
  imageStore.closeViewer()
}

function handlePrev() {
  imageStore.goToPrev()
}

function handleNext() {
  imageStore.goToNext()
}

function handleGoToIndex(index: number) {
  imageStore.goToIndex(index)
}
</script>

<style scoped>
.gallery-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%);
}

/* 头部样式 */
.gallery-header {
  position: relative;
  background-position: center center;
  background-size: cover;
  background-repeat: no-repeat;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 60px 20px;
  text-align: center;
  transition: background-image 0.5s ease;
}

.gallery-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1;
}

.header-content {
  position: relative;
  z-index: 2;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
}

.gallery-title {
  font-size: 32px;
  font-weight: 600;
  color: white;
  margin: 0 0 10px 0;
  letter-spacing: 2px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.gallery-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 20px 0;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

/* 分类菜单 */
.category-menu {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.category-btn {
  padding: 8px 24px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  color: white;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.category-btn:hover {
  border-color: white;
  background: rgba(255, 255, 255, 0.3);
}

.category-btn.active {
  background: rgba(64, 158, 255, 0.9);
  border-color: #409eff;
  color: white;
}

/* 主内容区 */
.gallery-main {
  padding: 20px 0;
}

/* Loading 样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 16px;
}

.loading-icon {
  color: #409eff;
  animation: rotate 1s linear infinite;
}

.loading-text {
  color: #909399;
  font-size: 14px;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 返回顶部按钮 */
.back-to-top {
  position: fixed;
  right: 30px;
  bottom: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(255, 107, 107, 0.9);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
  z-index: 100;
}

.back-to-top:hover {
  background: rgba(255, 107, 107, 1);
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .gallery-header {
    padding: 20px 16px;
  }
  
  .gallery-title {
    font-size: 24px;
  }
  
  .gallery-subtitle {
    font-size: 14px;
    margin-bottom: 16px;
  }
  
  .category-menu {
    gap: 8px;
  }
  
  .category-btn {
    padding: 6px 16px;
    font-size: 13px;
  }
}
</style>
