<template>
  <view class="home-page">
    <!-- 顶部 Banner -->
    <view class="banner">
      <view class="banner-content">
        <view class="banner-title">失物招领系统</view>
        <view class="banner-subtitle">快速找回您的失物，或帮助他人找回失物</view>
        <view class="banner-actions">
          <button class="btn primary" @tap="goLostList">浏览失物信息</button>
          <button
            class="btn ghost"
            v-if="loggedIn"
            @tap="goMyClaims"
          >
            我的认领
          </button>
        </view>
      </view>
    </view>

    <!-- 统计数据 -->
    <view class="stats-section">
      <view class="stat-item">
        <view class="stat-number">{{ statistics.totalItems || 0 }}</view>
        <view class="stat-label">失物总数</view>
      </view>
      <view class="stat-item">
        <view class="stat-number">{{ statistics.totalClaimed || 0 }}</view>
        <view class="stat-label">已认领</view>
      </view>
      <view class="stat-item">
        <view class="stat-number">{{ statistics.totalPending || 0 }}</view>
        <view class="stat-label">待认领</view>
      </view>
      <view class="stat-item">
        <view class="stat-number">{{ statistics.totalUsers || 0 }}</view>
        <view class="stat-label">用户数</view>
      </view>
    </view>

    <!-- 最新失物信息 -->
    <view class="section">
      <view class="section-header">
        <view class="section-title">最新失物信息</view>
        <view class="section-link" @tap="goLostList">查看全部 ></view>
      </view>

      <view v-if="loading" class="loading-text">加载中...</view>

      <view v-else-if="!recentItems.length" class="empty-text">
        暂无失物信息
      </view>

      <!-- 首页卡片风格与失物/招领列表保持一致：左上标题、右上状态、左下类别、右下时间 -->
      <view v-else class="items-grid">
        <view
          class="item-card"
          v-for="item in recentItems"
          :key="item.id"
          @tap="viewDetail(item)"
        >
          <image
            class="item-image"
            :src="getFirstImage(item.images)"
            mode="aspectFill"
          ></image>
          <view class="item-body">
            <view class="item-row top-row">
              <text class="item-title">{{ item.title }}</text>
              <text class="item-status-tag" :class="statusClass(item.status)">
                {{ statusText(item.status) }}
              </text>
            </view>
            <view class="item-row bottom-row">
              <text class="item-tag">{{ item.categoryName || '未分类' }}</text>
              <text class="item-date">{{ formatDate(item.createTime) }}</text>
            </view>
          </view>
        </view>
      </view>
		</view>
	</view>
</template>

<script>
import request from '../../common/request.js'
import { isLoggedIn } from '../../common/auth.js'
import { formatDate } from '../../common/dateUtils.js'

	export default {
		data() {
			return {
      loading: false,
      recentItems: [],
      statistics: {
        totalItems: 0,
        totalClaimed: 0,
        totalPending: 0,
        totalUsers: 0
      }
    }
  },
  computed: {
    loggedIn() {
      return isLoggedIn()
			}
		},
		onLoad() {
    this.loadAll()
  },
  // 每次切回首页 Tab 时刷新一次数据
  onShow() {
    this.loadAll()
  },
  onPullDownRefresh() {
    this.loadAll().finally(() => {
      uni.stopPullDownRefresh()
    })
		},
		methods: {
    async loadAll() {
      this.fetchStatistics()
      await this.fetchRecentItems()
    },
    async fetchRecentItems() {
      this.loading = true
      try {
        await request.get(
          '/lost-item/page',
          {
            currentPage: 1,
            size: 8,
            status: 0
          },
          {
            showDefaultMsg: false,
            onSuccess: (res) => {
              this.recentItems = res.records || []
            }
          }
        )
      } catch (e) {
        console.error('获取最新失物失败', e)
      } finally {
        this.loading = false
      }
    },
    async fetchStatistics() {
      try {
        await request.get(
          '/lost-item/statistics',
          {},
          {
            showDefaultMsg: false,
            onSuccess: (res) => {
              this.statistics = res || this.statistics
            }
          }
        )
      } catch (e) {
        console.error('获取统计失败', e)
      }
    },
    getFirstImage(images) {
      if (!images) return '/static/logo.png'
      const list = images.split(',').filter(Boolean)
      if (!list.length) return '/static/logo.png'
      const first = list[0]
      if (first.startsWith('http')) return first
      // 与后端约定前缀，保持与 Vue3 一致
      const base = 'http://localhost:1235/api'
      return base + first
    },
    formatDate(dateTime) {
      return formatDate(dateTime)
    },
    statusText(status) {
      if (status === 0) return '待认领'
      if (status === 1) return '已认领'
      if (status === 2) return '已关闭'
      return '未知'
    },
    statusClass(status) {
      if (status === 0) return 'status-pending'
      if (status === 1) return 'status-success'
      if (status === 2) return 'status-closed'
      return ''
    },
    viewDetail(item) {
      uni.navigateTo({
        url: `/pages/lost/detail?id=${item.id}`
      })
    },
    goLostList() {
      uni.switchTab({
        url: '/pages/lost/index'
      })
    },
    goMyClaims() {
      uni.navigateTo({
        url: '/pages/claim/index'
      })
    }
		}
	}
</script>

<style scoped>
.home-page {
  padding: 24rpx;
  background-color: #f3f4f6;
  min-height: 100vh;
  box-sizing: border-box;
}

.banner {
  height: 360rpx;
  border-radius: 24rpx;
  padding: 40rpx 32rpx;
  background-image:
    linear-gradient(135deg, rgba(79, 70, 229, 0.9), rgba(14, 165, 233, 0.85)),
    url('https://images.pexels.com/photos/5088011/pexels-photo-5088011.jpeg?auto=compress&cs=tinysrgb&w=1200');
  background-size: cover;
  background-position: center;
  box-shadow: 0 16rpx 40rpx rgba(15, 23, 42, 0.35);
  margin-bottom: 32rpx;
}

.banner-content {
		display: flex;
		flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  height: 100%;
}

.banner-title {
  font-size: 40rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 16rpx;
}

.banner-subtitle {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 32rpx;
}

.banner-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.btn {
  padding: 18rpx 32rpx;
  border-radius: 999rpx;
  font-size: 26rpx;
  margin-right: 16rpx;
}

.btn.primary {
  background-color: #4f46e5;
  color: #ffffff;
  box-shadow: 0 10rpx 24rpx rgba(15, 23, 42, 0.3);
}

.btn.ghost {
  background-color: #ffffff;
  color: #4f46e5;
  border-width: 1rpx;
  border-style: solid;
  border-color: #c7d7fe;
}

.stats-section {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.stat-item {
  flex: 1;
  margin-right: 16rpx;
  padding: 20rpx 16rpx;
  border-radius: 20rpx;
  background-color: #ffffff;
  box-shadow: 0 6rpx 16rpx rgba(15, 23, 42, 0.04);
}

.stat-item:last-child {
  margin-right: 0;
}

.stat-number {
  font-size: 32rpx;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 22rpx;
  color: #6b7280;
}

.section {
  margin-top: 16rpx;
}

.section-header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
		align-items: center;
  margin-bottom: 16rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #111827;
}

.section-link {
  font-size: 24rpx;
  color: #4f46e5;
	}

.loading-text,
.empty-text {
  font-size: 24rpx;
  color: #6b7280;
  text-align: center;
  padding: 40rpx 0;
}

.items-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.item-card {
  width: 48%;
  margin-bottom: 20rpx;
  border-radius: 24rpx;
  background-color: #ffffff;
  overflow: hidden;
  box-shadow: 0 10rpx 26rpx rgba(15, 23, 42, 0.08);
}

.item-image {
  width: 100%;
  height: 220rpx;
  background-color: #e5e7eb;
}

.item-body {
  padding: 16rpx 20rpx 18rpx;
	}

.item-row {
		display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.top-row {
  margin-bottom: 8rpx;
}

.bottom-row {
  font-size: 22rpx;
  margin-top: 2rpx;
	}

.item-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #111827;
  max-width: 68%;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-tag {
  font-size: 20rpx;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background-color: rgba(79, 70, 229, 0.06);
  color: #4f46e5;
}

.item-status-tag {
  font-size: 20rpx;
  padding: 4rpx 18rpx;
  border-radius: 999rpx;
  border-width: 1rpx;
  border-style: solid;
}

.status-pending {
  background-color: #f4f4f5;
  border-color: #e5e7eb;
  color: #4b5563;
}

.status-success {
  background-color: #ecfdf3;
  border-color: #bbf7d0;
  color: #166534;
}

.status-closed {
  background-color: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
}

.item-date {
  font-size: 22rpx;
  color: #6b7280;
	}
</style>
