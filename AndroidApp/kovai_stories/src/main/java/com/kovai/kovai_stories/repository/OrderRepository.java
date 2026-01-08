package com.kovai.kovai_stories.repository;

import com.kovai.kovai_stories.model.Order;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends MongoRepository<Order, String> {
    
    // ✅ CORRECT MongoDB methods only
    List<Order> findByUserIdOrderByCreatedAtDesc(String userId);
    List<Order> findByStatusOrderByCreatedAtDesc(String status);

    List<Order> findByOrderByCreatedAtDesc();
}
