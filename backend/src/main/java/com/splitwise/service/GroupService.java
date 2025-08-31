package com.splitwise.service;

import com.splitwise.model.Group;
import com.splitwise.model.User;
import com.splitwise.repository.GroupRepository;
import com.splitwise.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class GroupService {

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private UserRepository userRepository;

    public Group createGroup(String name, String description, Long createdBy) {
        Group group = new Group(name, description, createdBy);
        group.setAvatar("https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop");
        
        Group savedGroup = groupRepository.save(group);
        
        // Add group to user's group list
        User user = userRepository.findById(createdBy).orElse(null);
        if (user != null) {
            user.getGroupIds().add(savedGroup.getId());
            userRepository.save(user);
        }
        
        return savedGroup;
    }

    public Optional<Group> findById(Long id) {
        return groupRepository.findById(id);
    }

    public List<Group> findByMember(Long userId) {
        return groupRepository.findByMemberIdsContaining(userId);
    }

    public List<Group> findByCreator(Long userId) {
        return groupRepository.findByCreatedBy(userId);
    }

    public Group addMember(Long groupId, Long userId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));
        
        if (!group.getMemberIds().contains(userId)) {
            group.getMemberIds().add(userId);
            
            // Add group to user's group list
            User user = userRepository.findById(userId).orElse(null);
            if (user != null) {
                user.getGroupIds().add(groupId);
                userRepository.save(user);
            }
        }
        
        return groupRepository.save(group);
    }

    public Group removeMember(Long groupId, Long userId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));
        
        // Don't allow removing the creator
        if (group.getCreatedBy().equals(userId)) {
            throw new RuntimeException("Cannot remove group creator");
        }
        
        group.getMemberIds().remove(userId);
        
        // Remove group from user's group list
        User user = userRepository.findById(userId).orElse(null);
        if (user != null) {
            user.getGroupIds().remove(groupId);
            userRepository.save(user);
        }
        
        return groupRepository.save(group);
    }

    public void deleteGroup(Long groupId, Long userId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));
        
        // Only creator can delete group
        if (!group.getCreatedBy().equals(userId)) {
            throw new RuntimeException("Only group creator can delete the group");
        }
        
        // Remove group from all members' group lists
        for (Long memberId : group.getMemberIds()) {
            User member = userRepository.findById(memberId).orElse(null);
            if (member != null) {
                member.getGroupIds().remove(groupId);
                userRepository.save(member);
            }
        }
        
        groupRepository.delete(group);
    }

    public Group updateGroup(Long groupId, String name, String description, Long userId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));
        
        // Only creator can update group
        if (!group.getCreatedBy().equals(userId)) {
            throw new RuntimeException("Only group creator can update the group");
        }
        
        if (name != null) {
            group.setName(name);
        }
        if (description != null) {
            group.setDescription(description);
        }
        
        return groupRepository.save(group);
    }
}