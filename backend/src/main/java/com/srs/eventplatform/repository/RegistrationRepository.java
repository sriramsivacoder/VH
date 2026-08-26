package com.srs.eventplatform.repository;

import com.srs.eventplatform.model.Event;
import com.srs.eventplatform.model.Registration;
import com.srs.eventplatform.model.RegistrationStatus;
import com.srs.eventplatform.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    Optional<Registration> findByUserAndEvent(User user, Event event);

    Optional<Registration> findByUserIdAndEventId(Long userId, Long eventId);

    List<Registration> findByUserOrderByRegistrationDateDesc(User user);

    List<Registration> findByEventOrderByRegistrationDateDesc(Event event);

    long countByEventAndStatus(Event event, RegistrationStatus status);

    boolean existsByUserAndEventAndStatus(User user, Event event, RegistrationStatus status);

    boolean existsByUserAndEvent(User user, Event event);

    boolean existsByEvent(Event event);

    boolean existsByUser(User user);

    long countByUserAndStatus(User user, RegistrationStatus status);
}
