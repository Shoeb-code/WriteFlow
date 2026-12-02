import { Link } from 'react-router-dom';
import { ArrowRight, Phone, Users } from 'lucide-react';
import { toTelHref } from '../../../utils/constants';
import { formatDate } from '../../../utils/formatDate';

export default function RecentClients({ clients = [] }) {
  return (
    <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Recent Clients</h3>
          <p className="text-xs text-slate-500">Unique clients grouped by phone number</p>
        </div>
        <Link
          to="/admin/clients"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          All Clients
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {clients.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <Users className="h-7 w-7 text-slate-300" />
          <p className="mt-2.5 text-sm font-medium text-slate-700">No client contacts yet</p>
          <p className="mt-1 text-xs text-slate-400">
            Client phone records will appear here once requests are submitted.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {clients.map((client) => (
            <li
              key={client._id || client.phone}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{client.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {client.totalRequests} request{client.totalRequests === 1 ? '' : 's'} · Latest:{' '}
                  {client.latestWorkCategory} ({formatDate(client.latestRequestDate)})
                </p>
              </div>

              <div className="flex items-center gap-2">
                {client.phone && (
                  <a
                    href={toTelHref(client.phone)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Phone className="h-3 w-3 text-blue-600" />
                    Call Client
                  </a>
                )}
                <Link
                  to={`/admin/requests?search=${encodeURIComponent(client.phone || client.name)}`}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  View Client
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
