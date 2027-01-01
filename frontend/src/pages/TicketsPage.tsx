import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  AlertCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  Search,
  Ticket as TicketIcon,
  X,
} from 'lucide-react';
import api from '../api/axios';
import type {
  PageResponse,
  TicketCategory,
  TicketPriority,
  TicketResponse,
  TicketStatus,
} from '../types/ticket';
import {
  PRIORITY_OPTIONS,
  PRIORITY_STYLES,
  STATUS_OPTIONS,
  STATUS_STYLES,
  formatDateTime,
  formatEnumLabel,
} from '../utils/ticketStyles';

import CreateTicketModal from '../components/CreateTicketModal';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_OPTIONS } from '../utils/ticketStyles';
import { Link } from 'react-router-dom';

export default function TicketsPage() {
  const [pageData, setPageData] = useState<PageResponse<TicketResponse> | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & filter states
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [status, setStatus] = useState<TicketStatus | ''>('');
  const [priority, setPriority] = useState<TicketPriority | ''>('');
  const { user } = useAuth();
  const [category, setCategory] = useState<TicketCategory | ''>('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [page, setPage] = useState(0); // Spring pagination is 0-indexed
  const [size, setSize] = useState(10);

  // Wait 350ms after the user stops typing before firing the API search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (keyword !== debouncedKeyword) {
        setDebouncedKeyword(keyword);
        setPage(0);
      }
    }, 350);

    // Cleanup cancels the previous timer on every new keystroke
    return () => clearTimeout(timer);
  }, [keyword, debouncedKeyword]);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params: Record<string, string | number> = { page, size };
      if (debouncedKeyword.trim()) params.keyword = debouncedKeyword.trim();
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (category) params.category = category;

      const res = await api.get<PageResponse<TicketResponse>>('/tickets', {
        params,
      });
      setPageData(res.data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || 'Failed to load tickets.');
      } else {
        setError('Something went wrong while loading tickets.');
      }
    } finally {
      setLoading(false);
    }
  }, [page, size, debouncedKeyword, status, priority, category]);

  // Automatically re-runs whenever page, size, or any filter changes
  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const hasActiveFilters = Boolean(keyword || status || priority || category);

  const handleClearFilters = () => {
    setKeyword('');
    setDebouncedKeyword('');
    setStatus('');
    setPriority('');
    setCategory('');
    setPage(0);
  };

  const handleTicketCreated = () => {
    setIsCreateOpen(false);
    if (page !== 0) {
      setPage(0);
    } else {
      fetchTickets();
    }
  };

  const tickets = pageData?.content ?? [];
  const totalElements = pageData?.totalElements ?? 0;
  const totalPages = pageData?.totalPages ?? 0;
  const currentPage = pageData?.number ?? page;
  const startItem = totalElements === 0 ? 0 : currentPage * size + 1;
  const endItem = Math.min((currentPage + 1) * size, totalElements);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Tickets</h1>
          <p className="text-sm text-slate-400 mt-1">
            Search, filter, and browse tickets available to your account.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchTickets}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm px-3.5 py-2 rounded-lg transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>

          {user?.role === 'EMPLOYEE' && (
            <button
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Ticket</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search by keyword..."
            className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as TicketStatus | '');
              setPage(0);
            }}
            aria-label="Filter by status"
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {formatEnumLabel(opt)}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value as TicketPriority | '');
              setPage(0);
            }}
            aria-label="Filter by priority"
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Priorities</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {formatEnumLabel(opt)}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as TicketCategory | '');
              setPage(0);
            }}
            aria-label="Filter by category"
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Categories</option>
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {formatEnumLabel(opt)}
              </option>
            ))}
          </select>

          <select
            value={size}
            onChange={(e) => {
              setSize(Number(e.target.value));
              setPage(0);
            }}
            aria-label="Tickets per page"
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value={5}>5 / page</option>
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg transition cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p className="text-sm text-red-300">{error}</p>
            <button
              onClick={fetchTickets}
              className="inline-flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-red-200 text-sm px-3.5 py-1.5 rounded-lg transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try again</span>
            </button>
          </div>
        </div>
      )}

      {/* Tickets Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-14 bg-slate-800/70 rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <TicketIcon className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm font-medium text-slate-300">
              {hasActiveFilters
                ? 'No tickets match your current filters.'
                : 'No tickets found yet.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={handleClearFilters}
                className="text-sm text-indigo-400 hover:underline cursor-pointer"
              >
                Clear search and filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/60 border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Ticket</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">SLA</th>
                  <th className="py-3.5 px-4">Assigned</th>
                  <th className="py-3.5 px-4">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {tickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-slate-800/40 transition"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs whitespace-nowrap">
                      <Link
                        to={`/tickets/${ticket.id}`}
                        className="text-indigo-400 hover:text-indigo-300 hover:underline"
                      >
                        #{ticket.id}
                      </Link>
                    </td>

                    <td className="py-3.5 px-4 min-w-[220px] max-w-xs">
                      <Link
                        to={`/tickets/${ticket.id}`}
                        className="font-medium text-white hover:text-indigo-300 transition truncate block"
                      >
                        {ticket.title}
                      </Link>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {ticket.createdByEmail}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">
                      {formatEnumLabel(ticket.category)}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                          STATUS_STYLES[ticket.status]
                        }`}
                      >
                        {formatEnumLabel(ticket.status)}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                          PRIORITY_STYLES[ticket.priority]
                        }`}
                      >
                        {formatEnumLabel(ticket.priority)}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {ticket.slaBreached ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Breached</span>
                        </span>
                      ) : ticket.dueAt ? (
                        <span className="text-xs text-slate-300">
                          Due {formatDateTime(ticket.dueAt)}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">—</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                      {ticket.assignedToId !== null ? (
                        <span className="text-slate-200">
                          Agent #{ticket.assignedToId}
                        </span>
                      ) : (
                        <span className="text-slate-500">Unassigned</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap">
                      {formatDateTime(ticket.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && totalElements > 0 && (
          <div className="px-4 py-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm">
            <p className="text-slate-400">
              Showing{' '}
              <span className="text-white font-medium">
                {startItem}–{endItem}
              </span>{' '}
              of <span className="text-white font-medium">{totalElements}</span>{' '}
              tickets
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={pageData?.first ?? currentPage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <span className="px-2 text-xs text-slate-400">
                Page {currentPage + 1} of {Math.max(1, totalPages)}
              </span>

              <button
                disabled={pageData?.last ?? currentPage + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {isCreateOpen && (
        <CreateTicketModal
          onClose={() => setIsCreateOpen(false)}
          onCreated={handleTicketCreated}
        />
      )}
    </div>
  );
}