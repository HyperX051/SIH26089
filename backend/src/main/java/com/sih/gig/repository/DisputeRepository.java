package com.sih.gig.repository;

import com.sih.gig.entity.Dispute;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DisputeRepository extends JpaRepository<Dispute, UUID> {
    List<Dispute> findByReporterIdOrderByCreatedAtDesc(UUID reporterId);
    List<Dispute> findAllByOrderByCreatedAtDesc();
}
