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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://localhost:5173",
        "https://kovai-stories.vercel.app",
        "https://kovaistories.com"
})
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    // ✅ Get all products
    // @GetMapping
    // public ResponseEntity<List<Product>> getAllProducts() {
    // return ResponseEntity.ok(productRepository.findAll());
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
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("name").ascending());
        List<Product> products = productRepository.findAll(pageable).getContent();

        // Process products to handle base64 images properly
        products.forEach(this::processProductImages);

        return ResponseEntity.ok(products);
    }

    private void processProductImages(Product product) {
        // Remove base64 processing logic
        // Supabase URLs are directly stored in the `images` field
    }

    // ✅ Add new product (Admin only)
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Product> addProduct(@RequestBody Product product) {
        try {
            // Save product to MongoDB
            Product savedProduct = productRepository.save(product);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedProduct);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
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

    // ✅ NEW METHOD 1: Advanced Search
    @GetMapping("/search")
    public ResponseEntity<?> searchProducts(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false, defaultValue = "name") String sortBy,
            @RequestParam(required = false, defaultValue = "asc") String sortDir,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "12") int size) {
        try {
            System.out.println("=== PRODUCT SEARCH DEBUG ===");
            System.out.println("Query: " + query);
            System.out.println("Category: " + category);
            System.out.println("Price Range: " + minPrice + " - " + maxPrice);

            List<Product> allProducts = productRepository.findAll();

            // Apply filters
            List<Product> filteredProducts = allProducts.stream()
                    .filter(product -> {
                        if (query != null && !query.trim().isEmpty()) {
                            String searchQuery = query.toLowerCase();

                            // Check name (always exists)
                            boolean nameMatches = product.getName() != null &&
                                    product.getName().toLowerCase().contains(searchQuery);

                            // Check description (might be null)
                            boolean descMatches = product.getDescription() != null &&
                                    product.getDescription().toLowerCase().contains(searchQuery);

                            // Check category (might be null)
                            boolean categoryMatches = product.getCategory() != null &&
                                    product.getCategory().toLowerCase().contains(searchQuery);

                            // Check brand (might be null)
                            boolean brandMatches = product.getBrand() != null &&
                                    product.getBrand().toLowerCase().contains(searchQuery);

                            return nameMatches || descMatches || categoryMatches || brandMatches;
                        }
                        return true;
                    })
                    .filter(product -> {
                        if (category != null && !category.trim().isEmpty() && !category.equals("all")) {
                            return product.getCategory() != null &&
                                    product.getCategory().equalsIgnoreCase(category);
                        }
                        return true;
                    })
                    .filter(product -> {
                        if (minPrice != null && product.getPrice() < minPrice)
                            return false;
                        if (maxPrice != null && product.getPrice() > maxPrice)
                            return false;
                        return true;
                    })
                    .collect(Collectors.toList());

            // Apply sorting
            filteredProducts.sort((p1, p2) -> {
                int result = 0;
                switch (sortBy.toLowerCase()) {
                    case "price":
                        result = Double.compare(p1.getPrice(), p2.getPrice());
                        break;
                    case "name":
                        result = p1.getName().compareToIgnoreCase(p2.getName());
                        break;
                    default:
                        result = p1.getName().compareToIgnoreCase(p2.getName());
                }
                return sortDir.equals("desc") ? -result : result;
            });

            // Apply pagination
            int start = page * size;
            int end = Math.min(start + size, filteredProducts.size());
            List<Product> paginatedProducts = filteredProducts.subList(start, end);

            Map<String, Object> response = new HashMap<>();
            response.put("products", paginatedProducts);
            response.put("currentPage", page);
            response.put("totalItems", filteredProducts.size());
            response.put("totalPages", (int) Math.ceil((double) filteredProducts.size() / size));
            response.put("pageSize", size);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("message", "Search failed: " + e.getMessage()));
        }
    }

    // ✅ NEW METHOD 2: Get Categories
    @GetMapping("/categories")
    public ResponseEntity<?> getAllCategories() {
        try {
            List<Product> products = productRepository.findAll();
            Set<String> categories = products.stream()
                    .map(Product::getCategory)
                    .filter(Objects::nonNull)
                    .filter(cat -> !cat.trim().isEmpty())
                    .collect(Collectors.toSet());

            List<String> sortedCategories = categories.stream()
                    .sorted()
                    .collect(Collectors.toList());

            return ResponseEntity.ok(Map.of("categories", sortedCategories));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("message", "Failed to fetch categories"));
        }
    }

    // ✅ NEW METHOD 3: Search Suggestions
    @GetMapping("/suggestions")
    public ResponseEntity<?> getSearchSuggestions(@RequestParam String query) {
        try {
            if (query == null || query.trim().length() < 2) {
                return ResponseEntity.ok(Map.of("suggestions", Collections.emptyList()));
            }

            List<Product> products = productRepository.findAll();
            String searchQuery = query.toLowerCase().trim();
            Set<String> suggestions = new HashSet<>();

            products.forEach(product -> {
                if (product.getName().toLowerCase().contains(searchQuery)) {
                    suggestions.add(product.getName());
                }
                if (product.getCategory() != null &&
                        product.getCategory().toLowerCase().contains(searchQuery)) {
                    suggestions.add(product.getCategory());
                }
            });

            List<String> sortedSuggestions = suggestions.stream()
                    .sorted()
                    .limit(10)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(Map.of("suggestions", sortedSuggestions));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("message", "Failed to fetch suggestions"));
        }
    }

    // ✅ NEW METHOD 4: Price Range
    @GetMapping("/price-range")
    public ResponseEntity<?> getPriceRange() {
        try {
            List<Product> products = productRepository.findAll();

            if (products.isEmpty()) {
                return ResponseEntity.ok(Map.of("minPrice", 0, "maxPrice", 0));
            }

            double minPrice = products.stream().mapToDouble(Product::getPrice).min().orElse(0);
            double maxPrice = products.stream().mapToDouble(Product::getPrice).max().orElse(0);

            return ResponseEntity.ok(Map.of(
                    "minPrice", Math.floor(minPrice),
                    "maxPrice", Math.ceil(maxPrice)));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("message", "Failed to fetch price range"));
        }
    }

    @PostMapping("/products")
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        try {
            // Save product to MongoDB
            Product savedProduct = productRepository.save(product);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedProduct);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }
}