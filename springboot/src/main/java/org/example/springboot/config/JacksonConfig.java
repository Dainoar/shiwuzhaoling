package org.example.springboot.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;

import java.nio.charset.StandardCharsets;

/**
 * Jackson配置类
 * 解决JSON响应中文乱码问题
 */
@Configuration
public class JacksonConfig {

    /**
     * 配置Jackson消息转换器，使用UTF-8编码
     */
    @Bean
    public MappingJackson2HttpMessageConverter mappingJackson2HttpMessageConverter() {
        MappingJackson2HttpMessageConverter converter = new MappingJackson2HttpMessageConverter();
        ObjectMapper objectMapper = converter.getObjectMapper();
        
        // 设置默认字符集为UTF-8
        converter.setDefaultCharset(StandardCharsets.UTF_8);
        
        return converter;
    }
}
