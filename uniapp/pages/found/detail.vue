<template>
  <view class="detail-page" v-if="item">
    <image
      class="cover"
      :src="getFirstImage(item.images)"
      mode="aspectFill"
    ></image>

    <view class="body">
      <!-- 发布标题卡片 -->
      <view class="meta-card">
        <view class="info-row no-border">
          <text class="info-label">发布标题</text>
          <text class="info-value title-value">{{ item.title }}</text>
        </view>
      </view>

      <!-- 状态 + 类别卡片 -->
      <view class="meta-card">
        <view class="info-row">
          <text class="info-label">状态</text>
          <text class="info-value status-text" :class="statusClass(item.status)">
            {{ statusText(item.status) }}
          </text>
        </view>
        <view class="info-row no-border">
          <text class="info-label">类别</text>
          <text class="info-value">{{ categoryLabel }}</text>
        </view>
      </view>

      <!-- 信息卡片：左侧名称，右侧内容 -->
      <view class="info-card">
        <view class="info-row">
          <text class="info-label">拾到地点</text>
          <text class="info-value">{{ item.foundPlace || '未知' }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">拾到时间</text>
          <text class="info-value">{{ formatDate(item.foundTime) }}</text>
        </view>
        <view class="info-row no-border">
          <text class="info-label">发布时间</text>
          <text class="info-value">{{ formatDate(item.createTime) }}</text>
        </view>
      </view>

      <!-- 描述卡片 -->
      <view class="desc-card">
        <view class="desc-title">详细描述</view>
        <view class="desc-body">
          <text class="desc-text">
            {{ item.description || '暂无描述' }}
          </text>
        </view>
      </view>
    </view>

    <view class="bottom-bar" v-if="item.status === 0">
      <button class="btn primary" @tap="openClaimPanel">申请认领</button>
    </view>

    <!-- 申领原因弹出层 -->
    <view class="claim-mask" v-if="showClaimPanel" @tap="closeClaimPanel">
      <view class="claim-panel" @tap.stop>
        <view class="claim-header">
          <view class="claim-title">填写申领原因</view>
          <view class="claim-subtitle">请简单说明为什么是您的物品</view>
        </view>
        <textarea
          class="claim-textarea"
          v-model="claimReason"
          placeholder="例如：可以提供拾到地点细节 / 物品特征等"
          :maxlength="200"
          auto-height="true"
          placeholder-style="color:#9ca3af;"
        />
        <view class="claim-actions">
          <button class="btn ghost" @tap="closeClaimPanel">取消</button>
          <button class="btn primary" @tap="submitClaim">提交申请</button>
        </view>
      </view>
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
      id: '',
      item: null,
      loading: false,
      showClaimPanel: false,
      claimReason: ''
    }
  },
  computed: {
    categoryLabel() {
      if (!this.item) return ''
      // 优先使用后端直接返回的名称
      if (this.item.categoryName) return this.item.categoryName
      // 兜底：如果以后只返回了枚举值/ID，可以在这里做转换
      // 后端实体字段为 categoryId，这里统一兼容 categoryId / category
      const code = this.item.categoryId || this.item.category
      switch (code) {
        case 1:
          return '证件类'
        case 2:
          return '电子产品'
        case 3:
          return '生活用品'
        default:
          return '未分类'
      }
    }
  },
  onLoad(options) {
    this.id = options && options.id ? options.id : ''
    if (!this.id) {
      uni.showToast({ title: '缺少参数', icon: 'none' })
      return
    }
    this.fetchDetail()
  },
  methods: {
    async fetchDetail() {
      this.loading = true
      try {
        const data = await request.get(`/found-item/${this.id}`, {}, { showDefaultMsg: false })
        this.item = data
      } catch (e) {
        console.error('获取详情失败', e)
      } finally {
        this.loading = false
      }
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
    openClaimPanel() {
      if (!isLoggedIn()) {
        uni.navigateTo({
          url:
            '/pages/auth/login?redirect=' +
            encodeURIComponent(`/pages/found/detail?id=${this.id}`)
        })
        return
      }
      this.showClaimPanel = true
    },
    closeClaimPanel() {
      this.showClaimPanel = false
    },
    async submitClaim() {
      const reason = (this.claimReason || '').trim()
      if (!reason) {
        uni.showToast({ title: '请先填写申领原因', icon: 'none' })
        return
      }
      try {
        await request.post('/claim', {
          itemId: Number(this.id),
          itemType: 0,
          description: reason
        })
        uni.showToast({ title: '申请已提交', icon: 'success' })
        this.showClaimPanel = false
        this.claimReason = ''
        // 申领成功后返回招领列表页
        setTimeout(() => {
          uni.switchTab({
            url: '/pages/found/index'
          })
        }, 400)
      } catch (e) {
        console.error('申请认领失败', e)
      }
    }
  }
}
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #e0ebff 0%, #f9fafb 36%, #f3f4f6 100%);
  padding-bottom: 120rpx;
}

.cover {
  width: 100%;
  height: 360rpx;
  background-color: #e5e7eb;
}

.body {
  margin-top: -12rpx; /* 整体往下一点，减少与图片的重叠 */
  padding: 28rpx 20rpx 32rpx; /* 顶部多一点留白 */
  background-color: #ffffff;
  border-top-left-radius: 28rpx;
  border-top-right-radius: 28rpx;
  box-shadow: 0 -10rpx 28rpx rgba(15, 23, 42, 0.08);
}

.title-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  margin-bottom: 8rpx;
}

.title {
  font-size: 34rpx;
  font-weight: 700;
  color: #111827;
  line-height: 1.5;
}

.meta-card {
  margin-bottom: 14rpx;
  padding: 18rpx 20rpx;
  border-radius: 20rpx;
  background-color: #ffffff;
  border-width: 1rpx;
  border-style: solid;
  border-color: #e5e7eb;
  box-shadow: 0 4rpx 12rpx rgba(15, 23, 42, 0.02);
}

.meta-row {
  margin-bottom: 10rpx;
}

.meta-text {
  font-size: 22rpx;
  color: #9ca3af;
}

.tag {
  font-size: 22rpx;
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  background-color: #e5e7eb;
  color: #374151;
}

.tag.primary {
  background-color: #eef2ff;
  color: #4338ca;
}

.title-value {
  font-size: 28rpx;
  font-weight: 600;
}

.status-text {
  font-size: 24rpx;
}

.status-pending {
  color: #4b5563;
}

.status-success {
  color: #166534;
}

.status-closed {
  color: #b91c1c;
}

.info-card {
  margin-top: 18rpx;
  padding: 18rpx 20rpx;
  border-radius: 20rpx;
  background-color: #f9fafb;
  border-left-width: 6rpx;
  border-left-style: solid;
  border-left-color: #16a34a;
}

.info-row {
  padding: 16rpx 0;
  border-bottom-width: 1rpx;
  border-bottom-style: solid;
  border-bottom-color: #e5e7eb;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.info-row.no-border {
  border-bottom-width: 0;
}

.info-label {
  font-size: 24rpx;
  color: #6b7280;
}

.info-value {
  font-size: 26rpx;
  color: #111827;
  margin-left: 32rpx;
  max-width: 62%;
  text-align: right;
}

.desc-card {
  margin-top: 16rpx;
  padding: 18rpx 16rpx 20rpx;
  border-radius: 20rpx;
  background-color: #f9fafb;
  border-left-width: 6rpx;
  border-left-style: solid;
  border-left-color: #e5e7eb;
}

.desc-title {
  font-size: 26rpx;
  color: #4b5563;
  font-weight: 600;
  margin-bottom: 6rpx;
}

.desc-body {
  padding-top: 4rpx;
}

.desc-text {
  font-size: 26rpx;
  color: #111827;
  line-height: 1.6;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12rpx 24rpx 24rpx;
  background-color: #ffffff;
  box-shadow: 0 -6rpx 18rpx rgba(15, 23, 42, 0.08);
}

.btn.primary {
  width: 100%;
  padding: 20rpx 24rpx;
  border-radius: 999rpx;
  background-color: #4f46e5;
  color: #ffffff;
  font-size: 28rpx;
}

.btn.ghost {
  margin-top: 12rpx;
  padding: 10rpx 0;
  background-color: transparent;
  color: #6b7280;
  border-width: 0;
  font-size: 24rpx;
}

.claim-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-color: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 999;
}

.claim-panel {
  width: 100%;
  padding: 20rpx 24rpx 28rpx;
  background-color: #ffffff;
  border-top-left-radius: 24rpx;
  border-top-right-radius: 24rpx;
  box-shadow: 0 -16rpx 40rpx rgba(15, 23, 42, 0.18);
}

.claim-header {
  margin-bottom: 16rpx;
}

.claim-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #111827;
  margin-bottom: 6rpx;
}

.claim-subtitle {
  font-size: 24rpx;
  color: #6b7280;
}

.claim-textarea {
  width: 100%;
  min-height: 120rpx;
  padding: 16rpx 18rpx;
  margin-top: 8rpx;
  border-radius: 16rpx;
  background-color: #f3f4f6;
  font-size: 26rpx;
  color: #111827;
  box-sizing: border-box;
}

.claim-actions {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}
</style>


