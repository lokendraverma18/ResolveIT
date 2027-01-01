import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  History,
  MessageSquare,
  RefreshCw,
  Send,
  User as UserIcon,
  UserCheck,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { User } from '../types/auth';
import type {
  TicketActivityResponse,
  TicketAssignRequest,
  TicketCommentRequest,
  TicketCommentResponse,
  TicketResponse,
  TicketStatus,
  TicketStatusUpdateRequest,
} from '../types/ticket';
import {
  ACTIVITY_STYLES,
  PRIORITY_STYLES,
  STATUS_STYLES,
  formatDateTime,
  formatEnumLabel,
} from '../utils/ticketStyles';

// Mirrors TicketService.isValidStatusTransition(...)
const NEXT_STATUS_MAP: Record<TicketStatus, TicketStatus | null> = {
  OPEN: 'IN_PROGRESS',
  IN_PROGRESS: 'RESOLVED',
  RESOLVED: 'CLOSED',
  CLOSED: null,
};

const NEXT_STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: '',
  IN_PROGRESS: 'Move to In Progress',
  RESOLVED: 'Mark as Resolved',
  CLOSED: 'Close Ticket',
};

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [ticket, setTicket] = useState<TicketResponse | null>(null);
  const [comments, setComments] = useState<TicketCommentResponse[]>([]);
  const [activities, setActivities] = useState<TicketActivityResponse[]>([]);
  const [agents, setAgents] = useState<User[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Status update state
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Assignment state (Admin only)
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [assignFeedback, setAssignFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Comment state
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [commentError, setCommentError] = useState('');

  const isAdmin = user?.role === 'ADMIN';
  const canUpdateStatus =
    user?.role === 'ADMIN' || user?.role === 'SUPPORT_AGENT';

  const fetchCollaboration = useCallback(async (ticketId: number) => {
    const [commentsRes, activitiesRes] = await Promise.all([
      api.get<TicketCommentResponse[]>(`/tickets/${ticketId}/comments`),
      api.get<TicketActivityResponse[]>(`/tickets/${ticketId}/activities`),
    ]);
    setComments(commentsRes.data);
    setActivities(activitiesRes.data);
  }, []);

  const loadTicketDetails = useCallback(async () => {
    if (!id || !/^\d+$/.test(id)) {
      setError('Invalid ticket ID.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    setStatusFeedback(null);
    setAssignFeedback(null);
    setCommentError('');
    setCommentText('');

    try {
      // All 3 endpoints enforce getAuthorizedTicket(...) on the backend
      const [ticketRes, commentsRes, activitiesRes] = await Promise.all([
        api.get<TicketResponse>(`/tickets/${id}`),
        api.get<TicketCommentResponse[]>(`/tickets/${id}/comments`),
        api.get<TicketActivityResponse[]>(`/tickets/${id}/activities`),
      ]);

      setTicket(ticketRes.data);
      setComments(commentsRes.data);
      setActivities(activitiesRes.data);
      setSelectedAgentId(
        ticketRes.data.assignedToId !== null
          ? String(ticketRes.data.assignedToId)
          : ''
      );
    } catch (err) {
      setTicket(null);
      setComments([]);
      setActivities([]);
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 404) {
          setError('Ticket not found or you do not have access to view it.');
        } else {
          setError(
            err.response?.data?.message || 'Failed to load ticket details.'
          );
        }
      } else {
        setError('Something went wrong while loading this ticket.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTicketDetails();
  }, [loadTicketDetails]);

  // Fetch active support agents for Admin assignment dropdown
  useEffect(() => {
    if (!isAdmin) return;

    api
      .get<User[]>('/users/agents')
      .then((res) => {
        setAgents(res.data.filter((a) => a.active !== false));
      })
      .catch(() => {
        setAssignFeedback({
          type: 'error',
          text: 'Could not load the support agents list.',
        });
      });
  }, [isAdmin]);

  const handleStatusTransition = async (nextStatus: TicketStatus) => {
    if (!ticket) return;

    setUpdatingStatus(true);
    setStatusFeedback(null);

    try {
      const payload: TicketStatusUpdateRequest = { status: nextStatus };
      const res = await api.patch<TicketResponse>(
        `/tickets/${ticket.id}/status`,
        payload
      );
      setTicket(res.data);
      setStatusFeedback({
        type: 'success',
        text: `Status updated to ${formatEnumLabel(res.data.status)}.`,
      });
      await fetchCollaboration(res.data.id);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setStatusFeedback({
          type: 'error',
          text: err.response?.data?.message || 'Failed to update status.',
        });
      } else {
        setStatusFeedback({
          type: 'error',
          text: 'Something went wrong while updating status.',
        });
      }
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAssignAgent = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ticket) return;

    const agentId = Number(selectedAgentId);
    if (!selectedAgentId || Number.isNaN(agentId) || agentId <= 0) {
      setAssignFeedback({
        type: 'error',
        text: 'Please select an active support agent.',
      });
      return;
    }

    setAssigning(true);
    setAssignFeedback(null);

    try {
      const payload: TicketAssignRequest = { agentId };
      const res = await api.patch<TicketResponse>(
        `/tickets/${ticket.id}/assign`,
        payload
      );
      setTicket(res.data);
      setAssignFeedback({
        type: 'success',
        text: 'Support agent assigned successfully.',
      });
      await fetchCollaboration(res.data.id);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setAssignFeedback({
          type: 'error',
          text: err.response?.data?.message || 'Failed to assign agent.',
        });
      } else {
        setAssignFeedback({
          type: 'error',
          text: 'Something went wrong while assigning agent.',
        });
      }
    } finally {
      setAssigning(false);
    }
  };

  const handleAddComment = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ticket) return;

    setCommentError('');
    const trimmed = commentText.trim();
    if (!trimmed) {
      setCommentError('Comment message cannot be empty.');
      return;
    }

    setPostingComment(true);
    try {
      const payload: TicketCommentRequest = { message: trimmed };
      await api.post<TicketCommentResponse>(
        `/tickets/${ticket.id}/comments`,
        payload
      );
      setCommentText('');
      // Re-fetch both so the new COMMENT_ADDED activity appears right away
      await fetchCollaboration(ticket.id);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setCommentError(
          err.response?.data?.message || 'Failed to post comment.'
        );
      } else {
        setCommentError('Something went wrong while posting your comment.');
      }
    } finally {
      setPostingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-32 bg-slate-900 rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-48 bg-slate-900 border border-slate-800 rounded-xl animate-pulse" />
            <div className="h-64 bg-slate-900 border border-slate-800 rounded-xl animate-pulse" />
          </div>
          <div className="h-80 bg-slate-900 border border-slate-800 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="space-y-6">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tickets</span>
        </Link>

        <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-3">
            <p className="text-sm text-red-300">
              {error || 'Ticket could not be loaded.'}
            </p>
            <button
              onClick={loadTicketDetails}
              className="inline-flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-200 text-sm px-4 py-1.5 rounded-lg transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try again</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const nextStatus = NEXT_STATUS_MAP[ticket.status];
  const assignedAgent = agents.find((a) => a.id === ticket.assignedToId);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Tickets</span>
        </Link>

        <button
          onClick={loadTicketDetails}
          className="inline-flex items-center gap-2 self-start sm:self-auto bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm px-3.5 py-2 rounded-lg transition cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Ticket Content, Comments & Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ticket Header & Description */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-slate-400 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-full">
                #{ticket.id}
              </span>
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                  STATUS_STYLES[ticket.status]
                }`}
              >
                {formatEnumLabel(ticket.status)}
              </span>
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                  PRIORITY_STYLES[ticket.priority]
                }`}
              >
                {formatEnumLabel(ticket.priority)}
              </span>
              {ticket.slaBreached && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>SLA Breached</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold text-white break-words">
              {ticket.title}
            </h1>

            <div className="pt-2 border-t border-slate-800">
              <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">
                Description
              </p>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                {ticket.description}
              </p>
            </div>
          </div>

          {/* Comments Section */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-semibold text-white">Comments</h2>
              <span className="text-xs text-slate-400">
                ({comments.length})
              </span>
            </div>

            {comments.length === 0 ? (
              <p className="text-sm text-slate-500">
                No comments yet. Start the conversation below.
              </p>
            ) : (
              <div className="space-y-3">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-indigo-300">
                        {comment.userEmail}
                      </span>
                      <span className="text-slate-500">
                        {formatDateTime(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200 whitespace-pre-wrap break-words">
                      {comment.message}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Add Comment Form */}
            <form
              onSubmit={handleAddComment}
              className="pt-4 border-t border-slate-800 space-y-3"
            >
              {commentError && (
                <div className="bg-red-500/10 border border-red-500/40 text-red-300 text-sm px-3.5 py-2 rounded-lg">
                  {commentError}
                </div>
              )}

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-slate-300">
                    Add a comment
                  </label>
                  <span className="text-xs text-slate-500">
                    {commentText.length}/3000
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={3000}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write an update or ask a follow-up question..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 resize-y"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={postingComment || !commentText.trim()}
                  className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{postingComment ? 'Posting...' : 'Post Comment'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Activity Timeline */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-sky-400" />
              <h2 className="text-lg font-semibold text-white">
                Activity Timeline
              </h2>
            </div>

            {activities.length === 0 ? (
              <p className="text-sm text-slate-500">No activity recorded yet.</p>
            ) : (
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 pb-4 border-b border-slate-800 last:border-b-0 last:pb-0"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                            ACTIVITY_STYLES[activity.activityType]
                          }`}
                        >
                          {formatEnumLabel(activity.activityType)}
                        </span>
                        <span className="text-xs text-slate-400">
                          by {activity.performedByEmail}
                        </span>
                      </div>
                      <p className="text-sm text-slate-200">
                        {activity.description}
                      </p>
                    </div>

                    <span className="text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(activity.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Metadata & Role-Based Controls */}
        <div className="space-y-6">
          {/* Status Workflow Control (AGENT & ADMIN) */}
          {canUpdateStatus && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
                  Workflow Status
                </h2>
              </div>

              {statusFeedback && (
                <div
                  className={`text-xs px-3 py-2 rounded-lg border ${
                    statusFeedback.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-red-500/10 border-red-500/40 text-red-300'
                  }`}
                >
                  {statusFeedback.text}
                </div>
              )}

              {nextStatus ? (
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-400">
                    Next allowed transition:{' '}
                    <span className="text-slate-200 font-medium">
                      {formatEnumLabel(ticket.status)} →{' '}
                      {formatEnumLabel(nextStatus)}
                    </span>
                  </p>
                  <button
                    onClick={() => handleStatusTransition(nextStatus)}
                    disabled={updatingStatus}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-medium py-2 rounded-lg transition cursor-pointer"
                  >
                    {updatingStatus
                      ? 'Updating...'
                      : NEXT_STATUS_LABELS[nextStatus]}
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  This ticket is <span className="text-slate-200">Closed</span>{' '}
                  — no further status transitions are allowed.
                </p>
              )}
            </div>
          )}

          {/* Assign Agent Control (ADMIN only) */}
          {isAdmin && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-indigo-400" />
                <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
                  Assign Agent
                </h2>
              </div>

              {assignFeedback && (
                <div
                  className={`text-xs px-3 py-2 rounded-lg border ${
                    assignFeedback.type === 'success'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-red-500/10 border-red-500/40 text-red-300'
                  }`}
                >
                  {assignFeedback.text}
                </div>
              )}

              <form onSubmit={handleAssignAgent} className="space-y-3">
                <select
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  aria-label="Select support agent"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Select a support agent...</option>
                  {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.fullName} ({agent.email})
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  disabled={
                    assigning ||
                    !selectedAgentId ||
                    Number(selectedAgentId) === ticket.assignedToId
                  }
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium py-2 rounded-lg transition cursor-pointer"
                >
                  {assigning
                    ? 'Assigning...'
                    : ticket.assignedToId !== null
                    ? 'Reassign Agent'
                    : 'Assign Agent'}
                </button>
              </form>
            </div>
          )}

          {/* Ticket Details Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
              Ticket Details
            </h2>

            <dl className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-400">Category</dt>
                <dd className="text-slate-200 font-medium text-right">
                  {formatEnumLabel(ticket.category)}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-400 inline-flex items-center gap-1.5">
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>Created by</span>
                </dt>
                <dd className="text-slate-200 text-right break-all">
                  {ticket.createdByEmail}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-400">Assigned to</dt>
                <dd className="text-slate-200 text-right">
                  {assignedAgent
                    ? assignedAgent.fullName
                    : ticket.assignedToId !== null
                    ? `Agent #${ticket.assignedToId}`
                    : 'Unassigned'}
                </dd>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-start justify-between gap-3">
                <dt className="text-slate-400 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>SLA Due</span>
                </dt>
                <dd
                  className={`text-right ${
                    ticket.slaBreached
                      ? 'text-rose-300 font-medium'
                      : 'text-slate-200'
                  }`}
                >
                  {formatDateTime(ticket.dueAt)}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-400 inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Created</span>
                </dt>
                <dd className="text-slate-300 text-right text-xs">
                  {formatDateTime(ticket.createdAt)}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-400">Updated</dt>
                <dd className="text-slate-300 text-right text-xs">
                  {formatDateTime(ticket.updatedAt)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}