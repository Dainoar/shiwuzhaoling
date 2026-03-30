# 阿里云OSS集成说明

## 已完成的修改

### 1. 密码安全修复
- 在 `User` 实体类中添加了 `@JsonProperty(access = JsonProperty.Access.WRITE_ONLY)` 注解
- 确保密码字段只能写入，不会在API响应中返回
- `/api/user/current` 接口现在不会返回用户密码

### 2. 阿里云OSS集成

#### 2.1 添加依赖
在 `pom.xml` 中添加了阿里云OSS SDK依赖：
```xml
<dependency>
    <groupId>com.aliyun.oss</groupId>
    <artifactId>aliyun-sdk-oss</artifactId>
    <version>3.17.4</version>
</dependency>
```

#### 2.2 配置文件
在 `application.properties` 中添加了OSS配置项：
```properties
# 阿里云OSS配置
aliyun.oss.endpoint=your-endpoint
aliyun.oss.accessKeyId=your-access-key-id
aliyun.oss.accessKeySecret=your-access-key-secret
aliyun.oss.bucketName=your-bucket-name
aliyun.oss.domain=
# 文件存储模式：local-本地存储，oss-阿里云OSS
file.storage.mode=local
```

#### 2.3 新增文件
- `OssConfig.java`: OSS配置类，负责创建OSS客户端
- `OssService.java`: OSS服务类，提供文件上传和删除功能

#### 2.4 修改文件
- `FileService.java`: 支持本地和OSS两种存储模式的动态切换
- `User.java`: 添加密码保护注解

## 使用说明

### 配置阿里云OSS

1. 登录阿里云控制台，开通OSS服务
2. 创建Bucket（存储空间）
3. 获取以下信息：
   - **endpoint**: 地域节点（如：oss-cn-hangzhou.aliyuncs.com）
   - **accessKeyId**: 访问密钥ID
   - **accessKeySecret**: 访问密钥Secret
   - **bucketName**: Bucket名称

4. 修改 `application.properties` 配置：
```properties
aliyun.oss.endpoint=oss-cn-hangzhou.aliyuncs.com
aliyun.oss.accessKeyId=你的AccessKeyId
aliyun.oss.accessKeySecret=你的AccessKeySecret
aliyun.oss.bucketName=你的Bucket名称
# 如果配置了自定义域名，填写这里
aliyun.oss.domain=https://your-custom-domain.com
# 切换到OSS模式
file.storage.mode=oss
```

### 切换存储模式

通过修改 `file.storage.mode` 配置项：
- `local`: 使用本地文件存储（默认）
- `oss`: 使用阿里云OSS存储

### 功能特性

1. **自动切换**: 根据配置自动选择本地或OSS存储
2. **统一接口**: 前端无需修改，API接口保持不变
3. **文件管理**: 支持上传、删除操作
4. **唯一文件名**: 使用时间戳+UUID生成唯一文件名，避免冲突
5. **自定义域名**: 支持配置自定义域名访问OSS文件

### 注意事项

1. **安全性**: 
   - 不要将AccessKey提交到代码仓库
   - 建议使用环境变量或配置中心管理敏感信息
   - 可以使用STS临时凭证提高安全性

2. **Bucket权限**: 
   - 建议设置为私有读写，通过签名URL访问
   - 或设置为公共读，私有写

3. **跨域配置**: 
   - 如果前端直接访问OSS，需要在OSS控制台配置CORS规则

4. **费用**: 
   - OSS按存储量和流量计费，注意控制成本
   - 可以设置生命周期规则自动删除过期文件

## 小程序端修改建议

小程序端无需修改上传逻辑，只需确保：
1. 上传接口路径正确：`/file/upload/img`
2. 接收返回的文件URL并保存到数据库
3. 显示图片时直接使用返回的URL（支持本地路径和OSS URL）

## 测试步骤

1. 保持 `file.storage.mode=local`，测试本地存储功能
2. 配置OSS参数，修改 `file.storage.mode=oss`
3. 重启应用
4. 测试文件上传，检查文件是否上传到OSS
5. 测试文件删除功能
6. 验证 `/api/user/current` 接口不返回密码字段

## 环境变量配置（推荐）

为了安全，建议使用环境变量：
```properties
aliyun.oss.endpoint=${OSS_ENDPOINT:oss-cn-hangzhou.aliyuncs.com}
aliyun.oss.accessKeyId=${OSS_ACCESS_KEY_ID:}
aliyun.oss.accessKeySecret=${OSS_ACCESS_KEY_SECRET:}
aliyun.oss.bucketName=${OSS_BUCKET_NAME:}
aliyun.oss.domain=${OSS_DOMAIN:}
file.storage.mode=${FILE_STORAGE_MODE:local}
```

然后在启动时设置环境变量或使用IDE的环境变量配置。
