package com.srs.eventplatform.repository;

import com.srs.eventplatform.model.Poll;
import com.srs.eventplatform.model.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PollRepository extends JpaRepository<Poll, Long> {
    List<Poll> findBySessionOrderByCreatedAtDesc(Session session);
    List<Poll> findBySessionIdOrderByCreatedAtDesc(Long sessionId);
    long countBySession(Session session);
    long countBySessionIn(List<Session> sessions);
}
