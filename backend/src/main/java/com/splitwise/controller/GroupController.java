package com.splitwise.controller;

import com.splitwise.dto.GroupRequest;
import com.splitwise.model.Group;
import com.splitwise.security.UserPrincipal;
import com.splitwise.service.GroupService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
@RequestMapping("/api/groups")
public class GroupController {

    @Autowired
    private GroupService groupService;

    @GetMapping
    public ResponseEntity<List<Group>> getUserGroups(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<Group> groups = groupService.findByMember(userPrincipal.getId());
        return ResponseEntity.ok(groups);
    }

    @GetMapping("/{groupId}")
    public ResponseEntity<Group> getGroup(@PathVariable Long groupId,
                                        @AuthenticationPrincipal UserPrincipal userPrincipal) {
        Group group = groupService.findById(groupId)
                .orElse(null);
        
        if (group == null || !group.getMemberIds().contains(userPrincipal.getId())) {
            return ResponseEntity.notFound().build();
        }
        
        return ResponseEntity.ok(group);
    }

    @PostMapping
    public ResponseEntity<Group> createGroup(@Valid @RequestBody GroupRequest groupRequest,
                                           @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            Group group = groupService.createGroup(
                    groupRequest.getName(),
                    groupRequest.getDescription(),
                    userPrincipal.getId()
            );
            return ResponseEntity.ok(group);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{groupId}")
    public ResponseEntity<Group> updateGroup(@PathVariable Long groupId,
                                           @Valid @RequestBody GroupRequest groupRequest,
                                           @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            Group group = groupService.updateGroup(
                    groupId,
                    groupRequest.getName(),
                    groupRequest.getDescription(),
                    userPrincipal.getId()
            );
            return ResponseEntity.ok(group);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/{groupId}/members/{memberId}")
    public ResponseEntity<Group> addMember(@PathVariable Long groupId,
                                         @PathVariable Long memberId,
                                         @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            // Check if user is a member of the group
            Group group = groupService.findById(groupId).orElse(null);
            if (group == null || !group.getMemberIds().contains(userPrincipal.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            
            Group updatedGroup = groupService.addMember(groupId, memberId);
            return ResponseEntity.ok(updatedGroup);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{groupId}/members/{memberId}")
    public ResponseEntity<Group> removeMember(@PathVariable Long groupId,
                                            @PathVariable Long memberId,
                                            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            // Check if user is the creator of the group
            Group group = groupService.findById(groupId).orElse(null);
            if (group == null || !group.getCreatedBy().equals(userPrincipal.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            
            Group updatedGroup = groupService.removeMember(groupId, memberId);
            return ResponseEntity.ok(updatedGroup);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{groupId}")
    public ResponseEntity<Void> deleteGroup(@PathVariable Long groupId,
                                          @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            groupService.deleteGroup(groupId, userPrincipal.getId());
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}