import { Link } from 'react-router-dom';
import { ExternalLink, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { WORDS_PER_PAGE } from '../../utils/constants';
import PageHeader from '../../components/admin/common/PageHeader';

export default function AdminSettings() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Admin & System Settings"
        description="Review your active administrator session, security protections, and public platform entry points."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Admin Account */}
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">Administrator Profile</h3>
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Name</dt>
              <dd className="font-semibold text-slate-900">{user?.name}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium text-slate-900">{user?.email}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2.5">
              <dt className="text-slate-500">Role</dt>
              <dd className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-blue-700">
                {user?.role}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Configured Words / Page</dt>
              <dd className="font-semibold text-slate-900">{WORDS_PER_PAGE} words</dd>
            </div>
          </dl>
        </section>

        {/* Security Status */}
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-semibold text-slate-900">Active Security Controls</h3>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>Admin credentials stored in environment variables and hashed with bcrypt.</span>
            </li>
            <li className="flex items-start gap-2">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>HTTP-only cookie JWT authentication protecting all /api/admin/* endpoints.</span>
            </li>
            <li className="flex items-start gap-2">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>Client phone numbers and uploaded attachments restricted from public access.</span>
            </li>
            <li className="flex items-start gap-2">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>Rate limiting enabled on public request and review submissions.</span>
            </li>
          </ul>
        </section>
      </div>

      {/* Quick Public Links */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-sm font-semibold text-slate-900">Public Website Links</h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Homepage
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/register"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Client Work Request Form (/register)
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/pricing"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Pricing Page (/pricing)
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/reviews"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Reviews Page (/reviews)
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
