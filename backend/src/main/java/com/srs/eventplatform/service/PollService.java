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
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class PollService {

    private final PollRepository pollRepository;
    private final PollOptionRepository pollOptionRepository;
    private final PollVoteRepository pollVoteRepository;
    private final SessionRepository sessionRepository;
    private final EngagementAnalyticsRepository analyticsRepository;

    @Transactional
    public PollResponse createPoll(Long sessionId, PollCreateRequest request, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));

        verifyEventOwnership(session.getEvent(), currentUser);
        validatePollCreateRequest(request);

        Poll poll = Poll.builder()
                .session(session)
                .question(request.getQuestion().trim())
                .status(PollStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .options(new ArrayList<>())
                .build();

        for (String optionText : request.getOptions()) {
            PollOption option = PollOption.builder()
                    .poll(poll)
                    .optionText(optionText.trim())
                    .build();
            poll.getOptions().add(option);
        }

        Poll savedPoll = pollRepository.save(poll);
        return toPollResponse(savedPoll, currentUser);
    }

    public List<PollResponse> getSessionPolls(Long sessionId, User currentUser) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));

        return pollRepository.findBySessionOrderByCreatedAtDesc(session)
                .stream()
                .map(poll -> toPollResponse(poll, currentUser))
                .toList();
    }

    @Transactional
    public PollResultResponse vote(Long pollId, PollVoteRequest request, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Poll poll = pollRepository.findById(pollId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Poll not found"));

        if (poll.getStatus() == PollStatus.CLOSED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Poll is closed");
        }

        if (pollVoteRepository.existsByPollAndUser(poll, currentUser)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already voted in this poll");
        }

        PollOption option = pollOptionRepository.findById(request.getOptionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Option not found"));

        if (!option.getPoll().getId().equals(poll.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Option does not belong to this poll");
        }

        PollVote vote = PollVote.builder()
                .poll(poll)
                .option(option)
                .user(currentUser)
                .votedAt(LocalDateTime.now())
                .build();

        pollVoteRepository.save(vote);

        EngagementAnalytics analytics = EngagementAnalytics.builder()
                .event(poll.getSession().getEvent())
                .session(poll.getSession())
                .user(currentUser)
                .engagementType(EngagementType.POLL_VOTE)
                .timestamp(LocalDateTime.now())
                .build();
        analyticsRepository.save(analytics);

        return getPollResults(pollId, currentUser);
    }

    public PollResultResponse getPollResults(Long pollId, User currentUser) {
        Poll poll = pollRepository.findById(pollId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Poll not found"));

        long totalVotes = pollVoteRepository.countByPoll(poll);
        List<PollOption> options = pollOptionRepository.findByPoll(poll);

        List<PollResultResponse.OptionResult> optionResults = new ArrayList<>();
        for (PollOption opt : options) {
            long count = pollVoteRepository.countByOption(opt);
            double percentage = totalVotes > 0 ? (double) count / totalVotes * 100.0 : 0.0;
            double roundedPercentage = Math.round(percentage * 10.0) / 10.0;

            optionResults.add(PollResultResponse.OptionResult.builder()
                    .optionId(opt.getId())
                    .optionText(opt.getOptionText())
                    .voteCount(count)
                    .percentage(roundedPercentage)
                    .build());
        }

        return PollResultResponse.builder()
                .pollId(poll.getId())
                .question(poll.getQuestion())
                .status(poll.getStatus())
                .totalVotes(totalVotes)
                .options(optionResults)
                .build();
    }

    @Transactional
    public PollResponse closePoll(Long pollId, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Poll poll = pollRepository.findById(pollId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Poll not found"));

        verifyEventOwnership(poll.getSession().getEvent(), currentUser);

        if (poll.getStatus() == PollStatus.CLOSED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Poll is already closed");
        }

        poll.setStatus(PollStatus.CLOSED);
        return toPollResponse(pollRepository.save(poll), currentUser);
    }

    private void validatePollCreateRequest(PollCreateRequest request) {
        if (request.getQuestion() == null || request.getQuestion().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question cannot be blank");
        }

        if (request.getOptions() == null || request.getOptions().size() < 2) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least two options are required");
        }

        Set<String> seenOptions = new HashSet<>();
        for (String optionText : request.getOptions()) {
            if (optionText == null || optionText.trim().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Option text cannot be blank");
            }
            String normalized = optionText.trim().toLowerCase();
            if (!seenOptions.add(normalized)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Duplicate options are not allowed");
            }
        }
    }

    private void verifyEventOwnership(Event event, User currentUser) {
        boolean isOwner = event.getOrganizer().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to manage polls for this event");
        }
    }

    private PollResponse toPollResponse(Poll poll, User currentUser) {
        List<PollOptionResponse> optionDtos = pollOptionRepository.findByPoll(poll)
                .stream()
                .map(opt -> PollOptionResponse.builder()
                        .id(opt.getId())
                        .optionText(opt.getOptionText())
                        .build())
                .toList();

        Boolean hasVoted = false;
        Long userVotedOptionId = null;

        if (currentUser != null) {
            var voteOpt = pollVoteRepository.findByPollAndUser(poll, currentUser);
            if (voteOpt.isPresent()) {
                hasVoted = true;
                userVotedOptionId = voteOpt.get().getOption().getId();
            }
        }

        return PollResponse.builder()
                .id(poll.getId())
                .sessionId(poll.getSession().getId())
                .question(poll.getQuestion())
                .status(poll.getStatus())
                .createdAt(poll.getCreatedAt())
                .options(optionDtos)
                .hasVoted(hasVoted)
                .userVotedOptionId(userVotedOptionId)
                .build();
    }
}
