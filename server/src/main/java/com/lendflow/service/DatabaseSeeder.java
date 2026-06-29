package com.lendflow.service;

import com.lendflow.model.Borrower;
import com.lendflow.model.Loan;
import com.lendflow.model.Payment;
import com.lendflow.model.User;
import com.lendflow.repository.BorrowerRepository;
import com.lendflow.repository.LoanRepository;
import com.lendflow.repository.PaymentRepository;
import com.lendflow.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private BorrowerRepository borrowerRepository;

    @Autowired
    private LoanRepository loanRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        // Seed default user if none exists
        if (userRepository.count() == 0) {
            org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder passwordEncoder = 
                    new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
            userRepository.save(new User(
                    "grandfather",
                    passwordEncoder.encode("secure123"),
                    "What was the name of your first school?",
                    passwordEncoder.encode("high school")
            ));
            System.out.println(">>> Seeded default user profile (grandfather / secure123) successfully with BCrypt!");
        }

        // Seed default borrowers and loans if empty
        if (borrowerRepository.count() == 0) {
            // Seed Borrowers
            Borrower b1 = borrowerRepository.save(new Borrower("Ramesh Kumar", "9876543210", "ramesh@example.com", "Local grocery store owner. Pays on time."));
            Borrower b2 = borrowerRepository.save(new Borrower("Suresh Singh", "8765432109", "suresh@example.com", "Vegetable wholesaler. Takes short term credits."));
            Borrower b3 = borrowerRepository.save(new Borrower("Anitha Reddy", "7654321098", "anitha@example.com", "Boutique entrepreneur. Long term relationship."));

            // Seed Loans
            Loan l1 = loanRepository.save(new Loan(b1, 5000.0, 2.0, "MONTHLY", "SIMPLE", LocalDate.now().minusMonths(3), 6));
            Loan l2 = loanRepository.save(new Loan(b2, 10000.0, 1.5, "MONTHLY", "COMPOUND", LocalDate.now().minusMonths(2), 12));
            Loan l3 = loanRepository.save(new Loan(b3, 8000.0, 12.0, "ANNUAL", "SIMPLE", LocalDate.now().minusMonths(5), 12));

            // Seed Payments
            paymentRepository.save(new Payment(l1, 500.0, LocalDate.now().minusMonths(1), "Cash payment at shop"));
            paymentRepository.save(new Payment(l2, 1500.0, LocalDate.now().minusMonths(1), "Online bank transfer"));

            System.out.println(">>> Database Seeded successfully with borrowers, loans, and payments!");
        }
    }
}