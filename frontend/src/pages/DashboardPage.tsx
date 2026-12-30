import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  AlertCircle,
  ArrowRight,
  ChartColumn,
  CheckCircle2,
  CircleDot,
  Clock,
  Layers,
  RefreshCw,
  Ticket,
  TrendingUp,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type {
  TicketAnalyticsResponse,
  TicketDashboardResponse,
} from '../types/ticket';

interface BarItem {
  label: string;
  count: number;
  colorClass: string;
  textClass: string;
}

// Guards against dividing by zero when a user has 0 tickets
const getPercent = (count: number, total: number) =>
  total === 0 ? 0 : Math.round((count / total) * 100);

// Formats "2026-12-30" -> "Dec 30" without UTC timezone shifting
const formatShortDate = (dateStr: string) => {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return dateStr;
  }
  const [year, month, day] = parts;
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<TicketDashboardResponse | null>(null);
  const [analytics, setAnalytics] = useState<TicketAnalyticsResponse | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetches both endpoints concurrently (similar to CompletableFuture.allOf)
  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [dashboardRes, analyticsRes] = await Promise.all([
        api.get<TicketDashboardResponse>('/tickets/dashboard'),
        api.get<TicketAnalyticsResponse>('/tickets/analytics'),
      ]);
      setData(dashboardRes.data);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || 'Failed to load dashboard metrics.'
        );
      } else {
        setError('Something went wrong while loading dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // 1. Loading skeleton state
  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">
            Loading your ticket overview...
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 bg-slate-900 border border-slate-800 rounded-xl animate-pulse"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-60 bg-slate-900 border border-slate-800 rounded-xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  // 2. Error state
  if (error || !data || !analytics) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>

        <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-3">
            <p className="text-sm text-red-300">
              {error || 'No dashboard data available.'}
            </p>
            <button
              onClick={fetchDashboard}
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

  // 3. Prepare display arrays from both API responses
  const kpiCards = [
    {
      label: 'Total Tickets',
      value: data.totalTickets,
      subtext: 'All tracked tickets',
      icon: Ticket,
      iconBg: 'bg-indigo-500/15 text-indigo-400',
    },
    {
      label: 'Open',
      value: data.openTickets,
      subtext: `${getPercent(data.openTickets, data.totalTickets)}% of total`,
      icon: CircleDot,
      iconBg: 'bg-sky-500/15 text-sky-400',
    },
    {
      label: 'In Progress',
      value: data.inProgressTickets,
      subtext: `${getPercent(data.inProgressTickets, data.totalTickets)}% of total`,
      icon: Clock,
      iconBg: 'bg-amber-500/15 text-amber-400',
    },
    {
      label: 'Resolved',
      value: data.resolvedTickets,
      subtext: `${data.closedTickets} closed`,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-500/15 text-emerald-400',
    },
  ];

  const statusItems: BarItem[] = [
    {
      label: 'Open',
      count: data.openTickets,
      colorClass: 'bg-sky-500',
      textClass: 'text-sky-400',
    },
    {
      label: 'In Progress',
      count: data.inProgressTickets,
      colorClass: 'bg-amber-500',
      textClass: 'text-amber-400',
    },
    {
      label: 'Resolved',
      count: data.resolvedTickets,
      colorClass: 'bg-emerald-500',
      textClass: 'text-emerald-400',
    },
    {
      label: 'Closed',
      count: data.closedTickets,
      colorClass: 'bg-slate-400',
      textClass: 'text-slate-300',
    },
  ];

  const priorityItems: BarItem[] = [
    {
      label: 'Critical',
      count: data.criticalPriorityTickets,
      colorClass: 'bg-rose-500',
      textClass: 'text-rose-400',
    },
    {
      label: 'High',
      count: data.highPriorityTickets,
      colorClass: 'bg-amber-500',
      textClass: 'text-amber-400',
    },
    {
      label: 'Medium',
      count: data.mediumPriorityTickets,
      colorClass: 'bg-sky-500',
      textClass: 'text-sky-400',
    },
    {
      label: 'Low',
      count: data.lowPriorityTickets,
      colorClass: 'bg-emerald-500',
      textClass: 'text-emerald-400',
    },
  ];

  const resolutionRate = Math.min(
    100,
    Math.max(0, analytics.resolutionRatePercentage ?? 0)
  );

  // Convert Map<String, Long> (JSON object) to sorted [category, count] pairs
  const categoryEntries = Object.entries(
    analytics.ticketsByCategory ?? {}
  ).sort((a, b) => b[1] - a[1]);

  const dailyCounts = analytics.dailyTicketCounts ?? [];
  const maxDailyCount = Math.max(1, ...dailyCounts.map((d) => d.count));

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">
            Welcome back, {user?.fullName}. Live ticket overview and analytics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboard}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm px-3.5 py-2 rounded-lg transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>

          <Link
            to="/tickets"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            <span>View Tickets</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map(({ label, value, subtext, icon: Icon, iconBg }) => (
          <div
            key={label}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-start justify-between"
          >
            <div className="space-y-1">
              <p className="text-sm text-slate-400">{label}</p>
              <p className="text-3xl font-bold text-white">{value}</p>
              <p className="text-xs text-slate-500">{subtext}</p>
            </div>
            <div className={`p-2.5 rounded-lg ${iconBg}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Status & Priority Breakdown Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Tickets by Status
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Distribution across workflow stages
            </p>
          </div>

          <div className="space-y-4">
            {statusItems.map((item) => {
              const percent = getPercent(item.count, data.totalTickets);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className={item.textClass}>{item.label}</span>
                    <span className="text-slate-300 font-medium">
                      {item.count}{' '}
                      <span className="text-slate-500 font-normal">
                        ({percent}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.colorClass}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Tickets by Priority
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Workload grouped by urgency level
            </p>
          </div>

          <div className="space-y-4">
            {priorityItems.map((item) => {
              const percent = getPercent(item.count, data.totalTickets);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className={item.textClass}>{item.label}</span>
                    <span className="text-slate-300 font-medium">
                      {item.count}{' '}
                      <span className="text-slate-500 font-normal">
                        ({percent}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.colorClass}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Analytics Row: Resolution Rate & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Resolution Rate
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Percentage of tickets resolved or closed
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/15 text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-white">
                {resolutionRate.toFixed(1)}%
              </span>
              <span className="text-sm text-slate-400">
                {analytics.resolvedOrClosedTickets} of {analytics.totalTickets}{' '}
                tickets completed
              </span>
            </div>

            <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${resolutionRate}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Tickets by Category
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Highest-volume request categories
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-indigo-500/15 text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
          </div>

          {categoryEntries.length === 0 ? (
            <p className="text-sm text-slate-500">
              No category data recorded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {categoryEntries.map(([category, count]) => {
                const percent = getPercent(count, analytics.totalTickets);
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm gap-4">
                      <span className="text-slate-200 truncate">
                        {category.replace(/_/g, ' ')}
                      </span>
                      <span className="text-slate-300 font-medium shrink-0">
                        {count}{' '}
                        <span className="text-slate-500 font-normal">
                          ({percent}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>


{/* Daily Ticket Trend */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Daily Ticket Trend
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Tickets created per day
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-sky-500/15 text-sky-400">
            <ChartColumn className="w-5 h-5" />
          </div>
        </div>

        {dailyCounts.length === 0 ? (
          <p className="text-sm text-slate-500">
            No daily ticket trend data recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="h-48 flex items-end gap-2 sm:gap-3 pt-2 min-w-full">
              {dailyCounts.map((entry) => {
                const heightPercent =
                  entry.count === 0
                    ? 0
                    : Math.max(
                        8,
                        Math.round((entry.count / maxDailyCount) * 100)
                      );

                return (
                  <div
                    key={entry.date}
                    className="flex-1 min-w-[40px] h-full flex flex-col items-center justify-end gap-2 group"
                  >
                    <span className="text-xs font-medium text-slate-300">
                      {entry.count}
                    </span>
                    <div className="w-full max-w-12 flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-md transition-all duration-500 ${
                          entry.count === 0
                            ? 'bg-slate-800'
                            : 'bg-sky-500 group-hover:bg-sky-400'
                        }`}
                        style={{
                          height:
                            entry.count === 0 ? '4px' : `${heightPercent}%`,
                        }}
                        title={`${entry.date}: ${entry.count} ticket${
                          entry.count === 1 ? '' : 's'
                        }`}
                      />
                    </div>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      {formatShortDate(entry.date)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      
      {data.totalTickets === 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center text-sm text-slate-400">
          No tickets recorded yet. Once tickets are created, your status,
          priority, and analytics breakdowns will update automatically.
        </div>
      )}
    </div>
  );
}