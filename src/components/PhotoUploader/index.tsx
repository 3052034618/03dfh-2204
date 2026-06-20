import React, { useState } from 'react';
import { View, Text, Image, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import { LayoutPoint } from '@/types';

interface PhotoUploaderProps {
  point: LayoutPoint;
  onPhotoUpload: (pointId: string, photoUrl: string) => void;
}

const PhotoUploader: React.FC<PhotoUploaderProps> = ({ point, onPhotoUpload }) => {
  const [photos, setPhotos] = useState<string[]>(point.photoUrl ? [point.photoUrl] : []);

  const handleChooseImage = async () => {
    try {
      const res = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['camera', 'album']
      });

      const tempFilePath = res.tempFilePaths[0];
      if (tempFilePath) {
        setPhotos([tempFilePath]);
        onPhotoUpload(point.id, tempFilePath);
        console.log('[PhotoUploader] Photo uploaded for point:', point.id, tempFilePath);
      }
    } catch (error) {
      console.error('[PhotoUploader] Failed to choose image:', error);
      Taro.showToast({
        title: '拍照失败',
        icon: 'error'
      });
    }
  };

  const handleRemovePhoto = () => {
    setPhotos([]);
    onPhotoUpload(point.id, '');
  };

  const handlePreview = () => {
    if (photos.length > 0) {
      Taro.previewImage({
        urls: photos,
        current: photos[0]
      });
    }
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <Text className={styles.pointName}>{point.name}</Text>
        {point.photoUrl ? (
          <View className={classnames(styles.statusBadge, styles.verified)}>
            <Text className={styles.statusText}>已拍照</Text>
          </View>
        ) : (
          <View className={classnames(styles.statusBadge, styles.pending)}>
            <Text className={styles.statusText}>待拍照</Text>
          </View>
        )}
      </View>

      <View className={styles.description}>
        <Text className={styles.descText}>{point.description}</Text>
      </View>

      <View className={styles.photoArea}>
        {photos.length > 0 ? (
          <View className={styles.photoWrapper}>
            <Image
              className={styles.photo}
              src={photos[0]}
              mode="aspectFill"
              onClick={handlePreview}
            />
            <View className={styles.removeBtn} onClick={handleRemovePhoto}>
              <Text className={styles.removeText}>×</Text>
            </View>
          </View>
        ) : (
          <View className={styles.placeholder} onClick={handleChooseImage}>
            <Text className={styles.placeholderIcon}>📷</Text>
            <Text className={styles.placeholderText}>点击拍照确认</Text>
          </View>
        )}
      </View>

      {photos.length === 0 && (
        <Button
          className={styles.cameraBtn}
          onClick={handleChooseImage}
        >
          <Text className={styles.btnText}>📸 拍照确认探头固定</Text>
        </Button>
      )}

      {photos.length > 0 && (
        <Button
          className={classnames(styles.cameraBtn, styles.retakeBtn)}
          onClick={handleChooseImage}
        >
          <Text className={styles.btnText}>重新拍照</Text>
        </Button>
      )}
    </View>
  );
};

export default PhotoUploader;
