package com.kovai.kovai_stories.config;

import com.kovai.kovai_stories.model.User;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.data.mongodb.core.convert.MongoCustomConversions;
import org.springframework.data.mongodb.core.convert.MappingMongoConverter;
import org.springframework.data.mongodb.core.convert.DefaultMongoTypeMapper;
import org.springframework.data.mongodb.core.convert.DefaultDbRefResolver;
import org.springframework.data.mongodb.core.mapping.MongoMappingContext;
import org.springframework.data.mongodb.MongoDatabaseFactory;
import org.springframework.lang.NonNull;

import java.util.Arrays;

@Configuration
public class MongoConfig {

    @Bean
    public MongoCustomConversions customConversions() {
        return new MongoCustomConversions(Arrays.asList(
            new StringToCartItemConverter()
        ));
    }

    @Bean
    public MappingMongoConverter mappingMongoConverter(MongoDatabaseFactory factory, MongoMappingContext context, MongoCustomConversions conversions) {
        
        DefaultDbRefResolver dbRefResolver = new DefaultDbRefResolver(factory);
        MappingMongoConverter mappingConverter = new MappingMongoConverter(dbRefResolver, context);
        
        // Remove the default type mapper to avoid _class field issues
        mappingConverter.setTypeMapper(new DefaultMongoTypeMapper(null));
        
        // Set custom conversions (including our String to CartItem converter)
        mappingConverter.setCustomConversions(conversions);
        
        // This will help with List instantiation issues
        mappingConverter.afterPropertiesSet();
        
        return mappingConverter;
    }

    /**
     * Converter to handle legacy cart data (String) to new CartItem format
     * This handles backward compatibility for existing users with old cart format
     */
    public static class StringToCartItemConverter implements Converter<String, User.CartItem> {
        public User.CartItem convert(@NonNull String source) {
            // Convert old string format to new CartItem format
            User.CartItem cartItem = new User.CartItem();
            cartItem.setProductId(source);
            cartItem.setQuantity(1);
            cartItem.setSelectedSize(null);
            cartItem.setSelectedColor(null);
            return cartItem;
        }
        }
    }