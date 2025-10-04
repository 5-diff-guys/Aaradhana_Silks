package com.kovai.kovai_stories.controller;

import com.kovai.kovai_stories.model.Product;
import com.kovai.kovai_stories.model.Review;
import com.kovai.kovai_stories.repository.ProductRepository;
import com.kovai.kovai_stories.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*") // ⚠️ Restrict later for production (means we need to remove this line when we need to deploye)
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    // ✅ Get all products
   // @GetMapping
   // public ResponseEntity<List<Product>> getAllProducts() {
   //     return ResponseEntity.ok(productRepository.findAll());
   // }

    // ✅ Get product by ID
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable String id) {
        Optional<Product> product = productRepository.findById(id);
        if (product.isPresent()) {
            Product prod = product.get();
            
            // Calculate review stats
            List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(id);
            if (!reviews.isEmpty()) {
                double avgRating = reviews.stream()
                    .mapToInt(Review::getRating)
                    .average()
                    .orElse(0.0);
                prod.setAverageRating(Math.round(avgRating * 10.0) / 10.0);
                prod.setTotalReviews(reviews.size());
            }
            
            return ResponseEntity.ok(prod);
        }
        return ResponseEntity.notFound().build();
    }

    // ✅ Get products by IDs (for cart functionality)
    @PostMapping("/byIds")
    public ResponseEntity<List<Product>> getProductsByIds(@RequestBody List<String> ids) {
        if (ids == null || ids.isEmpty()) {
            return ResponseEntity.ok(new ArrayList<>());
        }
        List<Product> products = productRepository.findAllById(ids);
        return ResponseEntity.ok(products);
    }

    @GetMapping
    public ResponseEntity<List<Product>> getProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("name").ascending());
        List<Product> products = productRepository.findAll(pageable).getContent();
        
        // Process products to handle base64 images properly
        products.forEach(this::processProductImages);
        
        return ResponseEntity.ok(products);
    }
    
    private void processProductImages(Product product) {
        // This method can be used to convert Binary data to proper base64 strings if needed
        // For now, we'll let Jackson handle the serialization
    }

    // ✅ Add new product (Admin only)
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> addProduct(@RequestBody Product product) {
        Product saved = productRepository.save(product);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ✅ Update product (Admin only)
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> updateProduct(@PathVariable String id, @RequestBody Product product) {
        if (!productRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        product.setId(id); // Ensure the ID is set
        Product updated = productRepository.save(product);
        return ResponseEntity.ok(updated);
    }

    // ✅ Delete product (Admin only)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteProduct(@PathVariable String id) {
        if (!productRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        productRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }


}