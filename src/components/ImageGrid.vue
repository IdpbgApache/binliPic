<template>
  <div class="image-grid">
    <!-- 视频分类使用单列布局 -->
    <div v-if="isVideoCategory" class="video-grid">
      <div
        v-for="item in images"
        :key="item.id"
        class="video-fullwidth-item"
        @click="handleVideoClick(item)"
      >
        <div class="video-wrapper">
          <img
            :src="videoCover"
            class="video-thumbnail-full"
            alt="视频封面"
          />
          <div class="video-overlay-full">
            <div class="play-button-large">
              <el-icon :size="48"><VideoPlay /></el-icon>
            </div>
          </div>
          <!-- 视频名称已隐藏 -->
        </div>
      </div>
    </div>
    <!-- 图片分类使用瀑布流布局 -->
    <MasonryWall
      v-else
      :items="images"
      :ssr-columns="2"
      :column-width="150"
      :gap="8"
      class="masonry-wall"
    >
      <template #default="{ item, index }">
        <!-- 图片项 -->
        <div
          class="image-item"
          :class="{ 'is-loading': !loadedImages.has(item.id) }"
          @click="handleImageClick(index)"
        >
          <div class="image-wrapper">
            <!-- 骨架屏 -->
            <div v-if="!loadedImages.has(item.id)" class="skeleton-loader"></div>
            <img
              :src="item.thumbnail"
              :alt="item.name"
              loading="lazy"
              @load="handleImageLoad($event, item.id)"
            />
            <div class="image-overlay">
              <el-icon class="zoom-icon"><ZoomIn /></el-icon>
            </div>
          </div>
        </div>
      </template>
    </MasonryWall>

    <!-- 视频播放器弹窗 -->
    <Teleport to="body">
      <div v-if="playingVideo" class="video-player-modal" @click="closeVideo">
        <div class="video-player-container" @click.stop>
          <video
            :src="playingVideo.src"
            controls
            autoplay
            class="video-player"
          />
          <button class="close-video-btn" @click="closeVideo">
            <el-icon :size="24"><Close /></el-icon>
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ZoomIn, VideoPlay, Close } from '@element-plus/icons-vue'
import { MasonryWall } from '@yeger/vue-masonry-wall'
import type { ImageItem } from '@/types/image'

interface Props {
  images: ImageItem[]
  category?: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'imageClick', index: number): void
}>()

const loadedImages = ref<Set<string>>(new Set())
const playingVideo = ref<ImageItem | null>(null)

// 是否为视频分类
const isVideoCategory = computed(() => props.category === 'video')

// 视频封面图
const videoCover = '/marry/CGZH9292.jpg'

function handleImageClick(index: number) {
  emit('imageClick', index)
}

function handleVideoClick(video: ImageItem) {
  playingVideo.value = video
}

function closeVideo() {
  playingVideo.value = null
}

function handleImageLoad(event: Event, imageId: string) {
  loadedImages.value.add(imageId)
  const img = event.target as HTMLImageElement
  img.classList.add('loaded')
}
</script>

<style scoped>
.image-grid {
  width: 100%;
  padding: 20px;
}

.masonry-wall {
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
}

/* MasonryWall 内部列样式 */
.masonry-wall :deep(.masonry-column) {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.masonry-wall :deep(.masonry-item) {
  break-inside: avoid;
}

.image-item {
  position: relative;
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  background-color: #f5f5f5;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.image-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.image-wrapper {
  position: relative;
  width: 100%;
  display: block;
  min-height: 150px;
}

/* 骨架屏样式 */
.skeleton-loader {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    90deg,
    #f0f0f0 25%,
    #e0e0e0 50%,
    #f0f0f0 75%
  );
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s ease-in-out infinite;
  z-index: 1;
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.image-wrapper img {
  width: 100%;
  height: auto;
  display: block;
  opacity: 0;
  transition: opacity 0.3s ease, transform 0.5s ease;
  vertical-align: top;
  position: relative;
  z-index: 2;
}

.image-wrapper img.loaded {
  opacity: 1;
}

.image-item:hover .image-wrapper img {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;
  pointer-events: none;
}

.image-item:hover .image-overlay {
  background: rgba(0, 0, 0, 0.3);
}

.zoom-icon {
  font-size: 32px;
  color: white;
  opacity: 0;
  transform: scale(0.8);
  transition: all 0.3s ease;
}

.image-item:hover .zoom-icon {
  opacity: 1;
  transform: scale(1);
}

/* 视频单列布局 */
.video-grid {
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 16px;
}

.video-fullwidth-item {
  width: 100%;
  cursor: pointer;
  border-radius: 12px;
  overflow: hidden;
  background: #000;
}

.video-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
}

.video-thumbnail-full {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.video-overlay-full {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;
}

.video-fullwidth-item:hover .video-overlay-full {
  background: rgba(0, 0, 0, 0.5);
}

.play-button-large {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease, background 0.3s ease;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.play-button-large .el-icon {
  color: #333;
  margin-left: 6px;
}

.video-fullwidth-item:hover .play-button-large {
  transform: scale(1.1);
  background: rgba(255, 255, 255, 1);
}

.video-label-full {
  position: absolute;
  bottom: 16px;
  left: 16px;
  right: 16px;
  color: white;
  font-size: 16px;
  font-weight: 500;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
}

/* 旧的视频项样式（保留兼容） */
.video-item {
  cursor: pointer;
}

.video-thumbnail {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 8px;
  background-color: #000;
}

.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s ease;
  border-radius: 8px;
}

.video-item:hover .video-overlay {
  background: rgba(0, 0, 0, 0.6);
}

.play-button {
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease, background 0.3s ease;
}

.play-button .el-icon {
  color: #333;
  margin-left: 4px;
}

.video-item:hover .play-button {
  transform: scale(1.1);
  background: rgba(255, 255, 255, 1);
}

.video-label {
  position: absolute;
  bottom: 8px;
  left: 8px;
  right: 8px;
  color: white;
  font-size: 12px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
}

/* 视频播放器弹窗 */
.video-player-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
}

.video-player-container {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
  width: 100%;
}

.video-player {
  width: 100%;
  height: auto;
  max-height: 90vh;
  border-radius: 8px;
}

.close-video-btn {
  position: absolute;
  top: -40px;
  right: 0;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.3s ease;
}

.close-video-btn:hover {
  background: rgba(255, 255, 255, 0.4);
}

/* 响应式布局 */
@media (max-width: 768px) {
  .image-grid {
    padding: 8px;
  }
  
  .image-item {
    border-radius: 6px;
  }
  
  .zoom-icon {
    display: none; /* 移动端隐藏放大镜图标 */
  }
}

@media (max-width: 480px) {
  .image-grid {
    padding: 6px;
  }
}
</style>
