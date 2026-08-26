package com.srs.eventplatform.repository;

import com.srs.eventplatform.model.Event;
import com.srs.eventplatform.model.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SessionRepository extends JpaRepository<Session, Long> {

    List<Session> findByEventOrderByStartTimeAsc(Event event);

    List<Session> findByEventIdOrderByStartTimeAsc(Long eventId);

    boolean existsByEvent(Event event);

    long countByEvent(Event event);
}
