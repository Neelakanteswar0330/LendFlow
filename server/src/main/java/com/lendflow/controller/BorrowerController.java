package com.lendflow.controller;

import com.lendflow.model.Borrower;
import com.lendflow.repository.BorrowerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/borrowers")
@CrossOrigin(origins = "*")
public class BorrowerController {

    @Autowired
    private BorrowerRepository borrowerRepository;

    @GetMapping
    public List<Borrower> getAllBorrowers(@RequestParam(required = false) String search) {
        if (search != null && !search.trim().isEmpty()) {
            return borrowerRepository.findByNameContainingIgnoreCase(search);
        }
        return borrowerRepository.findAll();
    }

    @PostMapping
    public Borrower createBorrower(@RequestBody Borrower borrower) {
        return borrowerRepository.save(borrower);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Borrower> getBorrowerById(@PathVariable Long id) {
        return borrowerRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBorrower(@PathVariable Long id) {
        if (borrowerRepository.existsById(id)) {
            borrowerRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
