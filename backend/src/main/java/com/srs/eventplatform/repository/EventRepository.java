package com.srs.eventplatform.repository;

import com.srs.eventplatform.model.Event;
import com.srs.eventplatform.model.EventStatus;
import com.srs.eventplatform.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByStatus(EventStatus status);

    List<Event> findByOrganizer(User organizer);

    boolean existsByOrganizer(User organizer);
}
