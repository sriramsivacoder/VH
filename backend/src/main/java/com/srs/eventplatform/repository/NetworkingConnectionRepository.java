package com.srs.eventplatform.repository;

import com.srs.eventplatform.model.ConnectionStatus;
import com.srs.eventplatform.model.Event;
import com.srs.eventplatform.model.NetworkingConnection;
import com.srs.eventplatform.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NetworkingConnectionRepository extends JpaRepository<NetworkingConnection, Long> {

    List<NetworkingConnection> findByRecipientAndStatusOrderByCreatedAtDesc(User recipient, ConnectionStatus status);

    @Query("SELECT c FROM NetworkingConnection c WHERE c.requester = :user OR c.recipient = :user ORDER BY c.createdAt DESC")
    List<NetworkingConnection> findByUserInvolved(@Param("user") User user);

    @Query("SELECT c FROM NetworkingConnection c WHERE c.event = :event AND ((c.requester = :u1 AND c.recipient = :u2) OR (c.requester = :u2 AND c.recipient = :u1)) AND c.status IN ('PENDING', 'ACCEPTED')")
    Optional<NetworkingConnection> findActiveConnectionBetweenUsers(
            @Param("u1") User u1,
            @Param("u2") User u2,
            @Param("event") Event event
    );

    long countByEvent(Event event);

    long countByEventAndStatus(Event event, ConnectionStatus status);

    @Query("SELECT COUNT(c) FROM NetworkingConnection c WHERE (c.requester = :user OR c.recipient = :user) AND c.status = 'ACCEPTED'")
    long countAcceptedByUser(@Param("user") User user);

    @Query("SELECT COUNT(c) FROM NetworkingConnection c WHERE c.requester = :user")
    long countRequestsSentByUser(@Param("user") User user);
}
