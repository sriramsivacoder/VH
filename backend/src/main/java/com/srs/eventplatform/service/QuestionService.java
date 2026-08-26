package com.srs.eventplatform.service;

import com.srs.eventplatform.dto.QuestionCreateRequest;
import com.srs.eventplatform.dto.QuestionResponse;
import com.srs.eventplatform.model.*;
import com.srs.eventplatform.repository.EngagementAnalyticsRepository;
import com.srs.eventplatform.repository.QuestionRepository;
import com.srs.eventplatform.repository.SessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final SessionRepository sessionRepository;
    private final EngagementAnalyticsRepository analyticsRepository;

    @Transactional
    public QuestionResponse submitQuestion(Long sessionId, QuestionCreateRequest request, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        if (request.getQuestionText() == null || request.getQuestionText().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question text cannot be blank");
        }

        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));

        Question question = Question.builder()
                .session(session)
                .user(currentUser)
                .questionText(request.getQuestionText().trim())
                .status(QuestionStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        Question saved = questionRepository.save(question);

        EngagementAnalytics analytics = EngagementAnalytics.builder()
                .event(session.getEvent())
                .session(session)
                .user(currentUser)
                .engagementType(EngagementType.QUESTION_SUBMITTED)
                .timestamp(LocalDateTime.now())
                .build();
        analyticsRepository.save(analytics);

        return toQuestionResponse(saved);
    }

    public List<QuestionResponse> getSessionQuestions(Long sessionId, User currentUser) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));

        boolean canModerate = false;
        if (currentUser != null) {
            boolean isOwner = session.getEvent().getOrganizer().getId().equals(currentUser.getId());
            boolean isAdmin = currentUser.getRole() == Role.ADMIN;
            canModerate = isOwner || isAdmin;
        }

        List<Question> questions = canModerate
                ? questionRepository.findBySessionOrderByCreatedAtDesc(session)
                : questionRepository.findBySessionAndStatusNotOrderByCreatedAtDesc(session, QuestionStatus.HIDDEN);

        return questions.stream()
                .map(this::toQuestionResponse)
                .toList();
    }

    @Transactional
    public QuestionResponse answerQuestion(Long questionId, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));

        verifyEventOwnership(question.getSession().getEvent(), currentUser);

        question.setStatus(QuestionStatus.ANSWERED);
        return toQuestionResponse(questionRepository.save(question));
    }

    @Transactional
    public QuestionResponse hideQuestion(Long questionId, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));

        verifyEventOwnership(question.getSession().getEvent(), currentUser);

        question.setStatus(QuestionStatus.HIDDEN);
        return toQuestionResponse(questionRepository.save(question));
    }

    private void verifyEventOwnership(Event event, User currentUser) {
        boolean isOwner = event.getOrganizer().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to moderate questions for this event");
        }
    }

    private QuestionResponse toQuestionResponse(Question question) {
        String userName = question.getUser() != null
                ? question.getUser().getFirstName() + " " + question.getUser().getLastName()
                : "Anonymous";

        Long userId = question.getUser() != null ? question.getUser().getId() : null;

        return QuestionResponse.builder()
                .id(question.getId())
                .sessionId(question.getSession().getId())
                .questionText(question.getQuestionText())
                .userId(userId)
                .userName(userName)
                .status(question.getStatus())
                .createdAt(question.getCreatedAt())
                .build();
    }
}
