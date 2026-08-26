import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { getSessionById, deleteSession, updateSessionStatus } from '../services/sessionService';
import { getEventById } from '../services/eventService';
import {
  getSessionPolls,
  createPoll,
  votePoll,
  getPollResults,
  closePoll,
} from '../services/pollService';
import {
  getSessionQuestions,
  submitQuestion,
  answerQuestion,
  hideQuestion,
} from '../services/questionService';
import { recordEngagement } from '../services/analyticsService';

const sessionStatusColor = {
  SCHEDULED: 'bg-indigo-500/10 text-indigo-700 border border-indigo-500/20',
  LIVE: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
  COMPLETED: 'bg-slate-100 text-slate-600 border border-slate-300',
  CANCELLED: 'bg-red-500/10 text-red-600 border border-red-500/20',
};

const pollStatusColor = {
  ACTIVE: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
  CLOSED: 'bg-slate-100 text-slate-600 border border-slate-300',
};

const questionStatusColor = {
  PENDING: 'bg-amber-500/10 text-amber-700 border border-amber-500/20',
  ANSWERED: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
  HIDDEN: 'bg-slate-100 text-slate-500 border border-slate-300',
};

const STATUSES = ['SCHEDULED', 'LIVE', 'COMPLETED', 'CANCELLED'];

function SessionDetailPage() {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');

  const [polls, setPolls] = useState([]);
  const [pollResults, setPollResults] = useState({});
  const [selectedVoteOptions, setSelectedVoteOptions] = useState({});
  const [showCreatePollModal, setShowCreatePollModal] = useState(false);
  const [newPollQuestion, setNewPollQuestion] = useState('');
  const [newPollOptions, setNewPollOptions] = useState(['', '']);
  const [pollFormError, setPollFormError] = useState('');
  const [isSubmittingPoll, setIsSubmittingPoll] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [questionFormError, setQuestionFormError] = useState('');
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);

  const loadSessionData = () => {
    getSessionById(sessionId)
      .then((res) => {
        setSession(res.data);
        return getEventById(res.data.eventId);
      })
      .then((eventRes) => {
        setEvent(eventRes.data);
        recordEngagement({
          eventId: eventRes.data.id,
          sessionId: Number(sessionId),
          engagementType: 'SESSION_VIEW',
        }).catch(() => {});
      })
      .catch(() => setError('Failed to load session details.'))
      .finally(() => setIsLoading(false));
  };

  const loadPolls = () => {
    getSessionPolls(sessionId)
      .then((res) => {
        setPolls(res.data);
        res.data.forEach((p) => {
          if (p.hasVoted || p.status === 'CLOSED') {
            fetchPollResults(p.id);
          }
        });
      })
      .catch(() => {});
  };

  const loadQuestions = () => {
    getSessionQuestions(sessionId)
      .then((res) => setQuestions(res.data))
      .catch(() => {});
  };

  const fetchPollResults = (pollId) => {
    getPollResults(pollId)
      .then((res) => {
        setPollResults((prev) => ({ ...prev, [pollId]: res.data }));
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadSessionData();
    loadPolls();
    loadQuestions();
  }, [sessionId]);

  const isOwner = user && event && event.organizer?.id === user.id;
  const isAdmin = user?.role === 'ADMIN';
  const canManage = isOwner || isAdmin;

  const handleDelete = async () => {
    try {
      await deleteSession(sessionId);
      navigate(`/events/${session.eventId}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete session.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to delete session.');
      setDeleteConfirm(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setActionError('');
    setActionSuccess('');
    try {
      const res = await updateSessionStatus(sessionId, newStatus);
      setSession(res.data);
      setActionSuccess('Session status updated.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update session status.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to update session status.');
    }
  };

  const handleAddPollOptionField = () => {
    setNewPollOptions([...newPollOptions, '']);
  };

  const handleRemovePollOptionField = (idx) => {
    if (newPollOptions.length <= 2) return;
    setNewPollOptions(newPollOptions.filter((_, i) => i !== idx));
  };

  const handlePollOptionChange = (idx, value) => {
    const updated = [...newPollOptions];
    updated[idx] = value;
    setNewPollOptions(updated);
  };

  const handleCreatePoll = async (e) => {
    e.preventDefault();
    setPollFormError('');

    if (!newPollQuestion.trim()) {
      setPollFormError('Question cannot be blank.');
      return;
    }

    const filteredOptions = newPollOptions.map((o) => o.trim()).filter((o) => o.length > 0);
    if (filteredOptions.length < 2) {
      setPollFormError('At least two options are required.');
      return;
    }

    const uniqueSet = new Set(filteredOptions.map((o) => o.toLowerCase()));
    if (uniqueSet.size !== filteredOptions.length) {
      setPollFormError('Duplicate options are not allowed.');
      return;
    }

    setIsSubmittingPoll(true);
    try {
      await createPoll(sessionId, {
        question: newPollQuestion.trim(),
        options: filteredOptions,
      });
      setShowCreatePollModal(false);
      setNewPollQuestion('');
      setNewPollOptions(['', '']);
      loadPolls();
      setActionSuccess('Poll created successfully.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create poll.';
      setPollFormError(typeof msg === 'string' ? msg : 'Failed to create poll.');
    } finally {
      setIsSubmittingPoll(false);
    }
  };

  const handleVote = async (pollId) => {
    const optionId = selectedVoteOptions[pollId];
    if (!optionId) {
      setActionError('Please select an option to vote.');
      return;
    }
    setActionError('');
    setActionSuccess('');
    try {
      const res = await votePoll(pollId, optionId);
      setPollResults((prev) => ({ ...prev, [pollId]: res.data }));
      loadPolls();
      setActionSuccess('Vote recorded successfully!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to cast vote.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to cast vote.');
    }
  };

  const handleClosePoll = async (pollId) => {
    setActionError('');
    setActionSuccess('');
    try {
      await closePoll(pollId);
      loadPolls();
      fetchPollResults(pollId);
      setActionSuccess('Poll closed successfully.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to close poll.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to close poll.');
    }
  };

  const handleSubmitQuestion = async (e) => {
    e.preventDefault();
    setQuestionFormError('');
    if (!newQuestionText.trim()) {
      setQuestionFormError('Question text cannot be blank.');
      return;
    }

    setIsSubmittingQuestion(true);
    try {
      await submitQuestion(sessionId, { questionText: newQuestionText.trim() });
      setNewQuestionText('');
      loadQuestions();
      setActionSuccess('Question submitted successfully!');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit question.';
      setQuestionFormError(typeof msg === 'string' ? msg : 'Failed to submit question.');
    } finally {
      setIsSubmittingQuestion(false);
    }
  };

  const handleAnswerQuestion = async (questionId) => {
    setActionError('');
    setActionSuccess('');
    try {
      await answerQuestion(questionId);
      loadQuestions();
      setActionSuccess('Question marked as answered.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update question.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to update question.');
    }
  };

  const handleHideQuestion = async (questionId) => {
    setActionError('');
    setActionSuccess('');
    try {
      await hideQuestion(questionId);
      loadQuestions();
      setActionSuccess('Question hidden.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to hide question.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to hide question.');
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="mb-6">
          {session ? (
            <Link
              to={`/events/${session.eventId}`}
              className="text-sm text-indigo-600 hover:text-indigo-500 font-medium transition-colors"
            >
              ← Back to {session.eventTitle || 'Event'}
            </Link>
          ) : (
            <Link
              to="/events"
              className="text-sm text-indigo-600 hover:text-indigo-500 font-medium transition-colors"
            >
              ← Back to Events
            </Link>
          )}
        </div>

        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading session...
          </div>
        )}

        {!isLoading && error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        {!isLoading && session && (
          <div className="space-y-6">
            {actionError && (
              <div id="session-action-error" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                {actionError}
              </div>
            )}
            {actionSuccess && (
              <div id="session-action-success" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
                {actionSuccess}
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${sessionStatusColor[session.status] || 'bg-slate-100 text-slate-700'}`}>
                    {session.status}
                  </span>
                  {session.eventTitle && (
                    <span className="text-xs text-slate-500">Part of: {session.eventTitle}</span>
                  )}
                </div>

                {canManage && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500 mr-1">Status:</span>
                    {STATUSES.map((st) => (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(st)}
                        disabled={session.status === st}
                        className={`text-xs px-2 py-1 rounded transition-colors ${
                          session.status === st
                            ? 'bg-slate-800 text-white font-semibold'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <h1 className="text-2xl font-bold text-slate-900 mb-2">{session.title}</h1>
              <p className="text-sm font-medium text-indigo-600 mb-4">Speaker: {session.speakerName}</p>
              <p className="text-slate-600 text-sm leading-relaxed mb-6 whitespace-pre-wrap">{session.description}</p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-6">
                <div>
                  <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Start Time</p>
                  <p className="font-medium text-slate-800 text-sm">{formatDateTime(session.startTime)}</p>
                </div>
                <div>
                  <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">End Time</p>
                  <p className="font-medium text-slate-800 text-sm">{formatDateTime(session.endTime)}</p>
                </div>
              </div>

              {canManage && (
                <div className="pt-5 border-t border-slate-100 flex flex-wrap gap-3">
                  <Link
                    id="edit-session-btn"
                    to={`/sessions/${session.id}/edit`}
                    className="rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    Edit Session
                  </Link>
                  <button
                    id="delete-session-btn"
                    onClick={() => setDeleteConfirm(true)}
                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors"
                  >
                    Delete Session
                  </button>
                </div>
              )}
            </div>

            <div className="flex border-b border-slate-200 space-x-4">
              <button
                id="tab-polls-btn"
                onClick={() => setActiveTab('polls')}
                className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
                  activeTab === 'polls' || activeTab === 'overview'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                Interactive Polls ({polls.length})
              </button>
              <button
                id="tab-qa-btn"
                onClick={() => setActiveTab('qa')}
                className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
                  activeTab === 'qa'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                Q&A Questions ({questions.length})
              </button>
            </div>

            {(activeTab === 'polls' || activeTab === 'overview') && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Session Polls</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Participate in session polls and view results</p>
                  </div>
                  {canManage && (
                    <button
                      id="create-poll-btn"
                      onClick={() => setShowCreatePollModal(true)}
                      className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                    >
                      + Create Poll
                    </button>
                  )}
                </div>

                {polls.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl">
                    <p className="text-sm text-slate-500">No polls available for this session.</p>
                    {canManage && (
                      <button
                        onClick={() => setShowCreatePollModal(true)}
                        className="mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-500"
                      >
                        Create the first poll →
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6">
                    {polls.map((poll) => {
                      const results = pollResults[poll.id];
                      const isVoted = poll.hasVoted;
                      const isClosed = poll.status === 'CLOSED';
                      const showResults = isVoted || isClosed || canManage;

                      return (
                        <div
                          key={poll.id}
                          id={`poll-card-${poll.id}`}
                          className="rounded-xl border border-slate-200 p-5 bg-slate-50/50 hover:border-slate-300 transition-colors"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <div className="flex items-center gap-2">
                              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${pollStatusColor[poll.status] || 'bg-slate-100 text-slate-700'}`}>
                                {poll.status}
                              </span>
                              {isVoted && (
                                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                  ✓ You voted
                                </span>
                              )}
                            </div>

                            {canManage && (
                              <div className="flex items-center gap-2">
                                {!results && (
                                  <button
                                    id={`view-results-btn-${poll.id}`}
                                    onClick={() => fetchPollResults(poll.id)}
                                    className="text-xs font-medium text-indigo-600 hover:text-indigo-500 transition-colors"
                                  >
                                    View Results
                                  </button>
                                )}
                                {!isClosed && (
                                  <button
                                    id={`close-poll-btn-${poll.id}`}
                                    onClick={() => handleClosePoll(poll.id)}
                                    className="text-xs font-medium text-red-600 hover:text-red-500 rounded bg-red-50 px-2.5 py-1 border border-red-200 transition-colors"
                                  >
                                    Close Poll
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          <h3 className="text-base font-semibold text-slate-900 mb-4">{poll.question}</h3>

                          {!showResults && !isClosed && (
                            <div className="space-y-3">
                              {poll.options.map((opt) => (
                                <label
                                  key={opt.id}
                                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                                    selectedVoteOptions[poll.id] === opt.id
                                      ? 'border-indigo-600 bg-indigo-50/60'
                                      : 'border-slate-200 bg-white hover:border-slate-300'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`poll-${poll.id}`}
                                    value={opt.id}
                                    checked={selectedVoteOptions[poll.id] === opt.id}
                                    onChange={() =>
                                      setSelectedVoteOptions((prev) => ({
                                        ...prev,
                                        [poll.id]: opt.id,
                                      }))
                                    }
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                                  />
                                  <span className="text-sm font-medium text-slate-800">{opt.optionText}</span>
                                </label>
                              ))}

                              <button
                                id={`vote-btn-${poll.id}`}
                                onClick={() => handleVote(poll.id)}
                                disabled={!selectedVoteOptions[poll.id]}
                                className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors"
                              >
                                Vote
                              </button>
                            </div>
                          )}

                          {showResults && (
                            <div className="space-y-3 pt-2">
                              {results ? (
                                <>
                                  <div className="text-xs text-slate-500 mb-2">
                                    Total Votes: <strong className="text-slate-800">{results.totalVotes}</strong>
                                  </div>
                                  {results.options.map((opt) => {
                                    const isUserPick = poll.userVotedOptionId === opt.optionId;
                                    return (
                                      <div key={opt.optionId} className="space-y-1">
                                        <div className="flex justify-between text-xs font-medium text-slate-700">
                                          <span>
                                            {opt.optionText} {isUserPick && <span className="text-indigo-600 font-bold">(Your Vote)</span>}
                                          </span>
                                          <span className="text-slate-500">
                                            {opt.voteCount} votes ({opt.percentage}%)
                                          </span>
                                        </div>
                                        <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                                          <div
                                            className={`h-2.5 rounded-full transition-all duration-500 ${
                                              isUserPick ? 'bg-indigo-600' : 'bg-slate-700'
                                            }`}
                                            style={{ width: `${opt.percentage}%` }}
                                          />
                                        </div>
                                      </div>
                                    );
                                  })}
                                </>
                              ) : (
                                <div className="space-y-2">
                                  {poll.options.map((opt) => (
                                    <div key={opt.id} className="p-3 bg-white rounded-lg border border-slate-200 text-sm text-slate-700">
                                      {opt.optionText}
                                    </div>
                                  ))}
                                  <button
                                    onClick={() => fetchPollResults(poll.id)}
                                    className="text-xs text-indigo-600 hover:text-indigo-500 font-medium pt-1 inline-block"
                                  >
                                    Load detailed results
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'qa' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-slate-900">Q&A Questions</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Ask questions to speakers and session hosts</p>
                </div>

                <form onSubmit={handleSubmitQuestion} className="mb-8 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h3 className="text-sm font-semibold text-slate-800 mb-2">Ask a Question</h3>
                  {questionFormError && (
                    <p className="text-xs text-red-600 mb-2">{questionFormError}</p>
                  )}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      id="question-input"
                      type="text"
                      placeholder="Type your question here..."
                      value={newQuestionText}
                      onChange={(e) => setNewQuestionText(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                    />
                    <button
                      id="submit-question-btn"
                      type="submit"
                      disabled={isSubmittingQuestion}
                      className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors"
                    >
                      {isSubmittingQuestion ? 'Submitting...' : 'Submit'}
                    </button>
                  </div>
                </form>

                {questions.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl">
                    <p className="text-sm text-slate-500">No questions asked yet. Be the first to ask!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {questions.map((q) => (
                      <div
                        key={q.id}
                        id={`question-card-${q.id}`}
                        className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${questionStatusColor[q.status] || 'bg-slate-100 text-slate-700'}`}>
                              {q.status}
                            </span>
                            <span className="text-xs text-slate-500 font-medium">
                              Asked by <strong className="text-slate-700">{q.userName}</strong> • {formatDateTime(q.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm font-medium text-slate-900 mt-1">{q.questionText}</p>
                        </div>

                        {canManage && (
                          <div className="flex items-center gap-2 self-end sm:self-start">
                            {q.status !== 'ANSWERED' && (
                              <button
                                id={`answer-question-btn-${q.id}`}
                                onClick={() => handleAnswerQuestion(q.id)}
                                className="rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
                              >
                                Answer
                              </button>
                            )}
                            {q.status !== 'HIDDEN' && (
                              <button
                                id={`hide-question-btn-${q.id}`}
                                onClick={() => handleHideQuestion(q.id)}
                                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                              >
                                Hide
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {showCreatePollModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Create a New Poll</h2>
              <p className="text-xs text-slate-500 mb-4">Set a question and provide at least two options</p>

              {pollFormError && (
                <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
                  {pollFormError}
                </div>
              )}

              <form onSubmit={handleCreatePoll} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Question
                  </label>
                  <input
                    id="poll-question-input"
                    type="text"
                    required
                    placeholder="e.g. Which framework do you prefer?"
                    value={newPollQuestion}
                    onChange={(e) => setNewPollQuestion(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Options (min. 2)
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {newPollOptions.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          id={`poll-option-input-${idx}`}
                          type="text"
                          required
                          placeholder={`Option ${idx + 1}`}
                          value={opt}
                          onChange={(e) => handlePollOptionChange(idx, e.target.value)}
                          className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-800 outline-none focus:border-indigo-600"
                        />
                        {newPollOptions.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemovePollOptionField(idx)}
                            className="text-xs text-red-600 hover:text-red-700 px-2 py-1"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    id="add-poll-option-btn"
                    type="button"
                    onClick={handleAddPollOptionField}
                    className="mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-500"
                  >
                    + Add Option
                  </button>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    id="submit-create-poll-btn"
                    type="submit"
                    disabled={isSubmittingPoll}
                    className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors"
                  >
                    {isSubmittingPoll ? 'Creating...' : 'Create Poll'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreatePollModal(false)}
                    className="flex-1 rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Delete this session?</h2>
              <p className="text-sm text-slate-600 mb-6">
                This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  id="confirm-session-delete-btn"
                  onClick={handleDelete}
                  className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
                <button
                  id="cancel-session-delete-btn"
                  onClick={() => setDeleteConfirm(false)}
                  className="flex-1 rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default SessionDetailPage;
