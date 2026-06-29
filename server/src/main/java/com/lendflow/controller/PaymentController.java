package com.lendflow.controller;

import com.lendflow.model.Loan;
import com.lendflow.model.Payment;
import com.lendflow.repository.LoanRepository;
import com.lendflow.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private LoanRepository loanRepository;

    @GetMapping
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public static class CreatePaymentRequest {
        private Long loanId;
        private Double amount;
        private String paymentDate; // yyyy-MM-dd
        private String notes;

        // Getters and Setters
        public Long getLoanId() { return loanId; }
        public void setLoanId(Long loanId) { this.loanId = loanId; }

        public Double getAmount() { return amount; }
        public void setAmount(Double amount) { this.amount = amount; }

        public String getPaymentDate() { return paymentDate; }
        public void setPaymentDate(String paymentDate) { this.paymentDate = paymentDate; }

        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    @PostMapping
    public ResponseEntity<?> createPayment(@RequestBody CreatePaymentRequest request) {
        Loan loan = loanRepository.findById(request.getLoanId()).orElse(null);
        if (loan == null) {
            return ResponseEntity.badRequest().body("Loan not found with ID: " + request.getLoanId());
        }

        LocalDate paymentDate = LocalDate.parse(request.getPaymentDate());
        Payment payment = new Payment(
                loan,
                request.getAmount(),
                paymentDate,
                request.getNotes()
        );

        Payment saved = paymentRepository.save(payment);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/loan/{loanId}")
    public List<Payment> getPaymentsByLoan(@PathVariable Long loanId) {
        return paymentRepository.findByLoanId(loanId);
    }
}
