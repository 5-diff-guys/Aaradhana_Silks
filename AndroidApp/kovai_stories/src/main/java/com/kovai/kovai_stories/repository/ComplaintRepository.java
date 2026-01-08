package com.kovai.kovai_stories.repository;

import com.kovai.kovai_stories.model.Complaint;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ComplaintRepository extends MongoRepository<Complaint, String> {}
