<template>
  <view class="auth-page">
    <!-- 顶部渐变头部，与登录保持一致 -->
    <view class="auth-header">
      <view class="header-title">校园失物招领</view>
      <view class="header-subtitle">创建账户，开始使用失物招领服务</view>
    </view>

    <!-- 悬浮白色卡片 -->
    <view class="auth-card-wrapper">
      <view class="auth-card">
        <view class="auth-title">注册</view>
        <view class="auth-subtitle">填写信息，完成账号创建</view>

        <view class="form-item">
          <text class="label">用户名</text>
          <input
            class="input"
            v-model="form.username"
            placeholder="请输入用户名"
          />
        </view>

        <view class="form-item">
          <text class="label">邮箱</text>
          <input
            class="input"
            v-model="form.email"
            placeholder="请输入邮箱"
          />
        </view>

        <view class="form-item">
          <text class="label">密码</text>
          <input
            class="input"
            v-model="form.password"
            password="true"
            placeholder="请输入密码（至少 6 位）"
          />
        </view>

        <button class="btn primary" :loading="loading" @tap="handleRegister">
          注册
        </button>

        <view class="footer-text">
          已有账号？
          <text class="link" @tap="goLogin">去登录</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import request from '../../common/request.js'

export default {
  data() {
    return {
      form: {
        username: '',
        email: '',
        password: ''
      },
      loading: false
    }
  },
  methods: {
    async handleRegister() {
      if (!this.form.username || !this.form.email || !this.form.password) {
        uni.showToast({ title: '请填写完整信息', icon: 'none' })
        return
      }
      if (this.form.password.length < 6) {
        uni.showToast({ title: '密码至少 6 位', icon: 'none' })
        return
      }
      this.loading = true
      try {
        await request.post('/user/add', this.form, {
          successMsg: '注册成功'
        })
        uni.showToast({ title: '注册成功，请登录', icon: 'success' })
        setTimeout(() => {
          this.goLogin()
        }, 800)
      } catch (e) {
        console.error('注册失败', e)
      } finally {
        this.loading = false
      }
    },
    goLogin() {
      uni.redirectTo({
        url: '/pages/auth/login'
      })
    }
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  padding: 80rpx 32rpx 40rpx;
  box-sizing: border-box;
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  display: flex;
  flex-direction: column;
}

.auth-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #ffffff;
}

.logo-circle {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  background-color: rgba(255, 255, 255, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.logo-text {
  font-size: 60rpx;
  font-weight: 700;
}

.header-title {
  margin-top: 20%;
  font-size: 60rpx;
  font-weight: 600;
  margin-bottom: 6rpx;
}

.header-subtitle {
  font-size: 24rpx;
  opacity: 0.9;
}

.auth-card-wrapper {
  flex: 1;
  margin-top: 40rpx;
}

.auth-card {
  background-color: #ffffff;
  border-radius: 28rpx;
  padding: 40rpx 32rpx 32rpx;
  box-shadow: 0 18rpx 40rpx rgba(15, 23, 42, 0.18);
}

.auth-title {
  font-size: 40rpx;
  font-weight: 700;
  color: #111827;
  margin-bottom: 10rpx;
}

.auth-subtitle {
  font-size: 26rpx;
  color: #6b7280;
  margin-bottom: 32rpx;
}

.form-item {
  margin-bottom: 24rpx;
}

.label {
  display: block;
  font-size: 24rpx;
  color: #4b5563;
  margin-bottom: 8rpx;
}

.input {
  background-color: rgba(249, 250, 251, 0.98);
  border-radius: 999rpx;
  padding: 18rpx 24rpx;
  font-size: 26rpx;
  border-width: 1rpx;
  border-style: solid;
  border-color: #e5e7eb;
}

.btn {
  margin-top: 8rpx;
  padding: 20rpx 24rpx;
  border-radius: 999rpx;
  font-size: 28rpx;
}

.btn.primary {
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  color: #ffffff;
  box-shadow: 0 14rpx 30rpx rgba(79, 70, 229, 0.45);
}

.footer-text {
  margin-top: 24rpx;
  text-align: center;
  font-size: 24rpx;
  color: #6b7280;
}

.link {
  color: #4f46e5;
}
</style>


