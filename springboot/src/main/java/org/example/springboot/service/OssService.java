package org.example.springboot.service;

import com.aliyun.oss.OSS;
import com.aliyun.oss.model.PutObjectRequest;
import com.aliyun.oss.model.PutObjectResult;
import org.example.springboot.config.OssConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;

@Service
public class OssService {
    
    private static final Logger LOGGER = LoggerFactory.getLogger(OssService.class);
    
    @Autowired
    private OSS ossClient;
    
    @Autowired
    private OssConfig ossConfig;
    
    /**
     * 上传文件到OSS
     * @param file 文件
     * @param folder 文件夹路径（如：img、video等）
     * @return 文件访问URL
     */
    public String uploadFile(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            LOGGER.error("上传文件为空");
            return null;
        }
        
        try {
            String originalFilename = file.getOriginalFilename();
            if (originalFilename == null) {
                LOGGER.error("文件名为空");
                return null;
            }
            
            // 获取文件扩展名
            String extension = "";
            int dotIndex = originalFilename.lastIndexOf('.');
            if (dotIndex > 0) {
                extension = originalFilename.substring(dotIndex);
            }
            
            // 生成唯一文件名：时间戳 + UUID
            String fileName = System.currentTimeMillis() + "_" + UUID.randomUUID().toString().substring(0, 8) + extension;
            
            // 构建OSS对象路径：folder/fileName
            String objectName = folder + "/" + fileName;
            
            // 上传文件流
            InputStream inputStream = file.getInputStream();
            PutObjectRequest putObjectRequest = new PutObjectRequest(
                ossConfig.getBucketName(), 
                objectName, 
                inputStream
            );
            
            PutObjectResult result = ossClient.putObject(putObjectRequest);
            
            // 关闭流
            inputStream.close();
            
            // 返回文件访问URL
            String fileUrl;
            if (ossConfig.getDomain() != null && !ossConfig.getDomain().isEmpty()) {
                // 使用自定义域名
                fileUrl = ossConfig.getDomain() + "/" + objectName;
            } else {
                // 使用OSS默认域名
                fileUrl = "https://" + ossConfig.getBucketName() + "." + ossConfig.getEndpoint() + "/" + objectName;
            }
            
            LOGGER.info("文件上传成功，URL: {}", fileUrl);
            return fileUrl;
            
        } catch (IOException e) {
            LOGGER.error("文件上传失败", e);
            return null;
        }
    }
    
    /**
     * 删除OSS文件
     * @param fileUrl 文件URL
     * @return 是否删除成功
     */
    public boolean deleteFile(String fileUrl) {
        try {
            if (fileUrl == null || fileUrl.isEmpty()) {
                return false;
            }
            
            // 从URL中提取对象名称
            String objectName;
            if (ossConfig.getDomain() != null && !ossConfig.getDomain().isEmpty() && fileUrl.startsWith(ossConfig.getDomain())) {
                objectName = fileUrl.substring(ossConfig.getDomain().length() + 1);
            } else {
                String prefix = "https://" + ossConfig.getBucketName() + "." + ossConfig.getEndpoint() + "/";
                if (fileUrl.startsWith(prefix)) {
                    objectName = fileUrl.substring(prefix.length());
                } else {
                    LOGGER.error("无法解析文件URL: {}", fileUrl);
                    return false;
                }
            }
            
            ossClient.deleteObject(ossConfig.getBucketName(), objectName);
            LOGGER.info("文件删除成功: {}", objectName);
            return true;
            
        } catch (Exception e) {
            LOGGER.error("文件删除失败", e);
            return false;
        }
    }
}
