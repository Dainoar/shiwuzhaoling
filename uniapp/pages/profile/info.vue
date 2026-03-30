<template>
  <view class="page">
    <view class="hero" v-if="user">
      <view class="hero-name">{{ user.name || user.username }}</view>
      <view class="hero-phone">{{ user.phone || '未填写手机号' }}</view>
    </view>

    <view class="card" v-if="user">
      <view class="form-row">
        <text class="label">用户名</text>
        <text class="readonly">{{ user.username }}</text>
      </view>
      <view class="form-row">
        <text class="label">姓名</text>
        <input
          class="input"
          v-model="form.name"
          placeholder="请输入姓名"
        />
      </view>
      <view class="form-row">
        <text class="label">邮箱</text>
        <input
          class="input"
          v-model="form.email"
          placeholder="请输入邮箱"
        />
      </view>
      <view class="form-row">
        <text class="label">手机号</text>
        <input
          class="input"
          v-model="form.phone"
          placeholder="请输入手机号"
        />
      </view>
      <view class="form-row">
        <text class="label">性别</text>
        <picker
          mode="selector"
          :range="sexOptions"
          range-key="label"
          @change="onSexChange"
        >
          <view class="input picker-text">
            {{ form.sex || '请选择性别' }}
          </view>
        </picker>
      </view>

      <button class="save-btn" @tap="saveProfile">保存</button>
    </view>

    <view v-else class="empty-text">正在加载...</view>
  </view>
</template>

<script>
import request from '../../common/request.js'
import { isLoggedIn } from '../../common/auth.js'

export default {
  data() {
    return {
      user: null,
      form: {
        name: '',
        email: '',
        phone: '',
        sex: ''
      },
      sexOptions: [
        { label: '男', value: '男' },
        { label: '女', value: '女' }
      ]
    }
  },
  onLoad() {
    if (!isLoggedIn()) {
      uni.navigateTo({
        url: '/pages/auth/login?redirect=' + encodeURIComponent('/pages/profile/info')
      })
      return
    }
    this.fetchUser()
  },
  methods: {
    async fetchUser() {
      try {
        const data = await request.get('/user/current', {}, { showDefaultMsg: false })
        this.user = data
        this.form.name = data.name || ''
        this.form.email = data.email || ''
        this.form.phone = data.phone || ''
        this.form.sex = data.sex || ''
      } catch (e) {
        console.error('获取用户信息失败', e)
      }
    },
    onSexChange(e) {
      const idx = Number(e.detail.value || 0)
      this.form.sex = this.sexOptions[idx].value
    },
    async saveProfile() {
      if (!this.user) return
      try {
        await request.put(`/user/${this.user.id}`, {
          name: this.form.name,
          email: this.form.email,
          phone: this.form.phone,
          sex: this.form.sex
        }, {
          successMsg: '个人信息已更新'
        })
        uni.showToast({ title: '已保存', icon: 'success' })
        setTimeout(() => {
          uni.navigateBack()
        }, 500)
      } catch (e) {
        console.error('保存个人信息失败', e)
      }
    }
  }
}
</script>

<style scoped>
.page {
  padding: 24rpx;
  box-sizing: border-box;
  min-height: 100vh;
  background-color: #f3f4f6;
}

.hero {
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  border-radius: 24rpx;
  padding: 28rpx 24rpx;
  color: #ffffff;
  margin-bottom: 24rpx;
}

.hero-name {
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 4rpx;
}

.hero-phone {
  font-size: 24rpx;
  opacity: 0.9;
}

.card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx 24rpx 16rpx;
  box-shadow: 0 12rpx 30rpx rgba(15, 23, 42, 0.06);
}

.form-row {
  margin-bottom: 18rpx;
}

.label {
  font-size: 24rpx;
  color: #6b7280;
  margin-bottom: 6rpx;
  display: block;
}

.input {
  padding: 14rpx 18rpx;
  border-radius: 999rpx;
  background-color: #f9fafb;
  font-size: 26rpx;
}

.picker-text {
  color: #111827;
}

.readonly {
  font-size: 26rpx;
  color: #6b7280;
}

.save-btn {
  margin-top: 10rpx;
  width: 100%;
  padding: 20rpx 0;
  border-radius: 999rpx;
  background-color: #4f46e5;
  color: #ffffff;
  font-size: 28rpx;
}

.empty-text {
  font-size: 24rpx;
  color: #6b7280;
  text-align: center;
  margin-top: 80rpx;
}
</style>


