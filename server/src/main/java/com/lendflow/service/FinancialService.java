package com.lendflow.service;

import com.lendflow.model.Loan;
import com.lendflow.model.Payment;
import com.lendflow.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class FinancialService {

    @Autowired
    private PaymentRepository paymentRepository;

    public static class CalculationBreakdown {
        private double principal;
        private double rate;
        private String ratePeriod; // MONTHLY or ANNUAL
        private String interestType; // SIMPLE or COMPOUND
        private LocalDate startDate;
        private LocalDate calculationDate;
        private long daysElapsed;
        private double tValue; // months or years
        private double interestAccrued;
        private double totalOwed; // Principal + Interest
        private double totalPaid;
        private double remainingBalance;
        private String formulaText;
        private String calculationSteps;

        // Getters and Setters
        public double getPrincipal() { return principal; }
        public void setPrincipal(double principal) { this.principal = principal; }

        public double getRate() { return rate; }
        public void setRate(double rate) { this.rate = rate; }

        public String getRatePeriod() { return ratePeriod; }
        public void setRatePeriod(String ratePeriod) { this.ratePeriod = ratePeriod; }

        public String getInterestType() { return interestType; }
        public void setInterestType(String interestType) { this.interestType = interestType; }

        public LocalDate getStartDate() { return startDate; }
        public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

        public LocalDate getCalculationDate() { return calculationDate; }
        public void setCalculationDate(LocalDate calculationDate) { this.calculationDate = calculationDate; }

        public long getDaysElapsed() { return daysElapsed; }
        public void setDaysElapsed(long daysElapsed) { this.daysElapsed = daysElapsed; }

        public double gettValue() { return tValue; }
        public void settValue(double tValue) { this.tValue = tValue; }

        public double getInterestAccrued() { return interestAccrued; }
        public void setInterestAccrued(double interestAccrued) { this.interestAccrued = interestAccrued; }

        public double getTotalOwed() { return totalOwed; }
        public void setTotalOwed(double totalOwed) { this.totalOwed = totalOwed; }

        public double getTotalPaid() { return totalPaid; }
        public void setTotalPaid(double totalPaid) { this.totalPaid = totalPaid; }

        public double getRemainingBalance() { return remainingBalance; }
        public void setRemainingBalance(double remainingBalance) { this.remainingBalance = remainingBalance; }

        public String getFormulaText() { return formulaText; }
        public void setFormulaText(String formulaText) { this.formulaText = formulaText; }

        public String getCalculationSteps() { return calculationSteps; }
        public void setCalculationSteps(String calculationSteps) { this.calculationSteps = calculationSteps; }
    }

    public CalculationBreakdown calculateOutstanding(Loan loan, LocalDate calcDate) {
        List<Payment> payments = paymentRepository.findByLoanId(loan.getId());
        return calculateOutstanding(loan, payments, calcDate);
    }

    public CalculationBreakdown calculateOutstanding(Loan loan, List<Payment> payments, LocalDate calcDate) {
        CalculationBreakdown breakdown = new CalculationBreakdown();
        
        double p = loan.getPrincipal();
        double r = loan.getInterestRate();
        String ratePeriod = loan.getRateType();
        String interestType = loan.getInterestType();
        LocalDate startDate = loan.getStartDate();
        
        long days = ChronoUnit.DAYS.between(startDate, calcDate);
        if (days < 0) days = 0; // prevent negative calculations if calcDate is before startDate

        double t;
        String periodName;
        if ("MONTHLY".equalsIgnoreCase(ratePeriod)) {
            t = days / 30.4375;
            periodName = "months";
        } else {
            t = days / 365.0;
            periodName = "years";
        }

        double interest = 0.0;
        String formula = "";
        String steps = "";

        if ("SIMPLE".equalsIgnoreCase(interestType)) {
            formula = "I = (P * R * T) / 100";
            interest = (p * r * t) / 100.0;
            steps = String.format("Interest = (%.2f * %.2f%% * %.4f %s) / 100 = %.2f", p, r, t, periodName, interest);
        } else { // COMPOUND
            formula = "A = P * (1 + R/100)^T  |  I = A - P";
            double amount = p * Math.pow(1 + (r / 100.0), t);
            interest = amount - p;
            steps = String.format("Amount = %.2f * (1 + %.2f/100)^%.4f %s = %.2f | Interest = %.2f - %.2f = %.2f", 
                    p, r, t, periodName, amount, amount, p, interest);
        }

        double totalPaid = payments != null ? payments.stream().mapToDouble(Payment::getAmount).sum() : 0.0;

        // Round all financial figures to 2 decimal places
        double finalInterest = round(interest);
        double totalOwed = round(p + finalInterest);
        double remainingBalance = round(totalOwed - totalPaid);

        breakdown.setPrincipal(round(p));
        breakdown.setRate(r);
        breakdown.setRatePeriod(ratePeriod);
        breakdown.setInterestType(interestType);
        breakdown.setStartDate(startDate);
        breakdown.setCalculationDate(calcDate);
        breakdown.setDaysElapsed(days);
        breakdown.settValue(round4(t));
        breakdown.setInterestAccrued(finalInterest);
        breakdown.setTotalOwed(totalOwed);
        breakdown.setTotalPaid(round(totalPaid));
        breakdown.setRemainingBalance(remainingBalance);
        breakdown.setFormulaText(formula);
        breakdown.setCalculationSteps(steps);

        return breakdown;
    }

    private double round(double val) {
        return BigDecimal.valueOf(val).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }

    private double round4(double val) {
        return BigDecimal.valueOf(val).setScale(4, RoundingMode.HALF_UP).doubleValue();
    }
}