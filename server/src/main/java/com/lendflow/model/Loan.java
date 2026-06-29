package com.lendflow.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "loans")
public class Loan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "borrower_id", nullable = false)
    private Borrower borrower;

    @Column(nullable = false)
    private Double principal;

    @Column(name = "interest_rate", nullable = false)
    private Double interestRate;

    @Column(name = "rate_type", nullable = false)
    private String rateType; // "MONTHLY" or "ANNUAL"

    @Column(name = "interest_type", nullable = false)
    private String interestType; // "SIMPLE" or "COMPOUND"

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "term_months")
    private Integer termMonths; // Expected duration in months

    @Column(nullable = false)
    private String status = "ACTIVE"; // "ACTIVE" or "PAID"

    @OneToMany(mappedBy = "loan", cascade = CascadeType.ALL, orphanRemoval = true)
    private java.util.List<Payment> payments;

    public Loan() {}

    public Loan(Borrower borrower, Double principal, Double interestRate, String rateType, String interestType, LocalDate startDate, Integer termMonths) {
        this.borrower = borrower;
        this.principal = principal;
        this.interestRate = interestRate;
        this.rateType = rateType;
        this.interestType = interestType;
        this.startDate = startDate;
        this.termMonths = termMonths;
        this.status = "ACTIVE";
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Borrower getBorrower() { return borrower; }
    public void setBorrower(Borrower borrower) { this.borrower = borrower; }

    public Double getPrincipal() { return principal; }
    public void setPrincipal(Double principal) { this.principal = principal; }

    public Double getInterestRate() { return interestRate; }
    public void setInterestRate(Double interestRate) { this.interestRate = interestRate; }

    public String getRateType() { return rateType; }
    public void setRateType(String rateType) { this.rateType = rateType; }

    public String getInterestType() { return interestType; }
    public void setInterestType(String interestType) { this.interestType = interestType; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public Integer getTermMonths() { return termMonths; }
    public void setTermMonths(Integer termMonths) { this.termMonths = termMonths; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
