package com.srs.eventplatform.repository;

import com.srs.eventplatform.model.Poll;
import com.srs.eventplatform.model.PollOption;
import com.srs.eventplatform.model.PollVote;
import com.srs.eventplatform.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PollVoteRepository extends JpaRepository<PollVote, Long> {
    Optional<PollVote> findByPollAndUser(Poll poll, User user);
    boolean existsByPollAndUser(Poll poll, User user);
    long countByPoll(Poll poll);
    long countByOption(PollOption option);
    long countByPollIn(List<Poll> polls);
    long countByUser(User user);
}
