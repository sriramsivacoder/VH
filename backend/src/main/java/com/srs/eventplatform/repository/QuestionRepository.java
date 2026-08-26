package com.srs.eventplatform.repository;

import com.srs.eventplatform.model.Question;
import com.srs.eventplatform.model.QuestionStatus;
import com.srs.eventplatform.model.Session;
import com.srs.eventplatform.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findBySessionOrderByCreatedAtDesc(Session session);
    List<Question> findBySessionAndStatusNotOrderByCreatedAtDesc(Session session, QuestionStatus status);
    List<Question> findBySessionIdOrderByCreatedAtDesc(Long sessionId);
    long countBySession(Session session);
    long countBySessionIn(List<Session> sessions);
    long countByUser(User user);
}
