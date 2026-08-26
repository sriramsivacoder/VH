package com.srs.eventplatform.repository;

import com.srs.eventplatform.model.EngagementAnalytics;
import com.srs.eventplatform.model.EngagementType;
import com.srs.eventplatform.model.Event;
import com.srs.eventplatform.model.Session;
import com.srs.eventplatform.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EngagementAnalyticsRepository extends JpaRepository<EngagementAnalytics, Long> {

    long countByEventAndEngagementType(Event event, EngagementType type);

    long countBySessionAndEngagementType(Session session, EngagementType type);

    long countByUserAndEngagementType(User user, EngagementType type);

    long countByEvent(Event event);

    long countBySession(Session session);

    @Query("SELECT COUNT(DISTINCT ea.user.id) FROM EngagementAnalytics ea WHERE ea.event = :event AND ea.user IS NOT NULL")
    long countDistinctUsersByEvent(@Param("event") Event event);

    @Query("SELECT COUNT(DISTINCT ea.user.id) FROM EngagementAnalytics ea WHERE ea.session = :session AND ea.user IS NOT NULL")
    long countDistinctUsersBySession(@Param("session") Session session);

    @Query("SELECT COUNT(DISTINCT ea.session.id) FROM EngagementAnalytics ea WHERE ea.user = :user AND ea.session IS NOT NULL AND ea.engagementType = :type")
    long countDistinctSessionsByUserAndEngagementType(@Param("user") User user, @Param("type") EngagementType type);

    List<EngagementAnalytics> findByEventOrderByTimestampDesc(Event event);

    List<EngagementAnalytics> findBySessionOrderByTimestampDesc(Session session);
}
