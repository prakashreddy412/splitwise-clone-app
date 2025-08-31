package com.splitwise.controller;

import com.splitwise.dto.AuthResponse;
import com.splitwise.dto.LoginRequest;
import com.splitwise.dto.SignupRequest;
import com.splitwise.dto.UserDto;
import com.splitwise.model.User;
import com.splitwise.security.JwtTokenProvider;
import com.splitwise.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest loginRequest) {
        try {
            User user = userService.findByEmail(loginRequest.getEmail())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            if (!userService.validatePassword(loginRequest.getPassword(), user.getPassword())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new AuthResponse(null, null, "Invalid email or password"));
            }

            String jwt = tokenProvider.generateToken(user.getId());
            UserDto userDto = new UserDto(user);

            return ResponseEntity.ok(new AuthResponse(jwt, userDto, "Login successful"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new AuthResponse(null, null, "Invalid email or password"));
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@Valid @RequestBody SignupRequest signupRequest) {
        try {
            User user = userService.createUser(
                    signupRequest.getName(),
                    signupRequest.getEmail(),
                    signupRequest.getPassword()
            );

            String jwt = tokenProvider.generateToken(user.getId());
            UserDto userDto = new UserDto(user);

            return ResponseEntity.ok(new AuthResponse(jwt, userDto, "User registered successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new AuthResponse(null, null, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new AuthResponse(null, null, "Registration failed"));
        }
    }
}