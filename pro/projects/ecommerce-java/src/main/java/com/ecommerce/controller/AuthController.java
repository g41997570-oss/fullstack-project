package com.ecommerce.controller;

import com.ecommerce.model.User;
import com.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    private User currentUser = null;

    // ✅ REGISTER
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        Optional<User> existingUser = userRepository.findByEmail(user.getEmail());
        if (existingUser.isPresent()) {
            return ResponseEntity.badRequest().body("Email already taken");
        }
        
        if (user.getRole() == null) {
            user.setRole("USER");
        }
        
        User savedUser = userRepository.save(user);
        currentUser = savedUser;
        return ResponseEntity.ok(savedUser);
    }

    // ✅ LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginData) {
        Optional<User> optUser = userRepository.findByEmail(loginData.getEmail());
        if (optUser.isEmpty()) {
            return ResponseEntity.badRequest().body("Invalid credentials");
        }
        
        User u = optUser.get();
        if (u.getPassword().equals(loginData.getPassword())) {
            currentUser = u;
            return ResponseEntity.ok(u);
        }
        return ResponseEntity.badRequest().body("Invalid credentials");
    }

    // ✅ GET CURRENT USER
    @GetMapping("/me")
    public User getCurrentUser() {
        return currentUser;
    }

    // ✅ LOGOUT
    @PostMapping("/logout")
    public void logout() {
        currentUser = null;
    }
}