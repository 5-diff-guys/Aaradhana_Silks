package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Product;
import com.kovai.kovai_stories.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {


    @Autowired
    private ProductRepository productRepository;


    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @PostMapping("/byIds")
    public List<Product> getProductsByIds(@RequestBody List<String> ids) {
        return productRepository.findAllById(ids);
    }
}
