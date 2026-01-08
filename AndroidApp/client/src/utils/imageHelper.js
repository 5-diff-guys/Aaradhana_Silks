// Helper function to get product image URL (supports both old and new formats)
export const getProductImageUrl = (product, index = 0) => {
    if (!product || !product.images) {
        return null;
    }

    // New format: Array of URLs
    if (Array.isArray(product.images)) {
        return product.images[index] || null;
    }

    // Old format: Object with front/back
    if (typeof product.images === 'object') {
        if (index === 0 && product.images.front) {
            return product.images.front;
        }
        if (index === 1 && product.images.back) {
            return product.images.back;
        }
    }

    return null;
};

// Get all product images
export const getProductImages = (product) => {
    if (!product || !product.images) {
        return [];
    }

    // New format: Array
    if (Array.isArray(product.images)) {
        return product.images;
    }

    // Old format: Object
    if (typeof product.images === 'object') {
        return [product.images.front, product.images.back].filter(Boolean);
    }

    return [];
};
