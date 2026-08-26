package com.srs.eventplatform.repository;

import com.srs.eventplatform.model.Poll;
import com.srs.eventplatform.model.PollOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PollOptionRepository extends JpaRepository<PollOption, Long> {
    List<PollOption> findByPoll(Poll poll);
    List<PollOption> findByPollId(Long pollId);
}
