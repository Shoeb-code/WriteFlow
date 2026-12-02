import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, ExternalLink, RefreshCw } from 'lucide-react';
import { requestService } from '../../services/requestService';
import DashboardHeader from '../../components/admin/dashboard/DashboardHeader';
import StatisticsCards from '../../components/admin/dashboard/StatisticsCards';
import RequestStatusChart from '../../components/admin/dashboard/RequestStatusChart';
import RequestTrendsChart from '../../components/admin/dashboard/RequestTrendsChart';
import WorkCategoryBreakdown from '../../components/admin/dashboard/WorkCategoryBreakdown';
import RecentRequests from '../../components/admin/dashboard/RecentRequests';
import UpcomingDeadlines from '../../components/admin/dashboard/UpcomingDeadlines';
import RecentClients from '../../components/admin/dashboard/RecentClients';
import BusinessOverview from '../../components/admin/dashboard/BusinessOverview';
import RecentActivity from '../../components/admin/dashboard/RecentActivity';
import ReviewsOverview from '../../components/admin/dashboard/ReviewsOverview';
import QuickActions from '../../components/admin/dashboard/QuickActions';

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-28 rounded-xl border border-slate-200 bg-white" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-32 rounded-xl border border-slate-200 bg-white" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-72 rounded-xl border border-slate-200 bg-white" />
        <div className="h-72 rounded-xl border border-slate-200 bg-white" />
      </div>
      <div className="h-80 rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [trendLoading, setTrendLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [trendRange, setTrendRange] = useState('30d');
  const [dashboard, setDashboard] = useState(null);

  const loadDashboard = useCallback(
    async ({ range = trendRange, silent = false, isTrendOnly = false } = {}) => {
      if (!silent && !isTrendOnly) {
        setLoading(true);
      } else if (isTrendOnly) {
        setTrendLoading(true);
      } else {
        setRefreshing(true);
      }
      setErrorMsg('');

      try {
        const data = await requestService.getAdminDashboard({ trendRange: range });
        setDashboard(data);
      } catch (error) {
        const msg = error.message || 'Unable to load admin dashboard data.';
        setErrorMsg(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
        setRefreshing(false);
        setTrendLoading(false);
      }
    },
    [trendRange]
  );

  useEffect(() => {
    loadDashboard({ range: '30d' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRangeChange = (nextRange) => {
    setTrendRange(nextRange);
    loadDashboard({ range: nextRange, isTrendOnly: true });
  };

  if (loading && !dashboard) {
    return <DashboardSkeleton />;
  }

  if (errorMsg && !dashboard) {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-10 text-center shadow-xs">
        <AlertTriangle className="mx-auto h-9 w-9 text-rose-500" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">Failed to Load Admin Dashboard</h2>
        <p className="mt-1 text-sm text-slate-500">{errorMsg}</p>
        <button
          type="button"
          onClick={() => loadDashboard({ range: trendRange })}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const data = dashboard || {};
  const stats = data.statistics || {};
  const attentionCount = (stats.newRequests || 0) + (data.reviews?.pendingReviews || 0);
  const isEmptyDatabase = (stats.totalRequests || 0) === 0;

  return (
    <div className="space-y-6">
      <DashboardHeader
        attentionCount={attentionCount}
        refreshing={refreshing}
        onRefresh={() => loadDashboard({ range: trendRange, silent: true })}
      />

      {isEmptyDatabase && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/70 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Welcome to WriteFlow! Your dashboard is ready.
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Client submissions will appear here once they start placing requests.
            </p>
          </div>
          <Link
            to="/register"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 sm:text-sm"
          >
            View Client Request Form
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>
      )}

      <StatisticsCards statistics={stats} />

      <QuickActions />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RequestStatusChart statusBreakdown={data.statusBreakdown || []} />
        <RequestTrendsChart
          requestTrends={data.requestTrends || { range: trendRange, points: [] }}
          onRangeChange={handleRangeChange}
          loading={trendLoading}
        />
      </div>

      <WorkCategoryBreakdown workCategories={data.workCategories || []} />

      <RecentRequests requests={data.recentRequests || []} />

      <BusinessOverview workload={data.workload || {}} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <UpcomingDeadlines deadlines={data.upcomingDeadlines || []} />
        <RecentClients clients={data.recentClients || []} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RecentActivity activities={data.recentActivity || []} />
        <ReviewsOverview reviews={data.reviews || {}} />
      </div>
    </div>
  );
}
