package com.splitwise.controller;

import com.splitwise.dto.UserDto;
import com.splitwise.model.User;
import com.splitwise.security.UserPrincipal;
import com.splitwise.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        User user = userService.findById(userPrincipal.getId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(new UserDto(user));
    }

    @GetMapping("/friends")
    public ResponseEntity<List<UserDto>> getFriends(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        User user = userService.findById(userPrincipal.getId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        List<User> friends = userService.findByIds(user.getFriendIds());
        List<UserDto> friendDtos = friends.stream()
                .map(UserDto::new)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(friendDtos);
    }

    @PostMapping("/friends/{friendId}")
    public ResponseEntity<UserDto> addFriend(@AuthenticationPrincipal UserPrincipal userPrincipal,
                                           @PathVariable Long friendId) {
        try {
            User updatedUser = userService.addFriend(userPrincipal.getId(), friendId);
            return ResponseEntity.ok(new UserDto(updatedUser));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/friends/{friendId}")
    public ResponseEntity<UserDto> removeFriend(@AuthenticationPrincipal UserPrincipal userPrincipal,
                                              @PathVariable Long friendId) {
        try {
            User updatedUser = userService.removeFriend(userPrincipal.getId(), friendId);
            return ResponseEntity.ok(new UserDto(updatedUser));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<UserDto>> searchUsers(@RequestParam String email) {
        List<User> users = userService.searchByEmail(email);
        List<UserDto> userDtos = users.stream()
                .map(UserDto::new)
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(userDtos);
    }
}