package com.kovai.kovai_stories.repository;

import com.kovai.kovai_stories.model.Product;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

/**
 * This interface connects to the MongoDB "products" collection.
 * Spring Data MongoDB provides all the necessary methods like findAll(), findById(), save(), etc.
 * You don't need to write any code inside this interface for basic operations.
 */
@Repository
public interface ProductRepository extends MongoRepository<Product, String> {
}
