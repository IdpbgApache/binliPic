#!/usr/bin/env python3
"""
生成缩略图脚本
用法: python generate_thumbnails.py
"""

import os
from PIL import Image
import glob
import subprocess

# 配置
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIR = os.path.join(BASE_DIR, 'public')
CATEGORIES = ['family', 'classmate', 'marry']
THUMB_SIZE = (400, 400)  # 缩略图最大尺寸
THUMB_QUALITY = 85  # 压缩质量

def create_video_thumbnail(video_path, dst_path):
    """从视频中提取第一帧作为封面"""
    try:
        # 使用 ffmpeg 提取第一帧
        cmd = [
            'ffmpeg',
            '-i', video_path,
            '-ss', '00:00:01',  # 从第1秒开始
            '-vframes', '1',     # 只提取1帧
            '-q:v', '2',         # 高质量
            '-y',                # 覆盖已存在文件
            dst_path
        ]
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0 and os.path.exists(dst_path):
            # 调整尺寸
            with Image.open(dst_path) as img:
                img.thumbnail(THUMB_SIZE, Image.Resampling.LANCZOS)
                img.save(dst_path, 'JPEG', quality=THUMB_QUALITY, optimize=True)
            print(f'✓ {os.path.basename(dst_path)} (视频封面)')
            return True
        else:
            print(f'✗ {os.path.basename(video_path)}: ffmpeg 失败')
            return False
    except Exception as e:
        print(f'✗ {os.path.basename(video_path)}: {e}')
        return False

def create_thumbnail(src_path, dst_path):
    """创建单个缩略图"""
    try:
        with Image.open(src_path) as img:
            # 转换为 RGB（处理 PNG 等格式）
            if img.mode in ('RGBA', 'P'):
                img = img.convert('RGB')
            
            # 等比例缩放
            img.thumbnail(THUMB_SIZE, Image.Resampling.LANCZOS)
            
            # 保存
            img.save(dst_path, 'JPEG', quality=THUMB_QUALITY, optimize=True)
            print(f'✓ {os.path.basename(dst_path)}')
            return True
    except Exception as e:
        print(f'✗ {os.path.basename(src_path)}: {e}')
        return False

def process_category(category):
    """处理一个分类目录"""
    src_dir = os.path.join(PUBLIC_DIR, category)
    thumb_dir = os.path.join(src_dir, 'thumb')
    
    # 创建缩略图目录
    os.makedirs(thumb_dir, exist_ok=True)
    
    # 支持的图片格式
    extensions = ['*.jpg', '*.jpeg', '*.png', '*.gif', '*.webp', '*.JPG', '*.JPEG', '*.PNG', '*.GIF', '*.WEBP']
    
    total = 0
    success = 0
    
    for ext in extensions:
        for src_path in glob.glob(os.path.join(src_dir, ext)):
            filename = os.path.basename(src_path)
            name, _ = os.path.splitext(filename)
            dst_path = os.path.join(thumb_dir, f'{name}.jpg')
            
            total += 1
            if create_thumbnail(src_path, dst_path):
                success += 1
    
    return total, success

def process_videos():
    """处理视频文件，生成封面"""
    video_dir = os.path.join(PUBLIC_DIR, 'video')
    thumb_dir = os.path.join(video_dir, 'thumb')
    
    if not os.path.exists(video_dir):
        return 0, 0
    
    # 创建缩略图目录
    os.makedirs(thumb_dir, exist_ok=True)
    
    # 查找视频文件
    video_extensions = ['*.mp4', '*.mov', '*.avi', '*.MP4', '*.MOV', '*.AVI']
    video_files = []
    for ext in video_extensions:
        video_files.extend(glob.glob(os.path.join(video_dir, ext)))
    
    total = 0
    success = 0
    
    for video_path in video_files:
        filename = os.path.basename(video_path)
        name = os.path.splitext(filename)[0]
        dst_path = os.path.join(thumb_dir, f'{name}.jpg')
        
        total += 1
        if create_video_thumbnail(video_path, dst_path):
            success += 1
    
    return total, success

def main():
    print('开始生成缩略图...')
    print(f'缩略图尺寸: {THUMB_SIZE}')
    print(f'压缩质量: {THUMB_QUALITY}')
    print()
    
    total_all = 0
    success_all = 0
    
    # 处理图片分类
    for category in CATEGORIES:
        print(f'处理 {category} 目录...')
        total, success = process_category(category)
        print(f'  完成: {success}/{total}')
        print()
        total_all += total
        success_all += success
    
    # 处理视频封面
    print('处理 video 目录（视频封面）...')
    total, success = process_videos()
    print(f'  完成: {success}/{total}')
    print()
    total_all += total
    success_all += success
    
    print(f'总计: {success_all}/{total_all} 张缩略图生成成功')

if __name__ == '__main__':
    main()
