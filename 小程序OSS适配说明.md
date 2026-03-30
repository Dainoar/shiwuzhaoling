# 小程序端OSS适配说明

## 概述
后端已支持本地存储和阿里云OSS两种模式，小程序端无需大改，只需注意以下几点。

## 无需修改的部分

1. **上传接口**: 保持不变，继续使用 `/file/upload/img`
2. **上传逻辑**: uni.uploadFile() 的使用方式不变
3. **数据库存储**: 继续存储后端返回的URL字符串

## 需要注意的变化

### 1. 返回的URL格式变化

**本地存储模式** (file.storage.mode=local):
```
/img/1747189926597.jpg
```

**OSS存储模式** (file.storage.mode=oss):
```
https://your-bucket.oss-cn-hangzhou.aliyuncs.com/img/1747189926597_a1b2c3d4.jpg
```

### 2. 图片显示适配

小程序中显示图片时，需要处理两种URL格式：

```vue
<template>
  <image :src="getImageUrl(item.imageUrl)" mode="aspectFill"></image>
</template>

<script>
export default {
  methods: {
    // 获取完整的图片URL
    getImageUrl(url) {
      if (!url) return '';
      
      // 如果是完整的HTTP/HTTPS URL，直接返回（OSS模式）
      if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
      }
      
      // 如果是相对路径，拼接后端地址（本地模式）
      return this.$baseUrl + url;
    }
  }
}
</script>
```

### 3. 文件上传示例

```javascript
// 上传图片
uploadImage() {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      const tempFilePath = res.tempFilePaths[0];
      
      uni.uploadFile({
        url: this.$baseUrl + '/file/upload/img',
        filePath: tempFilePath,
        name: 'file',
        header: {
          'Authorization': 'Bearer ' + uni.getStorageSync('token')
        },
        success: (uploadRes) => {
          const data = JSON.parse(uploadRes.data);
          if (data.code === '200') {
            // data.data 就是图片URL
            // OSS模式：https://bucket.oss-cn-hangzhou.aliyuncs.com/img/xxx.jpg
            // 本地模式：/img/xxx.jpg
            this.imageUrl = data.data;
            console.log('上传成功，URL:', this.imageUrl);
          }
        }
      });
    }
  });
}
```

### 4. 创建通用工具函数

建议在 `common/utils.js` 中创建统一的图片URL处理函数：

```javascript
// common/utils.js
export default {
  // 获取完整图片URL
  getFullImageUrl(url) {
    if (!url) return '';
    
    // 已经是完整URL（OSS模式）
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    
    // 相对路径（本地模式），拼接后端地址
    const baseUrl = 'http://localhost:1235'; // 或从配置文件读取
    return baseUrl + url;
  },
  
  // 批量处理图片URL数组
  processImageUrls(urls) {
    if (!urls || !Array.isArray(urls)) return [];
    return urls.map(url => this.getFullImageUrl(url));
  }
}
```

使用方式：
```javascript
import utils from '@/common/utils.js';

// 单个图片
const fullUrl = utils.getFullImageUrl(item.imageUrl);

// 多个图片
const fullUrls = utils.processImageUrls(item.images);
```

### 5. 全局混入（推荐）

在 `main.js` 中添加全局方法：

```javascript
// main.js
import Vue from 'vue';

// 全局方法：获取完整图片URL
Vue.prototype.$getImageUrl = function(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  return this.$baseUrl + url;
};
```

然后在任何组件中直接使用：
```vue
<image :src="$getImageUrl(item.imageUrl)"></image>
```

## 测试建议

1. **本地模式测试**:
   - 确保 `file.storage.mode=local`
   - 测试上传、显示、删除功能
   
2. **OSS模式测试**:
   - 配置OSS参数
   - 修改 `file.storage.mode=oss`
   - 重启后端服务
   - 测试上传、显示、删除功能
   
3. **兼容性测试**:
   - 数据库中同时存在本地路径和OSS URL
   - 确保两种格式都能正常显示

## 注意事项

1. **跨域问题**: 如果OSS Bucket设置为私有，需要配置CORS规则
2. **图片预览**: uni.previewImage() 可以直接使用OSS URL
3. **缓存**: OSS图片建议配置CDN加速，提升加载速度
4. **安全**: 敏感图片建议使用OSS签名URL，设置过期时间

## OSS Bucket CORS配置

如果小程序直接访问OSS图片，需要在OSS控制台配置CORS：

```
来源: *
允许Methods: GET, HEAD
允许Headers: *
暴露Headers: ETag
缓存时间: 3600
```

## 完整示例

```vue
<!-- pages/found/detail.vue -->
<template>
  <view>
    <!-- 单张图片 -->
    <image 
      :src="$getImageUrl(item.imageUrl)" 
      mode="aspectFill"
      @click="previewImage(item.imageUrl)"
    ></image>
    
    <!-- 多张图片 -->
    <view class="image-list">
      <image 
        v-for="(img, index) in item.images" 
        :key="index"
        :src="$getImageUrl(img)" 
        mode="aspectFill"
        @click="previewImages(item.images, index)"
      ></image>
    </view>
  </view>
</template>

<script>
export default {
  methods: {
    // 预览单张图片
    previewImage(url) {
      uni.previewImage({
        urls: [this.$getImageUrl(url)],
        current: 0
      });
    },
    
    // 预览多张图片
    previewImages(urls, current) {
      const fullUrls = urls.map(url => this.$getImageUrl(url));
      uni.previewImage({
        urls: fullUrls,
        current: current
      });
    }
  }
}
</script>
```

## 总结

小程序端的改动非常小，主要是：
1. 添加一个 `$getImageUrl()` 全局方法处理URL
2. 所有显示图片的地方使用这个方法包装URL
3. 其他逻辑保持不变

这样就能同时兼容本地存储和OSS存储两种模式。
