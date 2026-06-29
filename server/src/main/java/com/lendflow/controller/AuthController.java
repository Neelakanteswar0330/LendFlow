package com.lendflow.controller;

import com.lendflow.model.User;
import com.lendflow.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    private final org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder passwordEncoder = 
            new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();

    // In-memory registry to verify that Step 1 (Credentials) was passed before verifying MFA (Step 2)
    private static final Map<String, Boolean> mfaChallengeMap = new ConcurrentHashMap<>();
    private static final Map<String, String> tokenMap = new ConcurrentHashMap<>();

    public static boolean isValidToken(String token) {
        return tokenMap.containsKey(token);
    }

    public static class LoginRequest {
        private String username;
        private String password;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class VerifyRequest {
        private String username;
        private String answer;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getAnswer() { return answer; }
        public void setAnswer(String answer) { this.answer = answer; }
    }

    public static class RegisterRequest {
        private String username;
        private String password;
        private String securityQuestion;
        private String securityAnswer;

        // Getters and Setters
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }

        public String getSecurityQuestion() { return securityQuestion; }
        public void setSecurityQuestion(String securityQuestion) { this.securityQuestion = securityQuestion; }

        public String getSecurityAnswer() { return securityAnswer; }
        public void setSecurityAnswer(String securityAnswer) { this.securityAnswer = securityAnswer; }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        if (request.getUsername() == null || request.getUsername().trim().isEmpty() ||
            request.getPassword() == null || request.getPassword().trim().isEmpty() ||
            request.getSecurityQuestion() == null || request.getSecurityQuestion().trim().isEmpty() ||
            request.getSecurityAnswer() == null || request.getSecurityAnswer().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("All registration fields are required!");
        }

        String username = request.getUsername().trim().toLowerCase();
        if (userRepository.existsByUsername(username)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username is already taken");
        }

        User newUser = new User(
                username,
                passwordEncoder.encode(request.getPassword()), // BCrypt hash password
                request.getSecurityQuestion().trim(),
                passwordEncoder.encode(request.getSecurityAnswer().trim().toLowerCase()) // BCrypt hash lowercase answer
        );

        userRepository.save(newUser);
        return ResponseEntity.ok(Map.of("status", "REGISTERED"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        String username = request.getUsername().trim().toLowerCase();
        Optional<User> userOpt = userRepository.findByUsername(username);

        if (userOpt.isPresent() && passwordEncoder.matches(request.getPassword(), userOpt.get().getPassword())) {
            User user = userOpt.get();
            // Flag that Step 1 has passed
            mfaChallengeMap.put(username, true);

            // Secure challenge initialized log (no answers printed)
            System.out.println(">>> [SECURITY MFA] Security challenge initialized for " + username);

            return ResponseEntity.ok(Map.of(
                    "status", "MFA_REQUIRED",
                    "username", username,
                    "question", user.getSecurityQuestion()
            ));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid username or password");
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verify(@RequestBody VerifyRequest request) {
        String username = request.getUsername().trim().toLowerCase();
        Boolean step1Passed = mfaChallengeMap.get(username);

        if (step1Passed != null && step1Passed) {
            Optional<User> userOpt = userRepository.findByUsername(username);
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                String correctAnswer = user.getSecurityAnswer();
                String userAnswer = request.getAnswer();

                if (userAnswer != null && passwordEncoder.matches(userAnswer.trim().toLowerCase(), correctAnswer)) {
                    // Answer is correct! Generate secure session token
                    String token = "LF-SESSION-" + UUID.randomUUID().toString();
                    tokenMap.put(token, username);
                    mfaChallengeMap.remove(username); // Consume challenge state

                    return ResponseEntity.ok(Map.of(
                             "status", "SUCCESS",
                             "token", token,
                             "username", username
                    ));
                }
            }
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Incorrect answer to security question");
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            tokenMap.remove(token);
        }
        return ResponseEntity.ok(Map.of("status", "LOGGED_OUT"));
    }
}
