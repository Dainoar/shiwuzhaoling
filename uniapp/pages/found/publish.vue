<template>
  <view class="publish-page">
    <!-- 顶部渐变头图 -->
    <view class="hero hero-found">
      <view class="hero-title">
        {{ isEdit ? '编辑招领信息' : '发布招领信息' }}
      </view>
      <view class="hero-subtitle">
        {{ isEdit ? '修改已发布的招领信息' : '请描述拾到地点和物品特征，方便失主认领' }}
      </view>
    </view>

    <!-- 表单卡片 -->
    <view class="card">
      <!-- 基本信息 -->
      <view class="section-title">基本信息</view>

      <view class="form-item">
        <text class="label">物品标题</text>
        <input
          class="input"
          v-model="form.title"
          placeholder="例如：捡到一部手机"
          maxlength="50"
        />
      </view>

      <view class="form-item">
        <text class="label">物品分类</text>
        <picker
          mode="selector"
          :range="categoryList"
          range-key="name"
          @change="onCategoryChange"
        >
          <view class="input picker-text">
            {{ categoryLabel || '请选择物品分类' }}
          </view>
        </picker>
      </view>

      <view class="form-item">
        <text class="label">拾取地点</text>
        <input
          class="input"
          v-model="form.foundPlace"
          placeholder="例如：教学楼 A 栋门口"
          maxlength="100"
        />
      </view>

      <view class="form-item row-2">
        <view class="half">
          <text class="label">拾取日期</text>
          <picker mode="date" :value="foundDate" @change="onDateChange">
            <view class="input picker-text">
              {{ foundDate || '选择日期' }}
            </view>
          </picker>
        </view>
        <view class="half">
          <text class="label">大致时间</text>
          <picker mode="time" :value="foundTime" @change="onTimeChange">
            <view class="input picker-text">
              {{ foundTime || '选择时间' }}
            </view>
          </picker>
        </view>
      </view>

      <!-- 描述 -->
      <view class="form-item">
        <text class="label">详细描述</text>
        <textarea
          class="textarea"
          v-model="form.description"
          placeholder="请描述物品外观、特征、拾取过程等，便于失主确认"
          maxlength="500"
        />
        <view class="tips">{{ (form.description || '').length }}/500</view>
      </view>

      <!-- 图片上传 -->
      <view class="form-item">
        <text class="label">物品图片（最多 5 张）</text>
        <view class="image-grid">
          <view
            v-for="(img, index) in imageList"
            :key="index"
            class="image-item"
          >
            <image
              class="image-thumb"
              :src="img.url"
              mode="aspectFill"
              @tap="previewImage(index)"
            />
            <view class="image-remove" @tap.stop="removeImage(index)">✕</view>
          </view>

          <view
            v-if="imageList.length < 5"
            class="image-add"
            @tap="chooseImage"
          >
            <text class="image-add-plus">＋</text>
          </view>
        </view>
        <view class="tips">支持 jpg / png，每张不超过 2MB</view>
      </view>

      <!-- 联系方式 -->
      <view class="section-title">联系方式</view>

      <view class="form-item">
        <text class="label">联系人</text>
        <input
          class="input"
          v-model="form.contactName"
          placeholder="请输入联系人姓名"
        />
      </view>

      <view class="form-item">
        <text class="label">联系电话</text>
        <input
          class="input"
          v-model="form.contactPhone"
          placeholder="请输入手机号"
          type="number"
          maxlength="11"
        />
      </view>

      <!-- 底部按钮 -->
      <button class="submit-btn found" @tap="submit" :disabled="submitting">
        {{
          submitting
            ? (isEdit ? '保存中…' : '发布中…')
            : (isEdit ? '保存修改' : '发布招领信息')
        }}
      </button>
    </view>
  </view>
</template>

<script>
import request from '../../common/request.js'
import { isLoggedIn, getUserInfo } from '../../common/auth.js'
import { getImageUrl, uploadImage } from '../../common/imageUtils.js'

export default {
  data() {
    return {
      isEdit: false,
      itemId: null,
      originalItem: null,
      form: {
        title: '',
        categoryId: '',
        foundPlace: '',
        foundTime: '',
        description: '',
        images: '',
        contactName: '',
        contactPhone: ''
      },
      foundDate: '',
      foundTime: '',
      categoryList: [],
      categoryLabel: '',
      imageList: [], // { url, path }
      submitting: false
    }
  },
  onLoad(options) {
    if (!isLoggedIn()) {
      uni.navigateTo({
        url:
          '/pages/auth/login?redirect=' +
          encodeURIComponent('/pages/found/publish')
      })
      return
    }
    if (options && options.id) {
      this.isEdit = true
      this.itemId = options.id
    }
    this.initContact()
    this.fetchCategories().then(() => {
      if (this.isEdit && this.itemId) {
        this.loadDetail()
      }
    })
  },
  methods: {
    initContact() {
      const user = getUserInfo()
      if (user) {
        this.form.contactName = user.name || user.username || ''
        this.form.contactPhone = user.phone || ''
      }
    },
    async fetchCategories() {
      try {
        await request.get(
          '/category/list',
          {},
          {
            showDefaultMsg: false,
            onSuccess: (data) => {
              this.categoryList = data || []
              if (this.isEdit && this.originalItem && this.originalItem.categoryId) {
                const found = this.categoryList.find(
                  (c) => c.id === this.originalItem.categoryId
                )
                if (found) {
                  this.categoryLabel = found.name
                }
              }
            }
          }
        )
      } catch (e) {
        console.error('获取分类失败', e)
      }
    },
    async loadDetail() {
      try {
        const data = await request.get(
          `/found-item/${this.itemId}`,
          {},
          { showDefaultMsg: false }
        )
        if (!data) return
        this.originalItem = data
        this.form.title = data.title || ''
        this.form.categoryId = data.categoryId || ''
        this.form.foundPlace = data.foundPlace || ''
        this.form.description = data.description || ''
        this.form.contactName = data.contactName || this.form.contactName
        this.form.contactPhone = data.contactPhone || this.form.contactPhone

        if (data.foundTime) {
          const str = String(data.foundTime).replace('T', ' ')
          const parts = str.split(' ')
          this.foundDate = parts[0] || ''
          const timePart = (parts[1] || '').slice(0, 5)
          this.foundTime = timePart
        }

        // 使用统一的图片URL处理
        const images = (data.images || '')
          .split(',')
          .filter(Boolean)
          .map((p) => ({
            url: getImageUrl(p),
            path: p
          }))
        this.imageList = images

        if (this.categoryList && this.categoryList.length && data.categoryId) {
          const found = this.categoryList.find((c) => c.id === data.categoryId)
          if (found) {
            this.categoryLabel = found.name
          }
        } else if (data.categoryName) {
          this.categoryLabel = data.categoryName
        }
      } catch (e) {
        console.error('加载招领详情失败', e)
      }
    },
    onCategoryChange(e) {
      const idx = Number(e.detail.value || 0)
      const item = this.categoryList[idx]
      if (item) {
        this.form.categoryId = item.id
        this.categoryLabel = item.name
      }
    },
    onDateChange(e) {
      this.foundDate = e.detail.value
    },
    onTimeChange(e) {
      this.foundTime = e.detail.value
    },
    chooseImage() {
      const remain = 5 - this.imageList.length
      if (remain <= 0) return
      uni.chooseImage({
        count: remain,
        sizeType: ['compressed'],
        success: (res) => {
          ;(res.tempFiles || []).forEach((file, index) => {
            if (file.size / 1024 / 1024 > 2) {
              uni.showToast({ title: '图片不能超过2MB', icon: 'none' })
              return
            }
            const path = res.tempFilePaths[index]
            this.uploadImageFile(path)
          })
        }
      })
    },
    uploadImageFile(filePath) {
      uploadImage(
        filePath,
        (serverPath) => {
          // serverPath 可能是相对路径或OSS完整URL
          this.imageList.push({
            url: getImageUrl(serverPath),
            path: serverPath
          })
        },
        (error) => {
          console.error('上传失败', error)
        }
      )
    },
    removeImage(index) {
      this.imageList.splice(index, 1)
    },
    previewImage(index) {
      const urls = this.imageList.map((i) => i.url)
      uni.previewImage({
        current: urls[index],
        urls
      })
    },
    validate() {
      if (!this.form.title) {
        uni.showToast({ title: '请输入物品标题', icon: 'none' }); return false
      }
      if (!this.form.categoryId) {
        uni.showToast({ title: '请选择分类', icon: 'none' }); return false
      }
      if (!this.form.foundPlace) {
        uni.showToast({ title: '请输入拾取地点', icon: 'none' }); return false
      }
      if (!this.foundDate || !this.foundTime) {
        uni.showToast({ title: '请选择拾取日期和时间', icon: 'none' }); return false
      }
      if (!this.form.description || this.form.description.length < 10) {
        uni.showToast({ title: '请至少填写10个字的描述', icon: 'none' }); return false
      }
      if (!this.form.contactName) {
        uni.showToast({ title: '请输入联系人', icon: 'none' }); return false
      }
      if (!this.form.contactPhone) {
        uni.showToast({ title: '请输入联系电话', icon: 'none' }); return false
      }
      return true
    },
    async submit() {
      if (this.submitting) return
      if (!this.validate()) return

      this.submitting = true
      try {
        const user = getUserInfo()
        const images = this.imageList.map((i) => i.path).join(',')
        const foundTimeStr = `${this.foundDate} ${this.foundTime}:00`

        const payload = {
          title: this.form.title,
          categoryId: this.form.categoryId,
          foundPlace: this.form.foundPlace,
          foundTime: foundTimeStr,
          description: this.form.description,
          images,
          contactName: this.form.contactName,
          contactPhone: this.form.contactPhone,
          userId: user && user.id
        }

        if (this.isEdit && this.itemId) {
          payload.id = this.itemId
          payload.status =
            this.originalItem && typeof this.originalItem.status === 'number'
              ? this.originalItem.status
              : 0

          await request.put('/found-item', payload, {
            successMsg: '保存成功'
          })

          uni.showToast({ title: '已保存修改', icon: 'success' })
          setTimeout(() => {
            uni.navigateBack({ delta: 1 })
          }, 500)
        } else {
          payload.status = 0
          await request.post('/found-item', payload)

          uni.showModal({
            title: '发布成功',
            content: '招领信息已发布，是否返回列表？',
            confirmText: '返回列表',
            cancelText: '继续发布',
            success: (res) => {
              if (res.confirm) {
                uni.navigateBack({ delta: 1 })
              } else {
                this.reset()
              }
            }
          })
        }
      } catch (e) {
        console.error(this.isEdit ? '保存招领信息失败' : '发布招领信息失败', e)
      } finally {
        this.submitting = false
      }
    },
    reset() {
      this.form.title = ''
      this.form.categoryId = ''
      this.form.foundPlace = ''
      this.form.description = ''
      this.foundDate = ''
      this.foundTime = ''
      this.imageList = []
      this.categoryLabel = ''
      this.initContact()
    }
  }
}
</script>

<style scoped>
.publish-page {
  padding: 24rpx;
  box-sizing: border-box;
  min-height: 100vh;
  background-color: #f3f4f6;
}

.hero {
  border-radius: 24rpx;
  padding: 28rpx 24rpx;
  box-shadow: 0 16rpx 40rpx rgba(16, 185, 129, 0.35);
  margin-bottom: 24rpx;
}

.hero-found {
  background: linear-gradient(135deg, #10b981, #22c55e);
}

.hero-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 8rpx;
}

.hero-subtitle {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.9);
}

.card {
  background-color: #ffffff;
  border-radius: 24rpx;
  padding: 24rpx 24rpx 32rpx;
  box-shadow: 0 12rpx 30rpx rgba(15, 23, 42, 0.06);
}

.section-title {
  margin-bottom: 12rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: #111827;
}

.form-item {
  margin-bottom: 20rpx;
}

.label {
  display: block;
  font-size: 24rpx;
  color: #6b7280;
  margin-bottom: 6rpx;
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

.textarea {
  width: 100%;
  min-height: 160rpx;
  padding: 14rpx 18rpx;
  border-radius: 24rpx;
  background-color: #f9fafb;
  font-size: 26rpx;
  line-height: 1.6;
}

.tips {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #9ca3af;
}

.row-2 {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
}

.half {
  width: 48%;
}

.image-grid {
  display: flex;
  flex-wrap: wrap;
  margin-top: 8rpx;
}

.image-item,
.image-add {
  width: 160rpx;
  height: 160rpx;
  border-radius: 24rpx;
  background-color: #f3f4f6;
  margin-right: 16rpx;
  margin-bottom: 16rpx;
  position: relative;
  overflow: hidden;
}

.image-thumb {
  width: 100%;
  height: 100%;
}

.image-remove {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 36rpx;
  height: 36rpx;
  border-radius: 999rpx;
  background-color: rgba(0, 0, 0, 0.55);
  color: #ffffff;
  font-size: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-add {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx dashed #6ee7b7;
}

.image-add-plus {
  font-size: 48rpx;
  color: #10b981;
}

.submit-btn {
  margin-top: 16rpx;
  width: 100%;
  padding: 20rpx 0;
  border-radius: 999rpx;
  background-color: #10b981;
  color: #ffffff;
  font-size: 28rpx;
}
</style>