import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  FolderKanban,
  MessageSquare,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import Reveal from './Reveal';

const STAT_CARDS = [
  { label: 'Total Requests', value: '12', icon: FolderKanban, tone: 'text-slate-700 bg-slate-100' },
  { label: 'Pending Requests', value: '2', icon: Clock, tone: 'text-amber-700 bg-amber-50' },
  { label: 'In Progress', value: '3', icon: FileText, tone: 'text-blue-700 bg-blue-50' },
  {
    label: 'Completed Requests',
    value: '7',
    icon: CheckCircle2,
    tone: 'text-emerald-700 bg-emerald-50',
  },
];

const SAMPLE_REQUESTS = [
  {
    id: 'REQ-2026-1042',
    title: 'API Integration & Developer Guide',
    category: 'Technical Writing',
    status: 'In Progress',
    deliveryDate: '15 Dec 2026',
    adminMessage:
      'We have reviewed your technical outline and assigned a delivery date of 15 December. Section drafts are underway.',
    messageTime: '10 mins ago',
  },
  {
    id: 'REQ-2026-1039',
    title: 'Q4 Sustainability Research Summary',
    category: 'Research Writing',
    status: 'Under Review',
    deliveryDate: '18 Dec 2026',
    adminMessage:
      'Your attached reference sources have been received. Our team is confirming the final structure before starting.',
    messageTime: '2 hours ago',
  },
  {
    id: 'REQ-2026-1034',
    title: 'SaaS Product Onboarding Blog Series',
    category: 'Blog Writing',
    status: 'Pending',
    deliveryDate: '21 Dec 2026',
    adminMessage:
      'Request received! An admin reviewer will confirm your preferred delivery date shortly.',
    messageTime: 'Yesterday',
  },
  {
    id: 'REQ-2026-1028',
    title: 'Literature Review on Cloud Security',
    category: 'Academic Writing',
    status: 'Completed',
    deliveryDate: '01 Dec 2026',
    adminMessage:
      'Your completed document and formatted references are ready in your request workspace.',
    messageTime: 'Dec 01',
  },
];

export default function DashboardPreview() {
  const [selectedId, setSelectedId] = useState(SAMPLE_REQUESTS[0].id);
  const activeRequest =
    SAMPLE_REQUESTS.find((req) => req.id === selectedId) || SAMPLE_REQUESTS[0];

  return (
    <section aria-labelledby="dashboard-preview-heading" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">
              Dashboard Overview
            </span>
            <h2
              id="dashboard-preview-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              Stay in Control of Every Request
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Your personal dashboard keeps all your writing requests, messages, and deadlines
              organized in one place.
            </p>
          </div>

          {/* Large Browser-Frame Dashboard Mockup */}
          <div className="mt-12 overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-50 shadow-2xl shadow-slate-900/5">
            {/* Mockup Browser Chrome */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-slate-200" />
                <span className="h-3 w-3 rounded-full bg-slate-200" />
                <span className="h-3 w-3 rounded-full bg-slate-200" />
                <span className="ml-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500">
                  app.writeflow / client / dashboard
                </span>
              </div>
              <span className="text-xs font-medium text-slate-400">
                Interactive preview · Click any request row
              </span>
            </div>

            <div className="space-y-6 p-5 sm:p-8">
              {/* 4 Summary Stat Cards */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {STAT_CARDS.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-500">{stat.label}</span>
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.tone}`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Main Table + Latest Admin Message Grid */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Recent Request Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs lg:col-span-8">
                  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">Recent Requests</h3>
                      <p className="text-xs text-slate-500">
                        Track statuses and assigned delivery dates across active projects
                      </p>
                    </div>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                      4 shown
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[540px] text-left text-sm">
                      <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-5 py-3">Request</th>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Delivery Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {SAMPLE_REQUESTS.map((row) => {
                          const isSelected = row.id === activeRequest.id;
                          return (
                            <tr
                              key={row.id}
                              onClick={() => setSelectedId(row.id)}
                              className={`cursor-pointer transition-colors ${
                                isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                              }`}
                            >
                              <td className="px-5 py-3.5">
                                <p className="font-mono text-[11px] font-semibold text-blue-600">
                                  {row.id}
                                </p>
                                <p className="mt-0.5 font-medium text-slate-900">{row.title}</p>
                              </td>
                              <td className="px-4 py-3.5 text-xs text-slate-600">
                                {row.category}
                              </td>
                              <td className="px-4 py-3.5">
                                <StatusBadge status={row.status} />
                              </td>
                              <td className="px-5 py-3.5 text-right text-xs font-medium text-slate-700 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1.5">
                                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                  {row.deliveryDate}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Latest Admin Message Panel */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-4">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                          <MessageSquare className="h-4 w-4" />
                        </span>
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">
                            Latest Admin Message
                          </h3>
                          <p className="text-[11px] text-slate-500">{activeRequest.id}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-slate-400">
                        {activeRequest.messageTime}
                      </span>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800">
                          {activeRequest.title}
                        </span>
                      </div>
                      <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                        <p className="text-xs font-semibold text-blue-800">WriteFlow Admin</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                          &ldquo;{activeRequest.adminMessage}&rdquo;
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs">
                    <span className="text-slate-500">Expected Delivery</span>
                    <span className="font-semibold text-slate-900">
                      {activeRequest.deliveryDate}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
