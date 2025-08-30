package com.kovai.kovai_stories.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;


import java.util.*;

@Document(collection = "products")
@Data
public class Product {

    @Id
    private String id;

    private String name;
    private String category;

    private Integer price;

    private List<String> size;

    private String brand;

    @Field("images")
    private Map<String, Object> images;

    @Field("__v")
    private Integer version;
}

