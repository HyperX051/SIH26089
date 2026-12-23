package com.sih.gig.controller;

import com.sih.gig.dto.response.ApiResponse;
import com.sih.gig.entity.Dispute;
import com.sih.gig.entity.User;
import com.sih.gig.exception.ApiException;
import com.sih.gig.repository.DisputeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/disputes")
@RequiredArgsConstructor
public class DisputeController {

    private final DisputeRepository disputeRepository;

    @PostMapping
    public ResponseEntity<ApiResponse<?>> createDispute(
            @RequestBody Map<String, Object> body,
            Authentication auth) {
        User user = (User) auth.getPrincipal();
        if (body.get("bookingId") == null || body.get("reason") == null) {
            throw ApiException.badRequest("bookingId and reason are required");
        }
        UUID bookingId = UUID.fromString(body.get("bookingId").toString());
        String reason = body.get("reason").toString().trim();
        String description = body.get("description") != null ? body.get("description").toString().trim() : "";

        Dispute saved = disputeRepository.save(Dispute.builder()
                .bookingId(bookingId)
                .reporterId(user.getId())
                .reporterRole(user.getRole())
                .reason(reason)
                .description(description)
                .status("OPEN")
                .build());

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(Map.of(
                "id", saved.getId().toString(),
                "booking_id", saved.getBookingId().toString(),
                "status", saved.getStatus(),
                "reason", saved.getReason()
        )));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> myDisputes(Authentication auth) {
        User user = (User) auth.getPrincipal();
        List<Map<String, Object>> list = disputeRepository.findByReporterIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(d -> Map.<String, Object>of(
                        "id", d.getId().toString(),
                        "booking_id", d.getBookingId().toString(),
                        "reason", d.getReason(),
                        "description", d.getDescription() != null ? d.getDescription() : "",
                        "status", d.getStatus(),
                        "created_at", d.getCreatedAt() != null ? d.getCreatedAt().toString() : ""
                ))
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(list));
    }
}
