package com.srs.eventplatform.service;

import com.srs.eventplatform.dto.*;
import com.srs.eventplatform.model.*;
import com.srs.eventplatform.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final EngagementAnalyticsRepository analyticsRepository;
    private final EventRepository eventRepository;
    private final SessionRepository sessionRepository;
    private final PollRepository pollRepository;
    private final PollVoteRepository pollVoteRepository;
    private final QuestionRepository questionRepository;
    private final RegistrationRepository registrationRepository;
    private final NetworkingConnectionRepository connectionRepository;
    private final UserRepository userRepository;

    public EventAnalyticsResponse getEventAnalytics(Long eventId, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        verifyEventOwnership(event, currentUser);

        List<Session> sessions = sessionRepository.findByEventOrderByStartTimeAsc(event);
        long totalRegistrations = registrationRepository.countByEventAndStatus(event, RegistrationStatus.REGISTERED);
        long totalSessions = sessions.size();

        long totalPolls = 0;
        long totalPollVotes = 0;
        long totalQuestions = 0;
        List<SessionAnalyticsResponse> breakdown = new ArrayList<>();

        if (!sessions.isEmpty()) {
            totalPolls = pollRepository.countBySessionIn(sessions);
            totalQuestions = questionRepository.countBySessionIn(sessions);

            List<Poll> allPolls = new ArrayList<>();
            for (Session s : sessions) {
                List<Poll> sessionPolls = pollRepository.findBySessionOrderByCreatedAtDesc(s);
                allPolls.addAll(sessionPolls);

                long sViews = analyticsRepository.countBySessionAndEngagementType(s, EngagementType.SESSION_VIEW);
                long sJoins = analyticsRepository.countBySessionAndEngagementType(s, EngagementType.SESSION_JOIN);
                long sPollVotes = sessionPolls.isEmpty() ? 0 : pollVoteRepository.countByPollIn(sessionPolls);
                long sQuestions = questionRepository.countBySession(s);
                long sParticipants = analyticsRepository.countDistinctUsersBySession(s);

                breakdown.add(SessionAnalyticsResponse.builder()
                        .sessionId(s.getId())
                        .sessionTitle(s.getTitle())
                        .sessionViews(sViews)
                        .sessionJoins(sJoins)
                        .pollVotes(sPollVotes)
                        .questions(sQuestions)
                        .uniqueParticipants(sParticipants)
                        .build());
            }

            if (!allPolls.isEmpty()) {
                totalPollVotes = pollVoteRepository.countByPollIn(allPolls);
            }
        }

        long totalNetworking = connectionRepository.countByEvent(event);
        long uniqueParticipants = analyticsRepository.countDistinctUsersByEvent(event);
        if (uniqueParticipants < totalRegistrations) {
            uniqueParticipants = totalRegistrations;
        }

        return EventAnalyticsResponse.builder()
                .eventId(event.getId())
                .eventTitle(event.getTitle())
                .totalRegistrations(totalRegistrations)
                .totalSessions(totalSessions)
                .totalPolls(totalPolls)
                .totalPollVotes(totalPollVotes)
                .totalQuestions(totalQuestions)
                .totalNetworkingRequests(totalNetworking)
                .uniqueParticipants(uniqueParticipants)
                .sessionBreakdown(breakdown)
                .build();
    }

    public SessionAnalyticsResponse getSessionAnalytics(Long sessionId, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));

        verifyEventOwnership(session.getEvent(), currentUser);

        List<Poll> sessionPolls = pollRepository.findBySessionOrderByCreatedAtDesc(session);
        long pollVotes = sessionPolls.isEmpty() ? 0 : pollVoteRepository.countByPollIn(sessionPolls);
        long questions = questionRepository.countBySession(session);
        long sessionViews = analyticsRepository.countBySessionAndEngagementType(session, EngagementType.SESSION_VIEW);
        long sessionJoins = analyticsRepository.countBySessionAndEngagementType(session, EngagementType.SESSION_JOIN);
        long uniqueParticipants = analyticsRepository.countDistinctUsersBySession(session);

        return SessionAnalyticsResponse.builder()
                .sessionId(session.getId())
                .sessionTitle(session.getTitle())
                .sessionViews(sessionViews)
                .sessionJoins(sessionJoins)
                .pollVotes(pollVotes)
                .questions(questions)
                .uniqueParticipants(uniqueParticipants)
                .build();
    }

    public PersonalAnalyticsResponse getMyAnalytics(User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        long eventsRegistered = registrationRepository.countByUserAndStatus(currentUser, RegistrationStatus.REGISTERED);
        long sessionsViewed = analyticsRepository.countDistinctSessionsByUserAndEngagementType(currentUser, EngagementType.SESSION_VIEW);
        long pollVotes = pollVoteRepository.countByUser(currentUser);
        long questionsSubmitted = questionRepository.countByUser(currentUser);
        long connectionsMade = connectionRepository.countAcceptedByUser(currentUser);

        return PersonalAnalyticsResponse.builder()
                .userId(currentUser.getId())
                .eventsRegistered(eventsRegistered)
                .sessionsViewed(sessionsViewed)
                .pollVotes(pollVotes)
                .questionsSubmitted(questionsSubmitted)
                .connectionsMade(connectionsMade)
                .build();
    }

    public AdminAnalyticsResponse getAdminAnalytics(User currentUser) {
        if (currentUser == null || currentUser.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only admins can view admin analytics");
        }

        long totalUsers = userRepository.count();
        long totalEvents = eventRepository.count();
        long totalRegistrations = registrationRepository.count();
        long totalSessions = sessionRepository.count();
        long totalPolls = pollRepository.count();
        long totalPollVotes = pollVoteRepository.count();
        long totalQuestions = questionRepository.count();
        long totalConnections = connectionRepository.count();

        return AdminAnalyticsResponse.builder()
                .totalUsers(totalUsers)
                .totalEvents(totalEvents)
                .totalRegistrations(totalRegistrations)
                .totalSessions(totalSessions)
                .totalPolls(totalPolls)
                .totalPollVotes(totalPollVotes)
                .totalQuestions(totalQuestions)
                .totalConnections(totalConnections)
                .build();
    }

    @Transactional
    public void recordEngagement(EngagementRecordRequest request, User currentUser) {
        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        Session session = null;
        if (request.getSessionId() != null) {
            session = sessionRepository.findById(request.getSessionId()).orElse(null);
        }

        EngagementAnalytics analytics = EngagementAnalytics.builder()
                .event(event)
                .session(session)
                .user(currentUser)
                .engagementType(request.getEngagementType())
                .durationSeconds(request.getDurationSeconds())
                .timestamp(LocalDateTime.now())
                .build();

        analyticsRepository.save(analytics);
    }

    private void verifyEventOwnership(Event event, User currentUser) {
        boolean isOwner = event.getOrganizer().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to view analytics for this event");
        }
    }
}
