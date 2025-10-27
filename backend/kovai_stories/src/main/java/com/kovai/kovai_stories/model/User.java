package com.kovai.kovai_stories.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.*;

@Data
@Document(collection = "users")
public class User {
    @Id
    private String id;
    private String name;
    private String email;
    private String password;
    private String phone;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private List<CartItem> cart = new ArrayList<>();
    private List<String> wishlist = new ArrayList<>();

    // Explicit getters and setters for compatibility
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public List<CartItem> getCart() { return cart; }
    public void setCart(List<CartItem> cart) { this.cart = cart; }

    public List<String> getWishlist() { return wishlist != null ? wishlist : new ArrayList<>(); }
    public void setWishlist(List<String> wishlist) { this.wishlist = wishlist; }

    // Inner class for cart items with quantity, size, and color support
    @Data
    public static class CartItem {
        private String productId;
        private int quantity = 1;
        private String selectedSize;
        private String selectedColor;

        public CartItem() {}

        public CartItem(String productId, int quantity, String selectedSize, String selectedColor) {
            this.productId = productId;
            this.quantity = quantity;
            this.selectedSize = selectedSize;
            this.selectedColor = selectedColor;
        }

        // Explicit getters and setters for CartItem
        public String getProductId() { return productId; }
        public void setProductId(String productId) { this.productId = productId; }

        public int getQuantity() { return quantity; }
        public void setQuantity(int quantity) { this.quantity = quantity; }

        public String getSelectedSize() { return selectedSize; }
        public void setSelectedSize(String selectedSize) { this.selectedSize = selectedSize; }

        public String getSelectedColor() { return selectedColor; }
        public void setSelectedColor(String selectedColor) { this.selectedColor = selectedColor; }
    }
}
