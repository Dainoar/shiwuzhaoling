<template>
  <view class="list-page">
    <view class="search-bar">
      <input
        class="search-input"
        v-model="search.title"
        placeholder="搜索标题关键词"
        confirm-type="search"
        @confirm="fetchList"
      />
      <button class="btn small" @tap="fetchList">搜索</button>
    </view>

    <scroll-view
      class="list-scroll"
      scroll-y="true"
      @scrolltolower="loadMore"
    >
      <view v-if="loading && items.length === 0" class="hint-text">加载中...</view>
      <view v-else-if="!loading && items.length === 0" class="hint-text">
        暂无失物信息
      </view>

      <view class="card-grid" v-else>
        <view
          v-for="item in items"
          :key="item.id"
          class="card"
          @tap="goDetail(item.id)"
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
        </view>
      </view>

      <view v-if="hasMore && !loading" class="load-more">
        下拉加载更多...
      </view>
      <view v-if="!hasMore && items.length > 0" class="load-more muted">
        已无更多
      </view>
    </scroll-view>

    <!-- 右下角发布按钮 -->
    <view
      class="fab"
      v-if="loggedIn"
      @tap="goPublish"
    >
      <text class="fab-plus">＋</text>
    </view>
  </view>
</template>

<script>
import request from '../../common/request.js'
import { isLoggedIn } from '../../common/auth.js'
import { getFirstImage } from '../../common/imageUtils.js'
import { formatDate } from '../../common/dateUtils.js'

export default {
  data() {
    return {
      search: {
        title: ''
      },
      items: [],
      loading: false,
      page: 1,
      size: 10,
      total: 0
    }
  },
  computed: {
    loggedIn() {
      return isLoggedIn()
    },
    hasMore() {
      return this.items.length < this.total
    }
  },
  onLoad() {
    this.fetchList()
  },
  // 从底部 Tab 切换回“失物”时，重新刷新第一页数据
  onShow() {
    this.page = 1
    this.items = []
    this.total = 0
    this.fetchList()
  },
  onPullDownRefresh() {
    this.page = 1
    this.items = []
    this.fetchList().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  methods: {
    async fetchList() {
      if (this.loading) return
      this.loading = true
      try {
        await request.get(
          '/lost-item/page',
          {
            currentPage: this.page,
            size: this.size,
            title: this.search.title || '',
            status: 0
          },
          {
            showDefaultMsg: false,
            onSuccess: (res) => {
              const records = res.records || []
              this.total = res.total || records.length
              if (this.page === 1) {
                this.items = records
              } else {
                this.items = this.items.concat(records)
              }
            }
          }
        )
      } catch (e) {
        console.error('获取失物列表失败', e)
      } finally {
        this.loading = false
      }
    },
    loadMore() {
      if (!this.hasMore || this.loading) return
      this.page += 1
      this.fetchList()
    },
    getFirstImage(images) {
      return getFirstImage(images)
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
    goDetail(id) {
      uni.navigateTo({
        url: `/pages/lost/detail?id=${id}`
      })
    },
    goPublish() {
      uni.navigateTo({
        url: '/pages/lost/publish'
      })
    }
  }
}
</script>

<style scoped>
.list-page {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
  height: 100vh;
  background-color: #f3f4f6;
}

.btn {
  padding: 10rpx 20rpx;
  border-radius: 999rpx;
  background-color: #4f46e5;
  color: #ffffff;
  font-size: 24rpx;
}

.btn.small {
  padding: 10rpx 20rpx;
}

.btn.ghost {
  background-color: #ffffff;
  color: #4f46e5;
  border-width: 1rpx;
  border-style: solid;
  border-color: #c7d7fe;
}

.search-bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 16rpx;
}

.search-input {
  flex: 1;
  background-color: #ffffff;
  border-radius: 999rpx;
  padding: 12rpx 20rpx;
  font-size: 26rpx;
  margin-right: 12rpx;
}

.list-scroll {
  height: calc(100vh - 180rpx);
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
  padding: 16rpx 20rpx 18rpx;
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
  padding: 24rpx 0 40rpx;
  text-align: center;
  font-size: 24rpx;
  color: #4b5563;
}

.fab {
  position: fixed;
  right: 32rpx;
  bottom: 96rpx;
  width: 120rpx;
  height: 120rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  box-shadow: 0 16rpx 40rpx rgba(79, 70, 229, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
}

.fab-plus {
  color: #ffffff;
  font-size: 52rpx;
  font-weight: 600;
}
</style>


