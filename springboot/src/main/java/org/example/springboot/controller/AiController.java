package org.example.springboot.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.Resource;
import org.example.springboot.common.Result;
import org.example.springboot.entity.ItemCategory;
import org.example.springboot.service.AiService;
import org.example.springboot.service.ItemCategoryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * AI功能控制器
 * 提供图片识别、描述生成、分类推荐等AI功能接口
 */
@Tag(name = "AI智能助手")
@RestController
@RequestMapping("/ai")
public class AiController {
    
    private static final Logger log = LoggerFactory.getLogger(AiController.class);
    
    @Resource
    private AiService aiService;
    
    @Resource
    private ItemCategoryService itemCategoryService;
    
    /**
     * AI图片识别
     */
    @Operation(summary = "AI图片识别", description = "识别图片中的物品类别和特征")
    @PostMapping("/recognize-image")
    public Result<AiService.ImageRecognitionResult> recognizeImage(@RequestBody Map<String, String> request) {
        String imageUrl = request.get("imageUrl");
        
        if (imageUrl == null || imageUrl.isEmpty()) {
            return Result.error("图片URL不能为空");
        }
        
        log.info("AI图片识别请求: imageUrl={}", imageUrl);
        
        try {
            AiService.ImageRecognitionResult result = aiService.recognizeImage(imageUrl);
            return Result.success(result);
        } catch (Exception e) {
            log.error("AI图片识别失败", e);
            return Result.error("AI识别失败，请稍后重试");
        }
    }
    
    /**
     * AI生成描述
     */
    @Operation(summary = "AI生成描述", description = "基于物品信息生成描述文本")
    @PostMapping("/generate-description")
    public Result<AiService.DescriptionResult> generateDescription(@RequestBody Map<String, String> request) {
        String title = request.get("title");
        String category = request.get("category");
        String place = request.get("place");
        
        if (title == null || title.isEmpty()) {
            return Result.error("物品标题不能为空");
        }
        
        log.info("AI生成描述请求: title={}, category={}, place={}", title, category, place);
        
        try {
            AiService.DescriptionResult result = aiService.generateDescription(title, category, place);
            return Result.success(result);
        } catch (Exception e) {
            log.error("AI生成描述失败", e);
            return Result.error("AI生成失败，请稍后重试");
        }
    }
    
    /**
     * AI智能分类推荐
     */
    @Operation(summary = "AI分类推荐", description = "基于标题和描述推荐物品分类")
    @PostMapping("/suggest-category")
    public Result<AiService.CategorySuggestion> suggestCategory(@RequestBody Map<String, String> request) {
        String title = request.get("title");
        String description = request.get("description");
        
        if (title == null || title.isEmpty()) {
            return Result.error("物品标题不能为空");
        }
        
        log.info("AI分类推荐请求: title={}, description={}", title, description);
        
        try {
            // 获取所有分类
            List<ItemCategory> allCategories = itemCategoryService.getAllCategories();
            
            AiService.CategorySuggestion result = aiService.suggestCategory(title, description, allCategories);
            return Result.success(result);
        } catch (Exception e) {
            log.error("AI分类推荐失败", e);
            return Result.error("AI推荐失败，请稍后重试");
        }
    }
    
    /**
     * 提取物品特征
     */
    @Operation(summary = "提取物品特征", description = "从描述文本中提取物品特征")
    @PostMapping("/extract-features")
    public Result<List<String>> extractFeatures(@RequestBody Map<String, String> request) {
        String description = request.get("description");
        
        if (description == null || description.isEmpty()) {
            return Result.error("描述不能为空");
        }
        
        log.info("提取特征请求: description={}", description);
        
        try {
            List<String> features = aiService.extractFeatures(description);
            return Result.success(features);
        } catch (Exception e) {
            log.error("提取特征失败", e);
            return Result.error("提取失败，请稍后重试");
        }
    }
}
