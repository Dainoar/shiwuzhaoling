<template>
  <view class="page">
    <view class="hero hero-audit">
      <view class="hero-title">待我审核</view>
      <view class="hero-subtitle">查看并处理他人对我物品的认领申请</view>
    </view>

    <view class="tabs">
      <view
        v-for="(opt, idx) in statusOptions"
        :key="opt.value === null ? 'all' : opt.value"
        class="tab-item"
        :class="{ active: statusIndex === idx }"
        @tap="onTabClick(idx)"
      >
        <text class="tab-label">{{ opt.label }}</text>
      </view>
    </view>

    <scroll-view
      class="list-scroll"
      scroll-y="true"
      @scrolltolower="loadMore"
    >
      <view v-if="loading && items.length === 0" class="hint-text">加载中...</view>
      <view v-else-if="!loading && items.length === 0" class="hint-text">
        暂无待审核记录
      </view>

      <view
        v-for="item in items"
        :key="item.id"
        class="card"
        @tap="openDetail(item)"
      >
        <view class="card-header-row">
          <text class="card-title">{{ item.itemTitle }}</text>
          <text class="status-tag" :class="statusClass(item.status)">
            {{ statusText(item.status) }}
          </text>
        </view>
        <view class="card-row">
          <text class="type-tag" :class="itemTypeClass(item.itemType)">
            {{ itemTypeText(item.itemType) }}
          </text>
          <text class="time-text">{{ formatDateTime(item.createTime) }}</text>
        </view>
        <view class="card-row small">
          <text class="label">申请人：</text>
          <text class="value">
            {{ item.name || item.username || '未知' }}
          </text>
        </view>
        <view class="card-footer">
          <view class="footer-left" v-if="item.description">
            <text class="reason-label">原因：</text>
            <text class="reason-text" number-of-lines="1">
              {{ item.description }}
            </text>
          </view>
          <view class="footer-right">
            <button
              v-if="item.status === 0"
              class="link-btn"
              @tap.stop="openAuditPanel(item.id, 1)"
            >
              通过
            </button>
            <button
              v-if="item.status === 0"
              class="link-btn danger"
              @tap.stop="openAuditPanel(item.id, 2)"
            >
              拒绝
            </button>
            <text v-if="item.status !== 0" class="footer-tip"
              >点击查看详情</text
            >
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

    <!-- 申请详情弹层 -->
    <view v-if="detailVisible" class="detail-mask" @tap="closeDetail">
      <view class="detail-panel" @tap.stop>
        <view class="detail-title">{{ currentItem?.itemTitle }}</view>
        <view class="detail-tags">
          <text class="tag" :class="itemTypeClass(currentItem?.itemType)">
            {{ itemTypeText(currentItem?.itemType) }}
          </text>
          <text class="tag status" :class="statusClass(currentItem?.status)">
            {{ statusText(currentItem?.status) }}
          </text>
        </view>

        <!-- 申请信息卡片 -->
        <view class="detail-section">
          <view class="section-title">申请信息</view>
          <view class="detail-row" v-if="currentItem">
            <text class="label">申请编号：</text>
            <text class="value">
              {{ currentItem.id }}
            </text>
          </view>
          <view class="detail-row" v-if="currentItem">
            <text class="label">物品ID：</text>
            <text class="value">
              {{ currentItem.itemId }}
            </text>
          </view>
          <view class="detail-row">
            <text class="label">申请人：</text>
            <text class="value">
              {{ currentItem?.name || currentItem?.username || '未知' }}
            </text>
          </view>
          <view class="detail-row">
            <text class="label">申请人账号：</text>
            <text class="value">
              {{ currentItem?.username || '未知' }}
            </text>
          </view>
          <view class="detail-row">
            <text class="label">申领原因：</text>
            <text class="value">
              {{ currentItem?.description || '无' }}
            </text>
          </view>
          <view class="detail-row">
            <text class="label">申请时间：</text>
            <text class="value">
              {{ formatDateTime(currentItem?.createTime) }}
            </text>
          </view>
          <view class="detail-row" v-if="currentItem && currentItem.updateTime">
            <text class="label">更新时间：</text>
            <text class="value">
              {{ formatDateTime(currentItem.updateTime) }}
            </text>
          </view>
        </view>

        <!-- 审核信息卡片 -->
        <view
          class="detail-section"
          v-if="currentItem && currentItem.status !== 0"
        >
          <view class="section-title">审核信息</view>
          <view class="detail-row">
            <text class="label">审核状态：</text>
            <text class="value">
              {{ statusText(currentItem.status) }}
            </text>
          </view>
          <view class="detail-row">
            <text class="label">审核人：</text>
            <text class="value">
              {{ currentItem.auditName || currentItem.auditUsername || '我' }}
            </text>
          </view>
          <view
            class="detail-row"
            v-if="currentItem && currentItem.auditUsername"
          >
            <text class="label">审核人账号：</text>
            <text class="value">
              {{ currentItem.auditUsername }}
            </text>
          </view>
          <view
            class="detail-row"
            v-if="currentItem && currentItem.auditTime"
          >
            <text class="label">审核时间：</text>
            <text class="value">
              {{ formatDateTime(currentItem.auditTime) }}
            </text>
          </view>
          <view
            class="detail-row"
            v-if="currentItem && currentItem.auditRemark"
          >
            <text class="label">审核备注：</text>
            <text class="value">
              {{ currentItem.auditRemark }}
            </text>
          </view>
        </view>

        <button class="detail-close" @tap="closeDetail">关闭</button>
      </view>
    </view>

    <!-- 审核意见弹层 -->
    <view v-if="showAuditPanel" class="audit-mask" @tap="closeAuditPanel">
      <view class="audit-panel" @tap.stop>
        <view class="audit-header">
          <view class="audit-title">
            {{ auditStatus === 1 ? '通过申请' : '拒绝申请' }}
          </view>
          <view class="audit-subtitle">
            请填写审核原因，方便申请人知晓结果
          </view>
        </view>
        <textarea
          class="audit-textarea"
          v-model="auditRemark"
          placeholder="例如：信息核对无误，同意认领 / 描述不符，暂不通过"
          :maxlength="200"
          auto-height="true"
          placeholder-style="color:#9ca3af;"
        />
        <view class="audit-actions">
          <button class="btn ghost" @tap="closeAuditPanel">取消</button>
          <button class="btn primary" @tap="submitAudit">
            确认{{ auditStatus === 1 ? '通过' : '拒绝' }}
          </button>
        </view>
      </view>
    </view>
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
      statusFilter: null,
      statusOptions: [
        { label: '全部状态', value: null },
        { label: '待审核', value: 0 },
        { label: '已通过', value: 1 },
        { label: '已拒绝', value: 2 }
      ],
      statusIndex: 0,
      detailVisible: false,
      currentItem: null,
      showAuditPanel: false,
      auditRemark: '',
      auditStatus: 1,
      auditId: null
    }
  },
  computed: {
    hasMore() {
      return this.items.length < this.total
    },
    currentStatusLabel() {
      return this.statusOptions[this.statusIndex].label
    }
  },
  onLoad() {
    if (!isLoggedIn()) {
      uni.navigateTo({
        url:
          '/pages/auth/login?redirect=' +
          encodeURIComponent('/pages/claim/audit')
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
        const params = {
          currentPage: this.page,
          size: this.size
        }
        // 与 Vue 一致：筛选为“全部”时，不往后端传 status 参数，避免将 null/空串转 Integer 报错
        if (this.statusFilter !== null && this.statusFilter !== undefined && this.statusFilter !== '') {
          params.status = this.statusFilter
        }

        await request.get('/claim/audit', params, {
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
        })
      } catch (e) {
        console.error('获取待审核列表失败', e)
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
    statusText(status) {
      if (status === 0) return '待审核'
      if (status === 1) return '已通过'
      if (status === 2) return '已拒绝'
      if (status === 3) return '已取消'
      return '未知'
    },
    statusClass(status) {
      if (status === 0) return 'status-pending'
      if (status === 1) return 'status-success'
      if (status === 2) return 'status-danger'
      return ''
    },
    itemTypeText(type) {
      if (type === 0) return '招领'
      if (type === 1) return '失物'
      return '其它'
    },
    itemTypeClass(type) {
      if (type === 0) return 'type-found'
      if (type === 1) return 'type-lost'
      return ''
    },
    openAuditPanel(id, status) {
      this.auditId = id
      this.auditStatus = status
      this.auditRemark = ''
      this.showAuditPanel = true
    },
    closeAuditPanel() {
      this.showAuditPanel = false
      this.auditRemark = ''
      this.auditId = null
    },
    async submitAudit() {
      const remark = (this.auditRemark || '').trim()
      const actionText = this.auditStatus === 1 ? '通过' : '拒绝'
      if (!remark) {
        uni.showToast({ title: `请填写${actionText}原因`, icon: 'none' })
        return
      }
      try {
        await request.put('/claim/audit', {
          id: this.auditId,
          status: this.auditStatus,
          auditRemark: remark
        })
        uni.showToast({ title: `${actionText}成功`, icon: 'success' })
        this.showAuditPanel = false
        this.auditRemark = ''
        this.auditId = null
        this.page = 1
        this.items = []
        this.fetchList()
      } catch (e) {
        console.error('审核失败', e)
      }
    },
    openDetail(item) {
      this.currentItem = item
      this.detailVisible = true
    },
    closeDetail() {
      this.detailVisible = false
      this.currentItem = null
    },
    onTabClick(index) {
      this.statusIndex = index
      this.statusFilter = this.statusOptions[index].value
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

.hero {
  border-radius: 24rpx;
  padding: 24rpx 20rpx;
  margin-bottom: 16rpx;
  background: linear-gradient(135deg, #10b981, #22c55e);
  box-shadow: 0 14rpx 32rpx rgba(16, 185, 129, 0.4);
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
  margin-bottom: 16rpx;
  padding: 4rpx 4rpx 0;
  display: flex;
  flex-direction: row;
  background-color: #ffffff;
  border-radius: 999rpx;
  box-shadow: 0 6rpx 18rpx rgba(15, 23, 42, 0.06);
}

.tab-item {
  flex: 1;
  padding: 12rpx 0;
  border-radius: 999rpx;
  align-items: center;
  justify-content: center;
  display: flex;
}

.tab-label {
  font-size: 24rpx;
  color: #6b7280;
}

.tab-item.active {
  background: linear-gradient(135deg, #10b981, #22c55e);
}

.tab-item.active .tab-label {
  color: #ffffff;
  font-weight: 600;
}

.list-scroll {
  height: calc(100vh - 260rpx);
}

.card {
  margin-bottom: 16rpx;
  padding: 18rpx 18rpx 10rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 10rpx 26rpx rgba(15, 23, 42, 0.08);
}

.card-header-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #111827;
  max-width: 68%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-top: 6rpx;
}

.card-row.small {
  font-size: 22rpx;
}

.label {
  color: #6b7280;
}

.value {
  flex: 1;
  text-align: right;
  color: #111827;
}

.type-tag {
  font-size: 22rpx;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background-color: rgba(16, 185, 129, 0.06);
  color: #059669;
}

.time-text {
  font-size: 22rpx;
  color: #6b7280;
}

.status-tag {
  font-size: 22rpx;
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

.status-danger {
  background-color: #fee2e2;
  border-color: #fecaca;
  color: #b91c1c;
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

.detail-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-color: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
}

.detail-panel {
  width: 100%;
  padding: 26rpx 24rpx 32rpx;
  border-top-left-radius: 24rpx;
  border-top-right-radius: 24rpx;
  background-color: #ffffff;
  box-shadow: 0 -18rpx 40rpx rgba(15, 23, 42, 0.26);
}

.detail-section {
  margin-top: 12rpx;
  padding: 16rpx 18rpx;
  border-radius: 18rpx;
  background-color: #f9fafb;
}

.detail-section + .detail-section {
  margin-top: 14rpx;
}

.section-title {
  font-size: 24rpx;
  color: #6b7280;
  margin-bottom: 8rpx;
}

.detail-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 12rpx;
}

.detail-tags {
  flex-direction: row;
  display: flex;
  margin-bottom: 12rpx;
}

.detail-row {
  margin-bottom: 12rpx;
  font-size: 24rpx;
}

.detail-row .label {
  min-width: 140rpx;
  color: #6b7280;
}

.detail-row .value {
  flex: 1;
  text-align: right;
  color: #111827;
  line-height: 1.5;
}

.detail-close {
  margin-top: 12rpx;
  width: 100%;
  padding: 16rpx 0;
  border-radius: 999rpx;
  background-color: #10b981;
  color: #ffffff;
  font-size: 26rpx;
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

.card-footer {
  margin-top: 10rpx;
  padding-top: 6rpx;
  border-top-width: 1rpx;
  border-top-style: solid;
  border-top-color: #f3f4f6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left {
  flex: 1;
  min-width: 0;
  margin-right: 12rpx;
  flex-direction: row;
  display: flex;
  align-items: center;
}

.reason-label {
  font-size: 22rpx;
  color: #6b7280;
}

.reason-text {
  font-size: 22rpx;
  color: #374151;
  margin-left: 6rpx;
}

.footer-right {
  flex-direction: row;
  display: flex;
  align-items: center;
}

.footer-tip {
  font-size: 22rpx;
  color: #9ca3af;
}

.audit-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-color: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 1100;
}

.audit-panel {
  width: 100%;
  padding: 22rpx 24rpx 28rpx;
  background-color: #ffffff;
  border-top-left-radius: 24rpx;
  border-top-right-radius: 24rpx;
  box-shadow: 0 -18rpx 40rpx rgba(15, 23, 42, 0.3);
}

.audit-header {
  margin-bottom: 14rpx;
}

.audit-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #111827;
  margin-bottom: 4rpx;
}

.audit-subtitle {
  font-size: 24rpx;
  color: #6b7280;
}

.audit-textarea {
  width: 100%;
  min-height: 140rpx;
  padding: 16rpx 18rpx;
  margin-top: 8rpx;
  border-radius: 16rpx;
  background-color: #f3f4f6;
  font-size: 26rpx;
  color: #111827;
  box-sizing: border-box;
}

.audit-actions {
  margin-top: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.btn.primary {
  width: 100%;
  padding: 18rpx 0;
  border-radius: 999rpx;
  background-color: #10b981;
  color: #ffffff;
  font-size: 28rpx;
}

.btn.ghost {
  margin-top: 10rpx;
  padding: 12rpx 0;
  background-color: transparent;
  color: #6b7280;
  border-width: 0;
  font-size: 24rpx;
}
</style>


