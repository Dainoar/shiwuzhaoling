# AI功能快速实施指南

## 🚀 立即开始（3步）

### 第1步：数据库升级（5分钟）

```sql
-- 执行数据库升级脚本
source 数据库升级脚本-AI功能.sql;

-- 或者在MySQL客户端中执行
mysql -u root -p lost_found < 数据库升级脚本-AI功能.sql
```

**验证**：
```sql
-- 查看分类数据
SELECT * FROM item_category ORDER BY level, sort;

-- 应该看到一级分类6个，二级分类20+个
```

### 第2步：重启后端（1分钟）

```bash
cd springboot
mvn clean
mvn spring-boot:run
```

**验证**：
- 访问 http://localhost:1235/swagger-ui.html
- 查看"AI智能助手"接口组
- 应该看到4个AI接口

### 第3步：测试AI功能（2分钟）

使用Postman或curl测试：

```bash
# 测试AI分类推荐
curl -X POST http://localhost:1235/api/ai/suggest-category \
  -H "Content-Type: application/json" \
  -d '{"title":"iPhone 13","description":"黑色手机"}'

# 测试AI生成描述
curl -X POST http://localhost:1235/api/ai/generate-description \
  -H "Content-Type: application/json" \
  -d '{"title":"黑色钱包","category":"生活用品","place":"图书馆"}'
```

## ✅ 已完成的功能

### 后端功能
- ✅ 扩展物品分类（一级6个，二级20+个）
- ✅ AI图片识别接口（基础版）
- ✅ AI生成描述接口
- ✅ AI分类推荐接口
- ✅ 特征提取接口

### 数据库
- ✅ 支持二级分类
- ✅ 分类关键词字段
- ✅ AI识别日志表

### 配置
- ✅ AI功能开关
- ✅ 百度AI配置项（预留）

## 📋 前端集成（待实施）

### 小程序端修改

#### 1. 在发布页面添加AI按钮

在 `uniapp/pages/lost/publish.vue` 和 `uniapp/pages/found/publish.vue` 中：

**位置**：在"物品描述"表单项之后添加

```vue
<!-- AI功能区 -->
<view class="ai-section">
  <view class="ai-header">
    <text class="ai-icon">🤖</text>
    <text class="ai-title">AI 智能助手</text>
  </view>
  
  <view class="ai-buttons">
    <button 
      class="ai-btn" 
      @tap="aiRecognizeImage"
      :disabled="imageList.length === 0"
    >
      📷 AI智能识图
    </button>
    
    <button 
      class="ai-btn" 
      @tap="aiGenerateDescription"
      :disabled="!form.title"
    >
      ✍️ AI帮写描述
    </button>
  </view>
</view>
```

#### 2. 添加AI方法

```javascript
methods: {
  // AI智能识图
  async aiRecognizeImage() {
    if (this.imageList.length === 0) {
      uni.showToast({ title: '请先上传图片', icon: 'none' })
      return
    }
    
    uni.showLoading({ title: 'AI识别中...' })
    
    try {
      const result = await request.post('/ai/recognize-image', {
        imageUrl: this.imageList[0].path
      })
      
      uni.hideLoading()
      
      // 显示识别结果
      uni.showModal({
        title: 'AI识别完成',
        content: `识别为：${result.category}\n置信度：${result.confidence}%\n\n是否应用识别结果？`,
        success: (res) => {
          if (res.confirm) {
            // 应用分类
            if (result.categoryId) {
              this.form.categoryId = result.categoryId
              this.categoryLabel = result.category
            }
            // 应用标题
            if (result.suggestedTitle && !this.form.title) {
              this.form.title = result.suggestedTitle
            }
            // 应用描述
            if (result.suggestedDescription && !this.form.description) {
              this.form.description = result.suggestedDescription
            }
            uni.showToast({ title: '已应用AI识别结果', icon: 'success' })
          }
        }
      })
    } catch (e) {
      uni.hideLoading()
      console.error('AI识别失败', e)
      uni.showToast({ title: 'AI识别失败', icon: 'none' })
    }
  },
  
  // AI生成描述
  async aiGenerateDescription() {
    if (!this.form.title) {
      uni.showToast({ title: '请先输入物品标题', icon: 'none' })
      return
    }
    
    uni.showLoading({ title: 'AI生成中...' })
    
    try {
      const result = await request.post('/ai/generate-description', {
        title: this.form.title,
        category: this.categoryLabel,
        place: this.form.lostPlace || this.form.foundPlace
      })
      
      uni.hideLoading()
      
      if (result.descriptions && result.descriptions.length > 0) {
        // 显示描述选项
        uni.showActionSheet({
          itemList: result.descriptions,
          success: (res) => {
            this.form.description = result.descriptions[res.tapIndex]
            uni.showToast({ title: '已应用描述', icon: 'success' })
          }
        })
      }
    } catch (e) {
      uni.hideLoading()
      console.error('AI生成失败', e)
      uni.showToast({ title: 'AI生成失败', icon: 'none' })
    }
  }
}
```

#### 3. 添加样式

```css
.ai-section {
  margin: 20rpx 0;
  padding: 20rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
}

.ai-header {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.ai-icon {
  font-size: 32rpx;
  margin-right: 8rpx;
}

.ai-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #ffffff;
}

.ai-buttons {
  display: flex;
  gap: 12rpx;
}

.ai-btn {
  flex: 1;
  padding: 16rpx;
  background-color: rgba(255, 255, 255, 0.9);
  color: #667eea;
  border-radius: 12rpx;
  font-size: 24rpx;
  font-weight: 600;
}

.ai-btn[disabled] {
  opacity: 0.5;
}
```

## 🎯 功能演示

### 场景1：发布失物信息

1. 用户上传手机照片
2. 点击"AI智能识图"
3. AI识别为"电子产品 - 手机"，置信度85%
4. 用户点击"应用"
5. 自动填充分类和基础描述

### 场景2：生成描述

1. 用户输入标题"黑色钱包"
2. 选择分类"生活用品"
3. 输入地点"图书馆"
4. 点击"AI帮写描述"
5. AI生成3个描述选项
6. 用户选择一个应用

### 场景3：智能分类

1. 用户输入"iPhone 13 Pro Max"
2. 系统自动推荐"电子产品 - 手机"
3. 置信度90%

## 📊 当前实现状态

### ✅ 已实现（基础版）
- 关键词匹配分类推荐
- 模板化描述生成
- 特征提取
- 完整的API接口

### 🔄 待升级（高级版）
- 集成百度AI图像识别
- 集成GPT文本生成
- 机器学习模型训练
- 识别准确率优化

## 💡 优化建议

### 短期优化
1. ✅ 完善分类关键词库
2. ✅ 优化描述模板
3. ✅ 添加更多物品特征
4. ✅ 改进匹配算法

### 中期优化
1. 📈 集成百度AI（免费额度充足）
2. 📈 添加图片质量检测
3. 📈 实现相似物品推荐
4. 📈 添加OCR文字识别

### 长期优化
1. 🚀 训练自定义模型
2. 🚀 实现智能匹配失物和招领
3. 🚀 添加图片去重功能
4. 🚀 实现多模态AI识别

## 🔧 故障排查

### 问题1：AI接口404
**原因**：后端未重启或接口路径错误
**解决**：重启后端，检查路径是否为 `/api/ai/xxx`

### 问题2：分类推荐不准确
**原因**：关键词库不完善
**解决**：更新数据库中的keywords字段

### 问题3：描述生成失败
**原因**：标题为空或格式错误
**解决**：确保传入有效的标题参数

## 📚 相关文档

- `AI功能集成方案.md` - 完整的技术方案
- `数据库升级脚本-AI功能.sql` - 数据库升级脚本
- API文档：http://localhost:1235/swagger-ui.html

## 🎉 下一步

1. ✅ 执行数据库升级
2. ✅ 重启后端服务
3. ✅ 测试AI接口
4. ⏳ 集成到小程序前端
5. ⏳ 用户测试和反馈
6. ⏳ 集成真实AI服务（可选）

---

**版本**: v1.0  
**状态**: 基础版已完成，可立即使用  
**升级路径**: 基础版 → 百度AI版 → GPT高级版
