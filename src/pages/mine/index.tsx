import React, { useState } from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { useAppContext } from '../../store/AppContext';

interface MenuItem {
  icon: string;
  iconClass: string;
  text: string;
  value?: string;
  onClick?: () => void;
}

const Mine: React.FC = () => {
  const { state } = useAppContext();
  const [userInfo] = useState({
    name: '张师傅',
    role: '装车员',
    phone: '138****8888',
    todayTasks: 3,
    totalTasks: 127,
    bindingCount: 456
  });

  const handleMenuClick = (text: string) => {
    Taro.showToast({
      title: `${text}功能开发中`,
      icon: 'none',
      duration: 1500
    });
  };

  const handleLogout = () => {
    Taro.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({
            title: '已退出登录',
            icon: 'success'
          });
        }
      }
    });
  };

  const businessMenu: MenuItem[] = [
    {
      icon: '📋',
      iconClass: 'blue',
      text: '我的布控记录',
      value: `${state.handoverRecords.length}条`,
      onClick: () => handleMenuClick('我的布控记录')
    },
    {
      icon: '📡',
      iconClass: 'green',
      text: '我的探头设备',
      value: '12个',
      onClick: () => handleMenuClick('我的探头设备')
    },
    {
      icon: '🚚',
      iconClass: 'orange',
      text: '常用车辆',
      value: '5辆',
      onClick: () => handleMenuClick('常用车辆')
    },
    {
      icon: '📍',
      iconClass: 'purple',
      text: '收藏点位',
      onClick: () => handleMenuClick('收藏点位')
    }
  ];

  const systemMenu: MenuItem[] = [
    {
      icon: '🔔',
      iconClass: 'blue',
      text: '消息通知',
      value: '已开启',
      onClick: () => handleMenuClick('消息通知')
    },
    {
      icon: '🌙',
      iconClass: 'purple',
      text: '夜间模式',
      value: '跟随系统',
      onClick: () => handleMenuClick('夜间模式')
    },
    {
      icon: '⚙️',
      iconClass: 'gray',
      text: '系统设置',
      onClick: () => handleMenuClick('系统设置')
    },
    {
      icon: '❓',
      iconClass: 'blue',
      text: '帮助中心',
      onClick: () => handleMenuClick('帮助中心')
    },
    {
      icon: '📄',
      iconClass: 'green',
      text: '关于我们',
      value: 'v1.0.0',
      onClick: () => handleMenuClick('关于我们')
    }
  ];

  const renderMenuItem = (item: MenuItem, index: number) => (
    <View
      key={index}
      className={styles.menuItem}
      onClick={item.onClick}
    >
      <View className={`${styles.icon} ${styles[item.iconClass]}`}>
        <Text>{item.icon}</Text>
      </View>
      <Text className={styles.text}>{item.text}</Text>
      {item.value && <Text className={styles.value}>{item.value}</Text>}
      <Text className={styles.arrow}>›</Text>
    </View>
  );

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <View className={styles.avatar}>
            <Text>👤</Text>
          </View>
          <View className={styles.info}>
            <Text className={styles.name}>{userInfo.name}</Text>
            <View className={styles.role}>
              <Text>{userInfo.phone}</Text>
              <Text className={styles.badge}>{userInfo.role}</Text>
            </View>
          </View>
        </View>

        <View className={styles.stats}>
          <View className={styles.statItem}>
            <Text className={styles.num}>{userInfo.todayTasks}</Text>
            <Text className={styles.label}>今日任务</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.num}>{userInfo.totalTasks}</Text>
            <Text className={styles.label}>累计布控</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.num}>{userInfo.bindingCount}</Text>
            <Text className={styles.label}>绑定探头</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>业务管理</Text>
        <View className={styles.menuList}>
          {businessMenu.map(renderMenuItem)}
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>系统设置</Text>
        <View className={styles.menuList}>
          {systemMenu.map(renderMenuItem)}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.menuList}>
          <View className={styles.menuItem} onClick={handleLogout}>
            <View className={`${styles.icon} ${styles.red}`}>
              <Text>🚪</Text>
            </View>
            <Text className={styles.text} style={{ color: '#f53f3f' }}>退出登录</Text>
            <Text className={styles.arrow}>›</Text>
          </View>
        </View>
      </View>

      <Text className={styles.version}>冷链布控 v1.0.0</Text>
    </View>
  );
};

export default Mine;
