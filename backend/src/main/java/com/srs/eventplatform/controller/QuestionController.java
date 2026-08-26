package com.srs.eventplatform.controller;

import com.srs.eventplatform.dto.QuestionCreateRequest;
import com.srs.eventplatform.dto.QuestionResponse;
import com.srs.eventplatform.model.User;
import com.srs.eventplatform.service.QuestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    @PostMapping("/api/sessions/{sessionId}/questions")
    public ResponseEntity<QuestionResponse> submitQuestion(
            @PathVariable Long sessionId,
            @Valid @RequestBody QuestionCreateRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(questionService.submitQuestion(sessionId, request, user));
    }

    @GetMapping("/api/sessions/{sessionId}/questions")
    public ResponseEntity<List<QuestionResponse>> getSessionQuestions(
            @PathVariable Long sessionId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(questionService.getSessionQuestions(sessionId, user));
    }

    @PatchMapping("/api/questions/{questionId}/answer")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<QuestionResponse> answerQuestion(
            @PathVariable Long questionId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(questionService.answerQuestion(questionId, user));
    }

    @PatchMapping("/api/questions/{questionId}/hide")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<QuestionResponse> hideQuestion(
            @PathVariable Long questionId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(questionService.hideQuestion(questionId, user));
    }
}
