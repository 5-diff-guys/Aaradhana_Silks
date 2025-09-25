package com.kovai.kovai_stories.repository;

import com.kovai.kovai_stories.model.Order;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface OrderRepository extends MongoRepository<Order, String> {}