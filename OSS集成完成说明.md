# 阿里云OSS集成完成说明

## 已完成的工作

### 1. 后端配置 ✅

#### 1.1 更新配置文件
已将 `application.yml` 中的OSS配置更新为：
```yaml
aliyun:
  oss:
    endpoint: oss-cn-beijing.aliyuncs.com
    accessKeyId: LTAI5tASQfjYkmtBk2HNN2Ak
    accessKeySecret: GmcPWaFjhrWRTVjUx7DdL14PLygkCS
    bucketName: djjweb
    domain: # 如果有自定义域名，填写这里

file:
  storage:
    mode: oss # 已切换到OSS模式
```

#### 1.2 OSS服务类
- `OssConfig.java`: OSS配置类，自动创建OSS客户端
- `OssService.java`: OSS服务类，提供文件上传和删除功能
- `FileService.java`: 已修改为支持本地和OSS双模式

#### 1.3 文件上传流程
1. 前端上传文件到 `/file/upload/img`
2. 后端根据 `file.storage.mode` 配置选择存储方式
3. OSS模式：上传到阿里云，返回完整URL（如：`https://djjweb.oss-cn-beijing.aliyuncs.com/img/xxx.jpg`）
4. 本地模式：保存到本地，返回相对路径（如：`/img/xxx.jpg`）

### 2. 小程序端适配 ✅

#### 2.1 创建统一工具类
新增 `uniapp/common/imageUtils.js`，提供：
- `getImageUrl(url)`: 获取完整图片URL
- `getFirstImage(images)`: 从逗号分隔字符串获取第一张图片
- `getImageList(images)`: 转换为URL数组
- `previewImages(images, current)`: 预览图片
- `uploadImage(filePath, onSuccess, onFail)`: 上传图片

#### 2.2 全局方法注册
在 `main.js` 中注册全局方法：
```javascript
Vue.prototype.$getImageUrl = getImageUrl
Vue.prototype.$getFirstImage = getFirstImage
```

#### 2.3 修改的页面
所有涉及图片的页面已更新：
- ✅ `pages/lost/publish.vue` - 失物发布（上传）
- ✅ `pages/found/publish.vue` - 招领发布（上传）
- ✅ `pages/lost/index.vue` - 失物列表（显示）
- ✅ `pages/found/index.vue` - 招领列表（显示）
- ✅ `pages/lost/detail.vue` - 失物详情（显示）
- ✅ `pages/found/detail.vue` - 招领详情（显示）

### 3. 兼容性设计 ✅

#### 3.1 自动识别URL类型
```javascript
// OSS URL（完整路径）
https://djjweb.oss-cn-beijing.aliyuncs.com/img/1234567890.jpg

// 本地URL（相对路径）
/img/1234567890.jpg
```

工具类会自动判断：
- 如果以 `http://` 或 `https://` 开头，直接使用（OSS模式）
- 否则拼接后端地址 `http://localhost:1235/api` + 路径（本地模式）

#### 3.2 数据库存储
- OSS模式：存储完整URL
- 本地模式：存储相对路径
- 两种格式可以共存，小程序自动识别

## 使用说明

### 后端使用

#### 切换存储模式
修改 `application.yml`：
```yaml
file:
  storage:
    mode: oss  # oss=阿里云OSS, local=本地存储
```

#### OSS配置说明
```yaml
aliyun:
  oss:
    endpoint: oss-cn-beijing.aliyuncs.com  # OSS地域节点
    accessKeyId: 你的AccessKeyId           # 访问密钥ID
    accessKeySecret: 你的AccessKeySecret   # 访问密钥Secret
    bucketName: djjweb                     # Bucket名称
    domain:                                # 自定义域名（可选）
```

### 小程序使用

#### 1. 显示图片
```vue
<template>
  <!-- 方式1：使用全局方法 -->
  <image :src="$getImageUrl(item.imageUrl)"></image>
  
  <!-- 方式2：使用工具函数 -->
  <image :src="getFirstImage(item.images)"></image>
</template>

<script>
import { getImageUrl, getFirstImage } from '@/common/imageUtils.js'

export default {
  methods: {
    getFirstImage(images) {
      return getFirstImage(images)
    }
  }
}
</script>
```

#### 2. 上传图片
```javascript
import { uploadImage } from '@/common/imageUtils.js'

// 选择并上传图片
uni.chooseImage({
  count: 1,
  success: (res) => {
    const filePath = res.tempFilePaths[0]
    
    uploadImage(
      filePath,
      (serverPath) => {
        // 上传成功，serverPath 是服务器返回的路径
        console.log('上传成功:', serverPath)
        // OSS模式：https://djjweb.oss-cn-beijing.aliyuncs.com/img/xxx.jpg
        // 本地模式：/img/xxx.jpg
      },
      (error) => {
        // 上传失败
        console.error('上传失败:', error)
      }
    )
  }
})
```

#### 3. 预览图片
```javascript
import { previewImages } from '@/common/imageUtils.js'

// 预览逗号分隔的图片字符串
previewImages(item.images, 0) // 从第一张开始预览
```

## 测试验证

### 1. 后端测试

#### 测试OSS上传
```bash
# 使用Postman或其他工具
POST http://localhost:1235/api/file/upload/img
Content-Type: multipart/form-data
Header: token: {你的token}
Body: file=[选择图片文件]

# 预期返回（OSS模式）
{
  "code": "200",
  "data": "https://djjweb.oss-cn-beijing.aliyuncs.com/img/1234567890_abc123.jpg"
}
```

#### 验证配置
1. 启动Spring Boot应用
2. 查看启动日志，确认OSS配置加载成功
3. 访问 Swagger UI: http://localhost:1235/swagger-ui.html
4. 测试 `/file/upload/img` 接口

### 2. 小程序测试

#### 测试上传功能
1. 打开失物发布或招领发布页面
2. 点击添加图片
3. 选择图片上传
4. 查看上传成功后的URL格式
5. 确认图片能正常显示

#### 测试显示功能
1. 打开失物列表或招领列表
2. 确认列表中的图片能正常显示
3. 点击进入详情页
4. 确认详情页图片能正常显示
5. 点击图片预览功能

#### 测试兼容性
1. 数据库中同时存在OSS URL和本地路径
2. 确认两种格式都能正常显示
3. 切换后端存储模式，确认新上传的图片使用新模式

## 注意事项

### 1. OSS Bucket配置

#### 访问权限
建议设置为"公共读，私有写"：
1. 登录阿里云OSS控制台
2. 选择Bucket：djjweb
3. 权限管理 → Bucket授权策略
4. 设置为：公共读

#### CORS配置
如果小程序直接访问OSS，需要配置CORS：
1. OSS控制台 → 跨域设置
2. 添加规则：
   - 来源：*
   - 允许Methods：GET, HEAD
   - 允许Headers：*
   - 暴露Headers：ETag
   - 缓存时间：3600

### 2. 安全建议

#### AccessKey安全
- ⚠️ 不要将AccessKey提交到Git仓库
- ✅ 使用环境变量或配置中心管理
- ✅ 定期轮换AccessKey
- ✅ 使用子账号，设置最小权限

#### 生产环境
建议使用STS临时凭证：
```java
// 使用STS临时凭证（推荐）
@Bean
public OSS ossClient() {
    // 从STS服务获取临时凭证
    StsToken token = stsService.getToken();
    return new OSSClientBuilder().build(
        endpoint,
        token.getAccessKeyId(),
        token.getAccessKeySecret(),
        token.getSecurityToken()
    );
}
```

### 3. 成本控制

#### OSS费用
- 存储费用：按存储量计费
- 流量费用：按下载流量计费
- 请求费用：按API请求次数计费

#### 优化建议
1. 配置CDN加速，降低OSS流量费用
2. 设置生命周期规则，自动删除过期文件
3. 开启图片处理服务，自动压缩图片
4. 监控OSS使用量，设置费用告警

### 4. 性能优化

#### 图片压缩
上传前压缩图片：
```javascript
uni.chooseImage({
  count: 1,
  sizeType: ['compressed'], // 压缩图片
  success: (res) => {
    // 上传压缩后的图片
  }
})
```

#### CDN加速
配置自定义域名并绑定CDN：
```yaml
aliyun:
  oss:
    domain: https://cdn.yourdomain.com
```

## 故障排查

### 问题1：上传失败
**现象**：上传图片时提示"上传失败"

**排查步骤**：
1. 检查后端日志，查看具体错误信息
2. 验证OSS配置是否正确（endpoint、accessKeyId、accessKeySecret、bucketName）
3. 检查Bucket权限设置
4. 确认网络连接正常

### 问题2：图片无法显示
**现象**：列表或详情页图片不显示

**排查步骤**：
1. 检查返回的URL格式是否正确
2. 在浏览器中直接访问图片URL，确认可访问
3. 检查Bucket访问权限（需要公共读）
4. 查看小程序控制台是否有跨域错误

### 问题3：AccessKey错误
**现象**：启动时报错"InvalidAccessKeyId"

**解决方案**：
1. 确认AccessKeyId和AccessKeySecret正确
2. 检查AccessKey是否被禁用
3. 确认AccessKey有OSS访问权限

## 后续优化建议

### 短期优化
1. 添加图片大小和格式验证
2. 实现图片上传进度显示
3. 支持批量上传
4. 添加图片裁剪功能

### 长期优化
1. 集成CDN加速
2. 实现图片水印功能
3. 使用STS临时凭证
4. 添加图片审核功能
5. 实现图片定期清理任务

## 总结

✅ 后端已完全支持阿里云OSS存储
✅ 小程序端已完全适配OSS和本地双模式
✅ 所有图片功能（上传、显示、预览）都已更新
✅ 兼容本地存储和OSS存储两种模式
✅ 提供统一的工具类，便于维护

现在你可以：
1. 直接使用OSS存储（已配置为oss模式）
2. 随时切换回本地存储（修改配置为local）
3. 两种模式的数据可以共存

祝使用愉快！🎉
