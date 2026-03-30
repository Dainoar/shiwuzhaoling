package org.example.springboot.service;

import org.example.springboot.entity.ItemCategory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * AI服务类
 * 提供图片识别、描述生成、分类推荐等AI功能
 * 
 * 注意：这是基础实现版本，使用关键词匹配
 * 生产环境建议集成百度AI、阿里云AI或OpenAI等服务
 */
@Service
public class AiService {
    
    private static final Logger log = LoggerFactory.getLogger(AiService.class);
    
    @Value("${ai.enabled:false}")
    private boolean aiEnabled;
    
    /**
     * 图片识别结果
     */
    public static class ImageRecognitionResult {
        private String category;
        private Long categoryId;
        private List<String> features;
        private String suggestedTitle;
        private String suggestedDescription;
        private Double confidence;
        
        // Getters and Setters
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public List<String> getFeatures() { return features; }
        public void setFeatures(List<String> features) { this.features = features; }
        public String getSuggestedTitle() { return suggestedTitle; }
        public void setSuggestedTitle(String suggestedTitle) { this.suggestedTitle = suggestedTitle; }
        public String getSuggestedDescription() { return suggestedDescription; }
        public void setSuggestedDescription(String suggestedDescription) { this.suggestedDescription = suggestedDescription; }
        public Double getConfidence() { return confidence; }
        public void setConfidence(Double confidence) { this.confidence = confidence; }
    }
    
    /**
     * 描述生成结果
     */
    public static class DescriptionResult {
        private List<String> descriptions;
        private List<String> tags;
        
        public List<String> getDescriptions() { return descriptions; }
        public void setDescriptions(List<String> descriptions) { this.descriptions = descriptions; }
        public List<String> getTags() { return tags; }
        public void setTags(List<String> tags) { this.tags = tags; }
    }
    
    /**
     * 分类推荐结果
     */
    public static class CategorySuggestion {
        private List<CategoryMatch> matches;
        
        public List<CategoryMatch> getMatches() { return matches; }
        public void setMatches(List<CategoryMatch> matches) { this.matches = matches; }
    }
    
    public static class CategoryMatch {
        private Long categoryId;
        private String categoryName;
        private String parentName;
        private Double confidence;
        private String reason;
        
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
        public String getCategoryName() { return categoryName; }
        public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
        public String getParentName() { return parentName; }
        public void setParentName(String parentName) { this.parentName = parentName; }
        public Double getConfidence() { return confidence; }
        public void setConfidence(Double confidence) { this.confidence = confidence; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }
    
    /**
     * 图片识别（基础版本 - 使用模拟数据）
     * 生产环境应替换为真实的AI服务调用
     */
    public ImageRecognitionResult recognizeImage(String imageUrl) {
        log.info("AI图片识别: imageUrl={}", imageUrl);
        
        ImageRecognitionResult result = new ImageRecognitionResult();
        
        // TODO: 集成真实的AI服务（百度AI、阿里云AI等）
        // 这里使用模拟数据作为示例
        result.setCategory("电子产品");
        result.setCategoryId(2L);
        result.setFeatures(Arrays.asList("黑色", "智能手机", "触摸屏"));
        result.setSuggestedTitle("黑色智能手机");
        result.setSuggestedDescription("一部黑色智能手机，屏幕完好，外观无明显划痕");
        result.setConfidence(85.5);
        
        return result;
    }
    
    /**
     * 生成物品描述
     */
    public DescriptionResult generateDescription(String title, String category, String place) {
        log.info("AI生成描述: title={}, category={}, place={}", title, category, place);
        
        DescriptionResult result = new DescriptionResult();
        
        // 生成多个描述选项
        List<String> descriptions = new ArrayList<>();
        
        if (title != null && !title.isEmpty()) {
            // 基于标题生成描述
            descriptions.add(String.format("这是一个%s，%s遗失。物品保存完好，希望失主尽快认领。",
                title, place != null ? "在" + place : ""));
            
            descriptions.add(String.format("捡到%s一个，%s。如有遗失请联系认领，需提供物品详细特征以核实身份。",
                title, place != null ? "地点：" + place : ""));
            
            descriptions.add(String.format("发现%s，%s。物品现已妥善保管，请失主提供相关证明材料进行认领。",
                title, place != null ? "拾取地点：" + place : ""));
        }
        
        // 生成标签
        List<String> tags = new ArrayList<>();
        if (category != null) {
            tags.add(category);
        }
        if (place != null) {
            tags.add(place);
        }
        
        result.setDescriptions(descriptions);
        result.setTags(tags);
        
        return result;
    }
    
    /**
     * 智能分类推荐
     */
    public CategorySuggestion suggestCategory(String title, String description, List<ItemCategory> allCategories) {
        log.info("AI分类推荐: title={}, description={}", title, description);
        
        CategorySuggestion suggestion = new CategorySuggestion();
        List<CategoryMatch> matches = new ArrayList<>();
        
        String searchText = (title + " " + (description != null ? description : "")).toLowerCase();
        
        // 遍历所有分类，计算匹配度
        for (ItemCategory category : allCategories) {
            if (category.getKeywords() == null || category.getKeywords().isEmpty()) {
                continue;
            }
            
            String[] keywords = category.getKeywords().split(",");
            int matchCount = 0;
            List<String> matchedKeywords = new ArrayList<>();
            
            for (String keyword : keywords) {
                if (searchText.contains(keyword.trim().toLowerCase())) {
                    matchCount++;
                    matchedKeywords.add(keyword.trim());
                }
            }
            
            if (matchCount > 0) {
                CategoryMatch match = new CategoryMatch();
                match.setCategoryId(category.getId());
                match.setCategoryName(category.getName());
                
                // 计算置信度
                double confidence = (double) matchCount / keywords.length * 100;
                match.setConfidence(Math.min(confidence, 95.0)); // 最高95%
                
                // 生成推荐理由
                match.setReason("匹配关键词：" + String.join("、", matchedKeywords));
                
                matches.add(match);
            }
        }
        
        // 按置信度排序
        matches.sort((a, b) -> Double.compare(b.getConfidence(), a.getConfidence()));
        
        // 只返回前3个最匹配的
        suggestion.setMatches(matches.stream().limit(3).collect(Collectors.toList()));
        
        return suggestion;
    }
    
    /**
     * 提取物品特征（从描述中）
     */
    public List<String> extractFeatures(String description) {
        List<String> features = new ArrayList<>();
        
        if (description == null || description.isEmpty()) {
            return features;
        }
        
        // 颜色关键词
        String[] colors = {"黑色", "白色", "红色", "蓝色", "绿色", "黄色", "灰色", "银色", "金色", "粉色"};
        for (String color : colors) {
            if (description.contains(color)) {
                features.add(color);
            }
        }
        
        // 品牌关键词
        String[] brands = {"苹果", "华为", "小米", "OPPO", "vivo", "三星", "iPhone", "iPad"};
        for (String brand : brands) {
            if (description.contains(brand)) {
                features.add(brand);
            }
        }
        
        return features;
    }
}
