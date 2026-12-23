package com.sih.gig.service;

import com.sih.gig.entity.CooperativeLedger;
import com.sih.gig.entity.Worker;
import com.sih.gig.exception.ApiException;
import com.sih.gig.repository.BookingRepository;
import com.sih.gig.repository.CooperativeLedgerRepository;
import com.sih.gig.repository.WorkerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final CooperativeLedgerRepository ledgerRepository;
    private final BookingRepository bookingRepository;
    private final WorkerRepository workerRepository;
    private final com.sih.gig.repository.SosAlertRepository sosAlertRepository;
    private final com.sih.gig.repository.DisputeRepository disputeRepository;

    private static final String DEFAULT_SOCIETY = "soc_chennai_01";

    private java.time.OffsetDateTime resolveRangeCutoff(String range) {
        if (range == null) return null;
        return switch (range.toLowerCase()) {
            case "today", "1d" -> java.time.OffsetDateTime.now().minusDays(1);
            case "7d" -> java.time.OffsetDateTime.now().minusDays(7);
            case "30d" -> java.time.OffsetDateTime.now().minusDays(30);
            default -> null;
        };
    }

    /**
     * GET /api/v1/admin/cooperative/dividend-ledger
     * Executed in SERIALIZABLE isolation to protect ledger integrity.
     */
    @Transactional(isolation = Isolation.SERIALIZABLE, readOnly = true)
    public Map<String, Object> getDividendLedger(String range) {
        java.time.OffsetDateTime cutoff = resolveRangeCutoff(range);
        BigDecimal grossTurnover = cutoff == null
                ? bookingRepository.sumCompletedBookingTurnover()
                : bookingRepository.findAll().stream()
                    .filter(b -> "COMPLETED".equals(b.getStatus()) && b.getCreatedAt() != null && b.getCreatedAt().isAfter(cutoff))
                    .map(b -> (b.getBaseWage() != null ? b.getBaseWage() : BigDecimal.ZERO)
                            .add(b.getMaterialCost() != null ? b.getMaterialCost() : BigDecimal.ZERO))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal commissionRate = BigDecimal.valueOf(0.05); // 5% commission
        BigDecimal commissionReserve = grossTurnover.multiply(commissionRate);
        BigDecimal dividendPoolBalance = commissionReserve.multiply(BigDecimal.valueOf(0.80)); // 80% goes to dividend pool
        
        // Count verified workers for eligibility
        long eligibleWorkerCount = workerRepository.findByApprovalStatus("APPROVED").size();

        return Map.of(
                "society_id",              DEFAULT_SOCIETY,
                "gross_turnover",          grossTurnover,
                "commission_reserve",      commissionReserve,
                "dividend_pool_balance",   dividendPoolBalance,
                "eligible_worker_count",   eligibleWorkerCount
        );
    }

    // Dynamic, so we no longer need to incrementally update the DB row.

    /**
     * GET /api/v1/admin/stats
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getGlobalStats(String range) {
        java.time.OffsetDateTime cutoff = resolveRangeCutoff(range);
        long activeWorkers = workerRepository.countByIsAvailableTrue();

        java.util.List<com.sih.gig.entity.Booking> allBookings = bookingRepository.findAll().stream()
                .filter(b -> cutoff == null || (b.getCreatedAt() != null && b.getCreatedAt().isAfter(cutoff)))
                .toList();
        long totalBookings = allBookings.size();
        double totalSeconds = 0;
        int count = 0;
        
        for (com.sih.gig.entity.Booking b : allBookings) {
            if (b.getAcceptedAt() != null && b.getCreatedAt() != null) {
                totalSeconds += java.time.Duration.between(b.getCreatedAt(), b.getAcceptedAt()).getSeconds();
                count++;
            }
        }
        
        long avgDispatchTimeSeconds = count > 0 ? (long) (totalSeconds / count) : 0;

        return Map.of(
                "active_workers", activeWorkers,
                "total_bookings", totalBookings,
                "avg_dispatch_time_seconds", avgDispatchTimeSeconds
        );
    }

    /**
     * GET /api/v1/admin/stats/distribution
     */
    @Transactional(readOnly = true)
    public Map<String, Long> getServiceDistribution() {
        return bookingRepository.findAll().stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        com.sih.gig.entity.Booking::getServiceType,
                        java.util.stream.Collectors.counting()
                ));
    }

    /**
     * GET /api/v1/admin/workers/kyc-pending
     */
    @Transactional(readOnly = true)
    public java.util.List<Map<String, Object>> getPendingKyc() {
        return workerRepository.findByApprovalStatus("PENDING").stream()
                .map(w -> Map.<String, Object>of(
                        "id", w.getId().toString(),
                        "name", w.getUser().getName() != null ? w.getUser().getName() : "",
                        "phone", w.getUser().getPhone(),
                        "skill_type", w.getTier(),
                        "certification_url", w.getCertificationUrl() != null ? w.getCertificationUrl() : "",
                        "approval_status", w.getApprovalStatus()
                ))
                .toList();
    }

    /**
     * POST /api/v1/admin/workers/{id}/approve
     */
    @Transactional
    public Map<String, Object> approveKyc(java.util.UUID workerId, com.sih.gig.dto.request.ApproveKycRequest req) {
        Worker worker = workerRepository.findById(workerId)
                .orElseThrow(() -> ApiException.notFound("Worker not found"));
        
        worker.setApprovalStatus("APPROVED");
        worker.setItiCertified(true);
        if (req != null && req.getTier() != null && !req.getTier().isBlank()) {
            worker.setTier(req.getTier());
        }
        workerRepository.save(worker);
        return Map.of("message", "Worker approved successfully", "id", worker.getId().toString());
    }

    /**
     * POST /api/v1/admin/workers/{id}/reject
     */
    @Transactional
    public Map<String, Object> rejectKyc(java.util.UUID workerId) {
        Worker worker = workerRepository.findById(workerId)
                .orElseThrow(() -> ApiException.notFound("Worker not found"));
        
        worker.setApprovalStatus("REJECTED");
        worker.setItiCertified(false);
        workerRepository.save(worker);
        return Map.of("message", "Worker rejected successfully", "id", worker.getId().toString());
    }

    /**
     * GET /api/v1/admin/bookings/live
     */
    @Transactional(readOnly = true)
    public java.util.List<Map<String, Object>> getLiveBookings() {
        return bookingRepository.findAll().stream()
                .filter(b -> java.util.List.of("SEARCHING", "ACCEPTED", "IN_PROGRESS", "ARRIVED").contains(b.getStatus()))
                .map(b -> Map.<String, Object>of(
                        "booking_id", b.getId().toString(),
                        "latitude", b.getLatitude() != null ? b.getLatitude().doubleValue() : 0.0,
                        "longitude", b.getLongitude() != null ? b.getLongitude().doubleValue() : 0.0,
                        "status", b.getStatus(),
                        "service_type", b.getServiceType()
                ))
                .toList();
    }

    /** GET /api/v1/admin/workers/active */
    @Transactional(readOnly = true)
    public java.util.List<Map<String, Object>> getActiveWorkers() {
        return workerRepository.findByIsAvailableTrue().stream()
                .map(w -> Map.<String, Object>of(
                        "id", w.getId().toString(),
                        "name", w.getUser().getName() != null ? w.getUser().getName() : "",
                        "phone", w.getUser().getPhone(),
                        "tier", w.getTier(),
                        "rating", w.getRating(),
                        "total_jobs", w.getTotalJobs(),
                        "suspended", Boolean.TRUE.equals(w.getSuspended()),
                        "latitude", w.getLatitude() != null ? w.getLatitude() : 0.0,
                        "longitude", w.getLongitude() != null ? w.getLongitude() : 0.0
                ))
                .toList();
    }

    /** GET /api/v1/admin/bookings */
    @Transactional(readOnly = true)
    public java.util.List<Map<String, Object>> getAllBookings() {
        return bookingRepository.findAll().stream()
                .map(b -> {
                    java.util.Map<String, Object> map = new java.util.LinkedHashMap<>();
                    map.put("id", b.getId().toString());
                    map.put("customer_name", b.getCustomer().getName() != null ? b.getCustomer().getName() : "");
                    map.put("customer_phone", b.getCustomer().getPhone());
                    map.put("service_type", b.getServiceType());
                    map.put("status", b.getStatus());
                    map.put("created_at", b.getCreatedAt() != null ? b.getCreatedAt().toString() : "");
                    map.put("base_wage", b.getBaseWage());
                    map.put("material_cost", b.getMaterialCost());
                    map.put("worker_name", b.getWorker() != null && b.getWorker().getUser().getName() != null ? b.getWorker().getUser().getName() : "Unassigned");
                    map.put("latitude", b.getLatitude() != null ? b.getLatitude().doubleValue() : null);
                    map.put("longitude", b.getLongitude() != null ? b.getLongitude().doubleValue() : null);
                    return map;
                })
                .toList();
    }

    /** GET /api/v1/admin/sos */
    @Transactional(readOnly = true)
    public java.util.List<Map<String, Object>> getSosAlerts() {
        return sosAlertRepository.findAll().stream()
                .map(s -> Map.<String, Object>of(
                        "id", s.getId().toString(),
                        "booking_id", s.getBooking() != null ? s.getBooking().getId().toString() : "",
                        "user_name", s.getUser().getName() != null ? s.getUser().getName() : "",
                        "user_phone", s.getUser().getPhone(),
                        "latitude", s.getLatitude(),
                        "longitude", s.getLongitude(),
                        "status", s.getStatus(),
                        "created_at", s.getCreatedAt() != null ? s.getCreatedAt().toString() : ""
                ))
                .toList();
    }

    /** POST /api/v1/admin/sos/{id}/resolve */
    @Transactional
    public Map<String, Object> resolveSosAlert(java.util.UUID sosId) {
        com.sih.gig.entity.SosAlert alert = sosAlertRepository.findById(sosId)
                .orElseThrow(() -> ApiException.notFound("SOS Alert not found"));
        
        alert.setStatus("RESOLVED");
        sosAlertRepository.save(alert);
        
        return Map.of("message", "SOS Alert resolved successfully", "id", alert.getId().toString());
    }

    /** GET /api/v1/admin/cooperative/ledger-breakdown */
    @Transactional(readOnly = true)
    public java.util.List<Map<String, Object>> getLedgerBreakdown() {
        return bookingRepository.findAll().stream()
                .filter(b -> "COMPLETED".equals(b.getStatus()))
                .map(b -> {
                    BigDecimal totalTurnover = b.getBaseWage().add(b.getMaterialCost());
                    BigDecimal commission = totalTurnover.multiply(BigDecimal.valueOf(0.05));
                    return Map.<String, Object>of(
                            "booking_id", b.getId().toString(),
                            "service_type", b.getServiceType(),
                            "completed_at", b.getUpdatedAt() != null ? b.getUpdatedAt().toString() : "",
                            "total_turnover", totalTurnover,
                            "commission_deducted", commission,
                            "worker_name", b.getWorker() != null && b.getWorker().getUser().getName() != null ? b.getWorker().getUser().getName() : ""
                    );
                })
                .toList();
    }

    /** GET /api/v1/admin/disputes */
    @Transactional(readOnly = true)
    public java.util.List<Map<String, Object>> getDisputes() {
        return disputeRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(d -> Map.<String, Object>of(
                        "id", d.getId().toString(),
                        "booking_id", d.getBookingId().toString(),
                        "reporter_id", d.getReporterId().toString(),
                        "reporter_role", d.getReporterRole(),
                        "reason", d.getReason(),
                        "description", d.getDescription() != null ? d.getDescription() : "",
                        "status", d.getStatus(),
                        "created_at", d.getCreatedAt() != null ? d.getCreatedAt().toString() : ""
                ))
                .toList();
    }

    /** POST /api/v1/admin/disputes/{id}/resolve */
    @Transactional
    public Map<String, Object> resolveDispute(java.util.UUID disputeId) {
        com.sih.gig.entity.Dispute dispute = disputeRepository.findById(disputeId)
                .orElseThrow(() -> ApiException.notFound("Dispute not found"));
        dispute.setStatus("RESOLVED");
        dispute.setResolvedAt(java.time.OffsetDateTime.now());
        disputeRepository.save(dispute);
        return Map.of("message", "Dispute resolved", "id", dispute.getId().toString(), "status", "RESOLVED");
    }

    /** PATCH /api/v1/admin/workers/{id}/status */
    @Transactional
    public Map<String, Object> updateWorkerStatus(java.util.UUID workerId, boolean suspended) {
        Worker worker = workerRepository.findById(workerId)
                .orElseThrow(() -> ApiException.notFound("Worker not found"));
        worker.setSuspended(suspended);
        if (suspended) {
            worker.setIsAvailable(false);
        }
        workerRepository.save(worker);
        return Map.of("id", worker.getId().toString(), "suspended", suspended);
    }
}
