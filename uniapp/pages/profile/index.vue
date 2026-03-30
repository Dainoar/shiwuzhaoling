<template>
  <view class="page">
    <!-- 顶部个人信息区域 -->
    <view class="header-card" v-if="user">
      <view class="header-left">
        <view class="avatar-wrapper">
          <image
            v-if="avatarUrl"
            class="avatar-img"
            :src="avatarUrl"
            mode="aspectFill"
          />
          <view v-else class="avatar-circle">
            <text class="avatar-text">
              {{ (user.name || user.username || '').charAt(0) || 'U' }}
            </text>
          </view>
        </view>
        <view class="header-info">
          <view class="user-name">{{ user.name || user.username }}</view>
          <view class="user-phone">{{ user.phone || '未填写手机号' }}</view>
        </view>
      </view>
      <view class="header-tag">{{ roleText }}</view>
    </view>

    <view class="header-card" v-else>
      <view class="header-left">
        <view class="avatar-circle skeleton"></view>
        <view class="header-info">
          <view class="skeleton-line short"></view>
          <view class="skeleton-line"></view>
        </view>
      </view>
    </view>

    <!-- 下方功能菜单，仅大标题 + 小图标 -->
    <view class="menu-card">
      <view class="menu-item" @tap="goProfileInfo">
        <view class="menu-left">
          <view class="menu-icon icon-profile">
            <text class="menu-icon-text">👤</text>
          </view>
          <text class="menu-title">个人信息</text>
        </view>
        <text class="menu-arrow">›</text>
      </view>

      <view class="menu-item" @tap="goMyPublish">
        <view class="menu-left">
          <view class="menu-icon icon-claim">
            <text class="menu-icon-text">📝</text>
          </view>
          <text class="menu-title">我的发布</text>
        </view>
        <text class="menu-arrow">›</text>
      </view>

      <view class="menu-item" @tap="goLostPublish">
        <view class="menu-left">
          <view class="menu-icon icon-lost">
            <text class="menu-icon-text">📦</text>
          </view>
          <text class="menu-title">发布失物信息</text>
        </view>
        <text class="menu-arrow">›</text>
      </view>

      <view class="menu-item" @tap="goFoundPublish">
        <view class="menu-left">
          <view class="menu-icon icon-found">
            <text class="menu-icon-text">📣</text>
          </view>
          <text class="menu-title">发布招领信息</text>
        </view>
        <text class="menu-arrow">›</text>
      </view>

      <view class="menu-item" @tap="goMyClaims">
        <view class="menu-left">
          <view class="menu-icon icon-claim">
            <text class="menu-icon-text">📄</text>
          </view>
          <text class="menu-title">我的申请</text>
        </view>
        <text class="menu-arrow">›</text>
      </view>

      <view class="menu-item" @tap="goAudit">
        <view class="menu-left">
          <view class="menu-icon icon-audit">
            <text class="menu-icon-text">✅</text>
          </view>
          <text class="menu-title">我的审核</text>
        </view>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <view class="menu-card logout-card" v-if="user">
      <button class="logout-btn" @tap="logout">退出登录</button>
    </view>
  </view>
</template>

<script>
import request from '../../common/request.js'
import { isLoggedIn, clearUserSession } from '../../common/auth.js'

export default {
  data() {
    return {
      user: null
    }
  },
  computed: {
    roleText() {
      if (!this.user) return ''
      if (this.user.roleCode === 'ADMIN') return '管理员'
      if (this.user.roleCode === 'USER') return '普通用户'
      return '用户'
    },
    avatarUrl() {
      if (!this.user || !this.user.avatar) return ''
      if (this.user.avatar.startsWith('http')) return this.user.avatar
      const base = 'http://localhost:1235/api'
      return base + this.user.avatar
    }
  },
  onLoad() {
    if (!isLoggedIn()) {
      uni.navigateTo({
        url:
          '/pages/auth/login?redirect=' +
          encodeURIComponent('/pages/profile/index')
      })
      return
    }
    this.fetchUser()
  },
  onShow() {
    if (isLoggedIn()) {
      this.fetchUser()
    }
  },
  methods: {
    async fetchUser() {
      try {
        const data = await request.get('/user/current', {}, { showDefaultMsg: false })
        this.user = data
      } catch (e) {
        console.error('获取用户信息失败', e)
      }
    },
    goProfileInfo() {
      uni.navigateTo({
        url: '/pages/profile/info'
      })
    },
    goLostPublish() {
      uni.navigateTo({
        url: '/pages/lost/publish'
      })
    },
    goFoundPublish() {
      uni.navigateTo({
        url: '/pages/found/publish'
      })
    },
    goMyPublish() {
      uni.navigateTo({
        url: '/pages/profile/my-publish'
      })
    },
    goMyClaims() {
      uni.navigateTo({
        url: '/pages/claim/index'
      })
    },
    goAudit() {
      uni.navigateTo({
        url: '/pages/claim/audit'
      })
    },
    logout() {
      const that = this
      uni.showModal({
        title: '提示',
        content: '确定退出登录吗？',
        success: (res) => {
          if (!res.confirm) return
          clearUserSession()
          that.user = null
          uni.reLaunch({
            url: '/pages/index/index'
          })
        }
      })
    }
  }
}
</script>

<style scoped>
.page {
  padding: 32rpx 24rpx;
  box-sizing: border-box;
  min-height: 100vh;
  background: linear-gradient(180deg, #e0ebff 0%, #f9fafb 40%, #f3f4f6 100%);
}

.header-card {
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  border-radius: 24rpx;
  padding: 28rpx 24rpx;
  box-shadow: 0 16rpx 40rpx rgba(79, 70, 229, 0.3);
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28rpx;
}

.header-left {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.avatar-wrapper {
  width: 112rpx;
  height: 112rpx;
  border-radius: 999rpx;
  overflow: hidden;
}

.avatar-img {
  width: 112rpx;
  height: 112rpx;
  border-radius: 999rpx;
}

.avatar-circle {
  width: 112rpx;
  height: 112rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.15);
  border: 2rpx solid rgba(255, 255, 255, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-text {
  color: #ffffff;
  font-size: 46rpx;
  font-weight: 700;
}

.header-info {
  margin-left: 20rpx;
}

.user-name {
  font-size: 32rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 6rpx;
}

.user-phone {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.9);
}

.header-tag {
  padding: 6rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  font-size: 22rpx;
}

.skeleton {
  background: linear-gradient(90deg, #9ca3af 0%, #e5e7eb 50%, #9ca3af 100%);
  background-size: 200% 100%;
  animation: shimmer 1.8s infinite;
}

.skeleton-line {
  height: 20rpx;
  border-radius: 999rpx;
  background: #e5e7eb;
  margin-bottom: 10rpx;
}

.skeleton-line.short {
  width: 140rpx;
}

.menu-card {
  margin-top: 12rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 8rpx 0;
  box-shadow: 0 12rpx 30rpx rgba(15, 23, 42, 0.06);
}

.menu-item {
  padding: 18rpx 24rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid #f3f4f6;
}

.menu-item:last-child {
  border-bottom-width: 0;
}

.menu-left {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.menu-icon {
  width: 56rpx;
  height: 56rpx;
  border-radius: 999rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 18rpx;
  font-size: 26rpx;
  color: #ffffff;
  font-weight: 600;
}

.icon-profile {
  background: linear-gradient(135deg, #4f46e5, #6366f1);
}

.icon-lost {
  background: linear-gradient(135deg, #f97316, #f59e0b);
}

.icon-found {
  background: linear-gradient(135deg, #10b981, #22c55e);
}

.icon-claim {
  background: linear-gradient(135deg, #0ea5e9, #3b82f6);
}

.icon-audit {
  background: linear-gradient(135deg, #ec4899, #a855f7);
}

.menu-title {
  font-size: 28rpx;
  color: #111827;
  font-weight: 500;
}

.menu-arrow {
  font-size: 32rpx;
  color: #9ca3af;
}

.logout-card {
  margin-top: 24rpx;
  padding: 0;
}

.logout-btn {
  width: 100%;
  padding: 22rpx 0;
  border-radius: 24rpx;
  background: linear-gradient(135deg, #f97373, #ef4444);
  color: #ffffff;
  font-size: 28rpx;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}
</style>
