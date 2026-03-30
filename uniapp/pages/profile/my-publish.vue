<template>
  <view class="page">
    <!-- 顶部说明 -->
    <view class="hero">
      <view class="hero-title">我的发布</view>
      <view class="hero-subtitle">管理自己发布的失物和招领信息</view>
    </view>

    <!-- 顶部切换：失物 / 招领 -->
    <view class="tabs">
      <view
        class="tab-item"
        :class="{ active: activeTab === 'lost' }"
        @tap="switchTab('lost')"
      >
        我的失物
      </view>
      <view
        class="tab-item"
        :class="{ active: activeTab === 'found' }"
        @tap="switchTab('found')"
      >
        我的招领
      </view>
    </view>

    <!-- 列表区域 -->
    <scroll-view
      class="list-scroll"
      scroll-y="true"
      v-if="activeTab === 'lost'"
      @scrolltolower="loadMoreLost"
    >
      <view v-if="loadingLost && !lostItems.length" class="hint-text">
        加载中...
      </view>
      <view v-else-if="!loadingLost && !lostItems.length" class="hint-text">
        暂无我发布的失物信息
      </view>
      <view v-else>
        <view class="card-grid">
          <view
            v-for="item in lostItems"
            :key="item.id"
            class="card"
            @tap="viewLostDetail(item.id)"
          >
            <image
              class="card-image"
              :src="getFirstImage(item.images)"
              mode="aspectFill"
            ></image>
            <view class="card-body">
              <view class="card-row top-row">
                <text class="card-title">{{ item.title }}</text>
                <text class="status-tag" :class="statusClass(item.status)">
                  {{ statusText(item.status) }}
                </text>
              </view>
              <view class="card-row bottom-row">
                <text class="tag">{{ item.categoryName || '未分类' }}</text>
                <text class="muted time-text">{{ formatDate(item.lostTime) }}</text>
              </view>
            </view>
            <view class="card-footer" @tap.stop>
              <button
                v-if="canEdit(item)"
                class="edit-btn"
                @tap.stop="editLost(item.id)"
              >
                编辑
              </button>
              <text v-else class="edit-disabled">已申领/处理中，只可查看</text>
            </view>
          </view>
        </view>

        <view v-if="hasMoreLost && !loadingLost" class="load-more">
          下拉加载更多...
        </view>
        <view
          v-if="!hasMoreLost && lostItems.length > 0"
          class="load-more muted"
        >
          已无更多
        </view>
      </view>
    </scroll-view>

    <scroll-view
      class="list-scroll"
      scroll-y="true"
      v-else
    >
      <view v-if="loadingFound && !foundItems.length" class="hint-text">
        加载中...
      </view>
      <view v-else-if="!loadingFound && !foundItems.length" class="hint-text">
        暂无我发布的招领信息
      </view>
      <view v-else>
        <view class="card-grid">
          <view
            v-for="item in foundItems"
            :key="item.id"
            class="card"
            @tap="viewFoundDetail(item.id)"
          >
            <image
              class="card-image"
              :src="getFirstImage(item.images)"
              mode="aspectFill"
            ></image>
            <view class="card-body">
              <view class="card-row top-row">
                <text class="card-title">{{ item.title }}</text>
                <text class="status-tag" :class="statusClass(item.status)">
                  {{ statusText(item.status) }}
                </text>
              </view>
              <view class="card-row bottom-row">
                <text class="tag">{{ item.categoryName || '未分类' }}</text>
                <text class="muted time-text">{{ formatDate(item.foundTime) }}</text>
              </view>
            </view>
            <view class="card-footer" @tap.stop>
              <button
                v-if="canEdit(item)"
                class="edit-btn found"
                @tap.stop="editFound(item.id)"
              >
                编辑
              </button>
              <text v-else class="edit-disabled">已申领/处理中，只可查看</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import request from '../../common/request.js'
import { isLoggedIn, getUserInfo } from '../../common/auth.js'

const BASE_URL = 'http://localhost:1235/api'

export default {
  data() {
    return {
      activeTab: 'lost',
      userId: null,
      // 失物
      lostItems: [],
      loadingLost: false,
      lostPage: 1,
      lostSize: 10,
      lostTotal: 0,
      // 招领
      foundItems: [],
      loadingFound: false
    }
  },
  computed: {
    hasMoreLost() {
      return this.lostItems.length < this.lostTotal
    }
  },
  onLoad() {
    if (!isLoggedIn()) {
      uni.navigateTo({
        url:
          '/pages/auth/login?redirect=' +
          encodeURIComponent('/pages/profile/my-publish')
      })
      return
    }
    const user = getUserInfo()
    this.userId = user && user.id
    this.fetchLost(true)
    this.fetchFound()
  },
  onPullDownRefresh() {
    if (this.activeTab === 'lost') {
      this.fetchLost(true).finally(() => {
        uni.stopPullDownRefresh()
      })
    } else {
      this.fetchFound().finally(() => {
        uni.stopPullDownRefresh()
      })
    }
  },
  methods: {
    switchTab(tab) {
      this.activeTab = tab
      if (tab === 'lost' && !this.lostItems.length) {
        this.fetchLost(true)
      }
      if (tab === 'found' && !this.foundItems.length) {
        this.fetchFound()
      }
    },
    async fetchLost(reset = false) {
      if (this.loadingLost || !this.userId) return
      if (reset) {
        this.lostPage = 1
        this.lostItems = []
        this.lostTotal = 0
      }
      this.loadingLost = true
      try {
        const params = {
          currentPage: this.lostPage,
          size: this.lostSize,
          userId: this.userId
        }
        await request.get('/lost-item/page', params, {
          showDefaultMsg: false,
          onSuccess: (res) => {
            const records = res.records || []
            this.lostTotal = res.total || records.length
            if (this.lostPage === 1) {
              this.lostItems = records
            } else {
              this.lostItems = this.lostItems.concat(records)
            }
          }
        })
      } catch (e) {
        console.error('获取我发布的失物失败', e)
      } finally {
        this.loadingLost = false
      }
    },
    loadMoreLost() {
      if (!this.hasMoreLost || this.loadingLost) return
      this.lostPage += 1
      this.fetchLost()
    },
    async fetchFound() {
      if (this.loadingFound) return
      this.loadingFound = true
      try {
        await request.get(
          '/found-item/my',
          {},
          {
            showDefaultMsg: false,
            onSuccess: (data) => {
              this.foundItems = data || []
            }
          }
        )
      } catch (e) {
        console.error('获取我发布的招领失败', e)
      } finally {
        this.loadingFound = false
      }
    },
    getFirstImage(images) {
      if (!images) return '/static/logo.png'
      const list = images.split(',').filter(Boolean)
      if (!list.length) return '/static/logo.png'
      const first = list[0]
      if (first.startsWith('http')) return first
      return BASE_URL + first
    },
    formatDate(str) {
      if (!str) return ''
      const normalized = str.replace(/-/g, '/').replace('T', ' ')
      const d = new Date(normalized)
      if (Number.isNaN(d.getTime())) return ''
      const y = d.getFullYear()
      const m = (d.getMonth() + 1).toString().padStart(2, '0')
      const day = d.getDate().toString().padStart(2, '0')
      return `${y}-${m}-${day}`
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
    // 只有待认领状态可以编辑，其它状态（已认领、已关闭等）只能查看
    canEdit(item) {
      return item && item.status === 0
    },
    editLost(id) {
      uni.navigateTo({
        url: `/pages/lost/publish?id=${id}`
      })
    },
    editFound(id) {
      uni.navigateTo({
        url: `/pages/found/publish?id=${id}`
      })
    },
    viewLostDetail(id) {
      uni.navigateTo({
        url: `/pages/lost/detail?id=${id}`
      })
    },
    viewFoundDetail(id) {
      uni.navigateTo({
        url: `/pages/found/detail?id=${id}`
      })
    }
  }
}
</script>

<style scoped>
.page {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
  height: 100vh;
  background-color: #f3f4f6;
}

.hero {
  border-radius: 24rpx;
  padding: 24rpx 20rpx;
  margin-bottom: 16rpx;
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  box-shadow: 0 14rpx 32rpx rgba(79, 70, 229, 0.35);
}

.hero-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 6rpx;
}

.hero-subtitle {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.9);
}

.tabs {
  margin-top: 12rpx;
  margin-bottom: 12rpx;
  background-color: #ffffff;
  border-radius: 999rpx;
  padding: 4rpx;
  display: flex;
  flex-direction: row;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 12rpx 0;
  font-size: 26rpx;
  color: #6b7280;
  border-radius: 999rpx;
}

.tab-item.active {
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  color: #ffffff;
  font-weight: 600;
}

.list-scroll {
  height: calc(100vh - 260rpx);
}

.card-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.card {
  width: 48%;
  margin-bottom: 20rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 10rpx 26rpx rgba(15, 23, 42, 0.08);
}

.card-image {
  width: 100%;
  height: 220rpx;
  background-color: #e5e7eb;
}

.card-body {
  padding: 16rpx 20rpx 12rpx;
}

.card-row {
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

.card-title {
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

.tag {
  font-size: 20rpx;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background-color: rgba(79, 70, 229, 0.06);
  color: #4f46e5;
}

.status-tag {
  font-size: 20rpx;
  padding: 4rpx 18rpx;
  border-radius: 999rpx;
  border-width: 1rpx;
  border-style: solid;
}

.time-text {
  font-size: 20rpx;
  text-align: right;
  flex: 1;
  margin-left: 12rpx;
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

.muted {
  color: #6b7280;
}

.hint-text {
  padding: 40rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: #6b7280;
}

.load-more {
  padding: 20rpx 0 32rpx;
  text-align: center;
  font-size: 24rpx;
  color: #4b5563;
}

.card-footer {
  padding: 8rpx 16rpx 12rpx;
  border-top-width: 1rpx;
  border-top-style: solid;
  border-top-color: #f3f4f6;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.edit-btn {
  padding: 6rpx 20rpx;
  border-radius: 999rpx;
  background-color: #4f46e5;
  color: #ffffff;
  font-size: 24rpx;
}

.edit-btn.found {
  background-color: #10b981;
}

.edit-disabled {
  font-size: 22rpx;
  color: #9ca3af;
}
</style>


