package com.sih.gig;

import com.sih.gig.entity.Dispute;
import com.sih.gig.entity.Worker;
import com.sih.gig.repository.BookingRepository;
import com.sih.gig.repository.CooperativeLedgerRepository;
import com.sih.gig.repository.DisputeRepository;
import com.sih.gig.repository.SosAlertRepository;
import com.sih.gig.repository.WorkerRepository;
import com.sih.gig.service.AdminService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminAndDisputeTests {

    @Mock private CooperativeLedgerRepository ledgerRepository;
    @Mock private BookingRepository bookingRepository;
    @Mock private WorkerRepository workerRepository;
    @Mock private SosAlertRepository sosAlertRepository;
    @Mock private DisputeRepository disputeRepository;

    @InjectMocks private AdminService adminService;

    @Test
    void resolveDisputeMarksStatusResolved() {
        UUID id = UUID.randomUUID();
        Dispute d = Dispute.builder()
                .id(id)
                .bookingId(UUID.randomUUID())
                .reporterId(UUID.randomUUID())
                .reporterRole("CUSTOMER")
                .reason("Billing mismatch")
                .status("OPEN")
                .build();
        when(disputeRepository.findById(id)).thenReturn(Optional.of(d));
        when(disputeRepository.save(any(Dispute.class))).thenAnswer(inv -> inv.getArgument(0));

        var res = adminService.resolveDispute(id);
        assertEquals("RESOLVED", res.get("status"));
        assertNotNull(d.getResolvedAt());
        verify(disputeRepository).save(d);
    }

    @Test
    void suspendWorkerDisablesAvailability() {
        UUID workerId = UUID.randomUUID();
        Worker worker = Worker.builder()
                .id(workerId)
                .isAvailable(true)
                .suspended(false)
                .build();
        when(workerRepository.findById(workerId)).thenReturn(Optional.of(worker));
        when(workerRepository.save(any(Worker.class))).thenAnswer(inv -> inv.getArgument(0));

        var res = adminService.updateWorkerStatus(workerId, true);
        assertEquals(true, res.get("suspended"));
        assertFalse(worker.getIsAvailable());
    }
}
