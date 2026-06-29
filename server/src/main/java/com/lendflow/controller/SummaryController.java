package com.lendflow.controller;

import com.lendflow.model.Loan;
import com.lendflow.repository.LoanRepository;
import com.lendflow.repository.PaymentRepository;
import com.lendflow.service.FinancialService;
import com.lendflow.service.FinancialService.CalculationBreakdown;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/summary")
@CrossOrigin(origins = "*")
public class SummaryController {

    @Autowired
    private LoanRepository loanRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private FinancialService financialService;

    @GetMapping
    public Map<String, Object> getSummary() {
        List<Loan> allLoans = loanRepository.findAll();
        List<com.lendflow.model.Payment> allPayments = paymentRepository.findAll();

        // Group payments by loan ID in memory to avoid N+1 query issue
        java.util.Map<Long, List<com.lendflow.model.Payment>> paymentsByLoanId = allPayments.stream()
                .filter(p -> p.getLoan() != null)
                .collect(java.util.stream.Collectors.groupingBy(p -> p.getLoan().getId()));
        
        long totalBorrowers = allLoans.stream()
                .map(loan -> loan.getBorrower().getId())
                .distinct()
                .count();

        long activeLoansCount = allLoans.stream()
                .filter(loan -> "ACTIVE".equalsIgnoreCase(loan.getStatus()))
                .count();

        double totalPrincipalLent = 0.0;
        double totalInterestAccrued = 0.0;
        double totalOwed = 0.0;
        double totalPaid = 0.0;
        double netOutstanding = 0.0;

        LocalDate today = LocalDate.now();

        for (Loan loan : allLoans) {
            List<com.lendflow.model.Payment> loanPayments = paymentsByLoanId.getOrDefault(loan.getId(), java.util.Collections.emptyList());
            CalculationBreakdown breakdown = financialService.calculateOutstanding(loan, loanPayments, today);
            
            if ("ACTIVE".equalsIgnoreCase(loan.getStatus())) {
                totalPrincipalLent += breakdown.getPrincipal();
                totalInterestAccrued += breakdown.getInterestAccrued();
                totalOwed += breakdown.getTotalOwed();
                netOutstanding += breakdown.getRemainingBalance();
            }
            totalPaid += breakdown.getTotalPaid();
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalBorrowers", totalBorrowers);
        summary.put("activeLoansCount", activeLoansCount);
        summary.put("totalPrincipalLent", round(totalPrincipalLent));
        summary.put("totalInterestAccrued", round(totalInterestAccrued));
        summary.put("totalOwed", round(totalOwed));
        summary.put("totalPaid", round(totalPaid));
        summary.put("netOutstanding", round(netOutstanding));

        return summary;
    }

    private double round(double val) {
        return BigDecimal.valueOf(val).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }
}
