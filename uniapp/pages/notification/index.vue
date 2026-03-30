<template>
  <view class="page">
    <view class="page-header">
      <view class="title">我的通知</view>
      <button
        class="btn small"
        :disabled="unreadCount === 0"
        @tap="markAllAsRead"
      >
        全部已读
      </button>
    </view>

    <view class="filter">
      <picker
        mode="selector"
        :range="typeOptions"
        range-key="label"
        @change="onTypeChange"
      >
        <view class="filter-picker">
          <text>{{ currentTypeLabel }}</text>
        </view>
      </picker>
    </view>

    <scroll-view
      class="list-scroll"
      scroll-y="true"
      @scrolltolower="loadMore"
    >
      <view v-if="loading && items.length === 0" class="hint-text">加载中...</view>
      <view v-else-if="!loading && items.length === 0" class="hint-text">
        暂无通知
      </view>

      <view
        v-for="item in items"
        :key="item.id"
        class="card"
        :class="{ unread: item.isRead === 0 }"
      >
        <view class="card-title-row">
          <view class="card-title">{{ item.title }}</view>
          <view
            v-if="item.isRead === 0"
            class="dot"
          ></view>
        </view>
        <view class="card-content">{{ item.content }}</view>
        <view class="card-footer">
          <text class="muted">{{ typeText(item.type) }}</text>
          <text class="muted">{{ formatDateTime(item.createTime) }}</text>
        </view>
        <view class="card-actions">
          <button
            class="link-btn"
            v-if="item.isRead === 0"
            @tap="markAsRead(item.id)"
          >
            标为已读
          </button>
          <button class="link-btn danger" @tap="deleteOne(item.id)">
            删除
          </button>
        </view>
      </view>

      <view v-if="hasMore && !loading" class="load-more">
        下拉加载更多...
      </view>
      <view v-if="!hasMore && items.length > 0" class="load-more muted">
        已无更多
      </view>
    </scroll-view>
  </view>
</template>

<script>
import request from '../../common/request.js'
import { isLoggedIn } from '../../common/auth.js'

export default {
  data() {
    return {
      items: [],
      loading: false,
      page: 1,
      size: 10,
      total: 0,
      typeFilter: null,
      unreadCount: 0,
      typeOptions: [
        { label: '全部', value: null },
        { label: '系统消息', value: 0 },
        { label: '申请消息', value: 1 },
        { label: '审核消息', value: 2 }
      ],
      typeIndex: 0
    }
  },
  computed: {
    hasMore() {
      return this.items.length < this.total
    },
    currentTypeLabel() {
      return this.typeOptions[this.typeIndex].label
    }
  },
  onLoad() {
    if (!isLoggedIn()) {
      uni.navigateTo({
        url:
          '/pages/auth/login?redirect=' +
          encodeURIComponent('/pages/notification/index')
      })
      return
    }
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
          '/notification/list',
          {
            currentPage: this.page,
            size: this.size,
            type: this.typeFilter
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
              this.unreadCount = this.items.filter(i => i.isRead === 0).length
            }
          }
        )
      } catch (e) {
        console.error('获取通知列表失败', e)
      } finally {
        this.loading = false
      }
    },
    loadMore() {
      if (!this.hasMore || this.loading) return
      this.page += 1
      this.fetchList()
    },
    formatDateTime(str) {
      if (!str) return ''
      const normalized = str.replace(/-/g, '/').replace('T', ' ')
      const d = new Date(normalized)
      if (Number.isNaN(d.getTime())) return ''
      const y = d.getFullYear()
      const m = (d.getMonth() + 1).toString().padStart(2, '0')
      const day = d.getDate().toString().padStart(2, '0')
      const h = d.getHours().toString().padStart(2, '0')
      const mi = d.getMinutes().toString().padStart(2, '0')
      return `${y}-${m}-${day} ${h}:${mi}`
    },
    typeText(type) {
      if (type === 0) return '系统消息'
      if (type === 1) return '申请消息'
      if (type === 2) return '审核消息'
      return '其它'
    },
    async markAsRead(id) {
      try {
        await request.put(`/notification/${id}/read`, {}, { showDefaultMsg: false })
        const item = this.items.find(i => i.id === id)
        if (item && item.isRead === 0) {
          item.isRead = 1
          this.unreadCount = Math.max(0, this.unreadCount - 1)
        }
      } catch (e) {
        console.error('标记已读失败', e)
      }
    },
    async markAllAsRead() {
      try {
        await request.put('/notification/read-all', {}, { showDefaultMsg: false })
        this.items.forEach(i => {
          i.isRead = 1
        })
        this.unreadCount = 0
        uni.showToast({ title: '全部已读', icon: 'success' })
      } catch (e) {
        console.error('全部标记已读失败', e)
      }
    },
    async deleteOne(id) {
      const that = this
      uni.showModal({
        title: '提示',
        content: '确定删除这条通知吗？',
        success: async (res) => {
          if (!res.confirm) return
          try {
            await request.delete(`/notification/${id}`, {}, { showDefaultMsg: false })
            const idx = that.items.findIndex(i => i.id === id)
            if (idx > -1) {
              if (that.items[idx].isRead === 0) {
                that.unreadCount = Math.max(0, that.unreadCount - 1)
              }
              that.items.splice(idx, 1)
              that.total = Math.max(0, that.total - 1)
            }
            uni.showToast({ title: '删除成功', icon: 'success' })
          } catch (e) {
            console.error('删除通知失败', e)
          }
        }
      })
    },
    onTypeChange(e) {
      const index = Number(e.detail.value || 0)
      this.typeIndex = index
      this.typeFilter = this.typeOptions[index].value
      this.page = 1
      this.items = []
      this.fetchList()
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

.page-header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.title {
  font-size: 34rpx;
  font-weight: 700;
  color: #111827;
}

.btn {
  padding: 10rpx 20rpx;
  border-radius: 999rpx;
  background-color: #4f46e5;
  color: #ffffff;
  font-size: 24rpx;
}

.btn[disabled] {
  background-color: #d1d5db;
}

.btn.small {
  padding: 10rpx 20rpx;
}

.filter {
  margin-bottom: 16rpx;
}

.filter-picker {
  background-color: #ffffff;
  border-radius: 999rpx;
  padding: 12rpx 20rpx;
  font-size: 26rpx;
  color: #374151;
}

.list-scroll {
  height: calc(100vh - 200rpx);
}

.card {
  margin-bottom: 16rpx;
  padding: 18rpx 18rpx 12rpx;
  background-color: #ffffff;
  border-radius: 20rpx;
  box-shadow: 0 6rpx 14rpx rgba(15, 23, 42, 0.06);
}

.card.unread {
  border-width: 2rpx;
  border-style: solid;
  border-color: #4f46e5;
}

.card-title-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 8rpx;
}

.card-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #111827;
  flex: 1;
}

.dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 999rpx;
  background-color: #ef4444;
}

.card-content {
  font-size: 24rpx;
  color: #4b5563;
  line-height: 1.6;
  margin-bottom: 10rpx;
}

.card-footer {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  font-size: 22rpx;
  margin-bottom: 6rpx;
}

.muted {
  color: #6b7280;
}

.card-actions {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
}

.link-btn {
  padding: 8rpx 12rpx;
  background-color: transparent;
  color: #4f46e5;
  font-size: 24rpx;
}

.link-btn.danger {
  color: #dc2626;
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
</style>


