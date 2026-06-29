package com.lendflow.controller;

import com.lendflow.model.Borrower;
import com.lendflow.model.Loan;
import com.lendflow.repository.BorrowerRepository;
import com.lendflow.repository.LoanRepository;
import com.lendflow.service.FinancialService;
import com.lendflow.service.FinancialService.CalculationBreakdown;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/loans")
@CrossOrigin(origins = "*")
public class LoanController {

    @Autowired
    private LoanRepository loanRepository;

    @Autowired
    private BorrowerRepository borrowerRepository;

    @Autowired
    private FinancialService financialService;

    @GetMapping
    public List<Loan> getAllLoans() {
        return loanRepository.findAll();
    }

    public static class CreateLoanRequest {
        private Long borrowerId;
        private Double principal;
        private Double interestRate;
        private String rateType;
        private String interestType;
        private String startDate; // yyyy-MM-dd
        private Integer termMonths;

        // Getters and Setters
        public Long getBorrowerId() { return borrowerId; }
        public void setBorrowerId(Long borrowerId) { this.borrowerId = borrowerId; }

        public Double getPrincipal() { return principal; }
        public void setPrincipal(Double principal) { this.principal = principal; }

        public Double getInterestRate() { return interestRate; }
        public void setInterestRate(Double interestRate) { this.interestRate = interestRate; }

        public String getRateType() { return rateType; }
        public void setRateType(String rateType) { this.rateType = rateType; }

        public String getInterestType() { return interestType; }
        public void setInterestType(String interestType) { this.interestType = interestType; }

        public String getStartDate() { return startDate; }
        public void setStartDate(String startDate) { this.startDate = startDate; }

        public Integer getTermMonths() { return termMonths; }
        public void setTermMonths(Integer termMonths) { this.termMonths = termMonths; }
    }

    @PostMapping
    public ResponseEntity<?> createLoan(@RequestBody CreateLoanRequest request) {
        Borrower borrower = borrowerRepository.findById(request.getBorrowerId()).orElse(null);
        if (borrower == null) {
            return ResponseEntity.badRequest().body("Borrower not found with ID: " + request.getBorrowerId());
        }

        LocalDate startDate = LocalDate.parse(request.getStartDate());
        Loan loan = new Loan(
                borrower,
                request.getPrincipal(),
                request.getInterestRate(),
                request.getRateType(),
                request.getInterestType(),
                startDate,
                request.getTermMonths()
        );

        return ResponseEntity.ok(loanRepository.save(loan));
    }

    @GetMapping("/{id}/calculate")
    public ResponseEntity<CalculationBreakdown> calculateLoan(@PathVariable Long id, @RequestParam(required = false) String date) {
        Loan loan = loanRepository.findById(id).orElse(null);
        if (loan == null) {
            return ResponseEntity.notFound().build();
        }

        LocalDate targetDate = LocalDate.now();
        if (date != null && !date.trim().isEmpty()) {
            targetDate = LocalDate.parse(date);
        }

        CalculationBreakdown breakdown = financialService.calculateOutstanding(loan, targetDate);
        return ResponseEntity.ok(breakdown);
    }

    @PostMapping("/{id}/settle")
    public ResponseEntity<?> settleLoan(@PathVariable Long id) {
        Loan loan = loanRepository.findById(id).orElse(null);
        if (loan == null) {
            return ResponseEntity.notFound().build();
        }
        loan.setStatus("PAID");
        return ResponseEntity.ok(loanRepository.save(loan));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteLoan(@PathVariable Long id) {
        if (loanRepository.existsById(id)) {
            loanRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
