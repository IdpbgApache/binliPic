#!/usr/bin/env python3
"""
视频压缩脚本
用法: python compress_videos.py
"""

import os
import subprocess
import glob

# 配置
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIDEO_DIR = os.path.join(BASE_DIR, 'public', 'video')
COMPRESSED_DIR = os.path.join(VIDEO_DIR, 'compressed')

# 压缩参数
VIDEO_CODEC = 'libx264'  # H.264 编码
AUDIO_CODEC = 'aac'      # AAC 音频编码
CRF = 28                 # 质量参数 (0-51, 越小质量越好, 23是默认, 28是较好的平衡)
PRESET = 'medium'        # 压缩速度 (ultrafast, superfast, veryfast, faster, fast, medium, slow, slower, veryslow)
SCALE = '1280:720'       # 分辨率 (720p)

def compress_video(input_path, output_path):
    """压缩单个视频"""
    try:
        cmd = [
            'ffmpeg',
            '-i', input_path,
            '-c:v', VIDEO_CODEC,
            '-crf', str(CRF),
            '-preset', PRESET,
            '-vf', f'scale={SCALE}',
            '-c:a', AUDIO_CODEC,
            '-b:a', '128k',  # 音频比特率
            '-movflags', '+faststart',  # 优化网络播放
            '-y',  # 覆盖已存在文件
            output_path
        ]
        
        print(f'正在压缩: {os.path.basename(input_path)}')
        print(f'命令: {" ".join(cmd)}')
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            input_size = os.path.getsize(input_path) / (1024 * 1024)
            output_size = os.path.getsize(output_path) / (1024 * 1024)
            ratio = (1 - output_size / input_size) * 100
            print(f'✓ 压缩成功: {input_size:.1f}MB -> {output_size:.1f}MB (减少 {ratio:.1f}%)')
            return True
        else:
            print(f'✗ 压缩失败: {result.stderr}')
            return False
    except Exception as e:
        print(f'✗ 错误: {e}')
        return False

def main():
    print('开始视频压缩...')
    print(f'视频目录: {VIDEO_DIR}')
    print(f'质量参数 CRF: {CRF}')
    print(f'分辨率: {SCALE}')
    print()
    
    # 创建压缩目录
    os.makedirs(COMPRESSED_DIR, exist_ok=True)
    
    # 查找视频文件
    video_extensions = ['*.mp4', '*.mov', '*.avi', '*.MP4', '*.MOV', '*.AVI']
    video_files = []
    for ext in video_extensions:
        video_files.extend(glob.glob(os.path.join(VIDEO_DIR, ext)))
    
    if not video_files:
        print('未找到视频文件')
        return
    
    total = 0
    success = 0
    
    for video_path in video_files:
        filename = os.path.basename(video_path)
        name, ext = os.path.splitext(filename)
        output_path = os.path.join(VIDEO_DIR, f'{name}_compressed{ext}')
        
        total += 1
        if compress_video(video_path, output_path):
            success += 1
    
    print()
    print(f'总计: {success}/{total} 个视频压缩成功')
    print(f'压缩后的视频在: {VIDEO_DIR}')
    print('文件名带有 _compressed 后缀')

if __name__ == '__main__':
    main()
