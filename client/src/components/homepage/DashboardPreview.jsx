import { useState } from 'react';
import { Calendar, CheckCircle2, Clock, MessageSquare } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import Reveal from './Reveal';

const ILLUSTRATIVE_REQUESTS = [
  {
    id: 'REQ-2026-1042',
    title: 'API Integration & Developer Guide',
    category: 'Technical Writing',
    status: 'In Progress',
    assignedDeliveryDate: '15 Dec 2026',
    recentMessages: [
      {
        sender: 'Admin Team',
        time: 'Today, 10:28 AM',
        text: 'We have reviewed your requirements and assigned a delivery date of 15 December.',
      },
      {
        sender: 'You',
        time: 'Today, 10:32 AM',
        text: 'Thank you! Looking forward to following updates here.',
      },
    ],
    history: [
      { status: 'Pending', date: '10 Dec', note: 'Request submitted by client' },
      { status: 'Under Review', date: '10 Dec', note: 'Requirements & brief checked' },
      { status: 'Accepted', date: '11 Dec', note: 'Delivery date assigned (15 Dec)' },
      { status: 'In Progress', date: '11 Dec', note: 'Drafting underway' },
    ],
  },
  {
    id: 'REQ-2026-1039',
    title: 'Literature Review on Sustainable Logistics',
    category: 'Research Writing',
    status: 'Under Review',
    assignedDeliveryDate: '18 Dec 2026',
    recentMessages: [
      {
        sender: 'Admin Team',
        time: 'Yesterday, 4:15 PM',
        text: 'Your reference PDFs were received. Confirming outline structure shortly.',
      },
    ],
    history: [
      { status: 'Pending', date: '09 Dec', note: 'Request submitted with 2 attachments' },
      { status: 'Under Review', date: '10 Dec', note: 'Admin reviewing source notes' },
    ],
  },
  {
    id: 'REQ-2026-1028',
    title: 'Annual Operations Executive Summary',
    category: 'Content Writing',
    status: 'Completed',
    assignedDeliveryDate: '01 Dec 2026',
    recentMessages: [
      {
        sender: 'Admin Team',
        time: '01 Dec, 3:05 PM',
        text: 'Completed document has been uploaded to your request workspace.',
      },
    ],
    history: [
      { status: 'Pending', date: '25 Nov', note: 'Request submitted by client' },
      { status: 'Accepted', date: '26 Nov', note: 'Confirmed for 01 Dec' },
      { status: 'In Progress', date: '27 Nov', note: 'Document drafting' },
      { status: 'Completed', date: '01 Dec', note: 'Final delivery completed' },
    ],
  },
];

export default function DashboardPreview() {
  const [selectedId, setSelectedId] = useState(ILLUSTRATIVE_REQUESTS[0].id);
  const active =
    ILLUSTRATIVE_REQUESTS.find((item) => item.id === selectedId) || ILLUSTRATIVE_REQUESTS[0];

  return (
    <section
      aria-labelledby="platform-experience-heading"
      className="border-b border-[#E6DFD3] bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-[#E6DFD3] pb-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A6A56]">
                Platform Experience · Illustrative Workspace Preview
              </p>
              <h2
                id="platform-experience-heading"
                className="mt-3 font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              >
                Everything Organized in One Place.
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-slate-500">
              Sample client interface built with WriteFlow components. Click any row below to
              inspect messages and request history.
            </p>
          </div>

          {/* Real Application Interface Mockup */}
          <div className="mt-10 overflow-hidden rounded-md border border-[#D8CFC0] bg-[#FAF8F5] shadow-lg shadow-slate-900/5">
            {/* Top Workspace Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DFD3] bg-white px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="font-serif text-base font-semibold text-slate-900">
                  My Requests
                </span>
                <span className="rounded-sm border border-[#E6DFD3] bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Illustrative Preview
                </span>
              </div>
              <span className="text-xs text-slate-500">Client Portal · Request Workspace</span>
            </div>

            <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-12">
              {/* Left: My Requests Table */}
              <div className="overflow-hidden rounded-md border border-[#E6DFD3] bg-white lg:col-span-7">
                <div className="border-b border-slate-100 px-5 py-3.5">
                  <h3 className="text-sm font-semibold text-slate-900">My Requests</h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px] text-left text-sm">
                    <thead className="border-b border-slate-100 bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Request ID</th>
                        <th className="px-4 py-3">Writing Category</th>
                        <th className="px-4 py-3">Current Status</th>
                        <th className="px-4 py-3 text-right">Assigned Delivery</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {ILLUSTRATIVE_REQUESTS.map((req) => {
                        const selected = req.id === active.id;
                        return (
                          <tr
                            key={req.id}
                            onClick={() => setSelectedId(req.id)}
                            className={`cursor-pointer transition-colors ${
                              selected ? 'bg-[#F3EFE8]/70' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="px-4 py-3.5">
                              <span className="font-mono text-xs font-semibold text-[#1E3A5F]">
                                {req.id}
                              </span>
                              <p className="mt-0.5 text-xs font-medium text-slate-900">
                                {req.title}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-600">{req.category}</td>
                            <td className="px-4 py-3.5">
                              <StatusBadge status={req.status} />
                            </td>
                            <td className="px-4 py-3.5 text-right text-xs font-medium text-slate-700 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                {req.assignedDeliveryDate}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right: Recent Messages & Request History */}
              <div className="space-y-5 lg:col-span-5">
                {/* Recent Messages */}
                <div className="rounded-md border border-[#E6DFD3] bg-white p-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-[#1E3A5F]" />
                      <h3 className="text-sm font-semibold text-slate-900">Recent Messages</h3>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {active.id}
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    {active.recentMessages.map((msg, i) => (
                      <div
                        key={i}
                        className="rounded-sm border border-[#EDE8DF] bg-[#FAF8F5] p-3 text-xs"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-800">{msg.sender}</span>
                          <span className="text-slate-400">{msg.time}</span>
                        </div>
                        <p className="mt-1 leading-relaxed text-slate-600">{msg.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Request History */}
                <div className="rounded-md border border-[#E6DFD3] bg-white p-5">
                  <h3 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
                    Request History
                  </h3>
                  <ol className="mt-3.5 space-y-3 border-l border-[#DFD7CA] pl-4">
                    {active.history.map((entry, idx) => {
                      const isLatest = idx === active.history.length - 1;
                      return (
                        <li key={entry.status + entry.date} className="relative text-xs">
                          <span
                            className={`absolute -left-[21px] top-0.5 flex h-3 w-3 items-center justify-center rounded-full ${
                              isLatest ? 'bg-[#1E3A5F] text-white' : 'bg-[#D8CFC0]'
                            }`}
                          >
                            {isLatest ? (
                              <CheckCircle2 className="h-2.5 w-2.5" />
                            ) : (
                              <Clock className="h-2 w-2 text-slate-600" />
                            )}
                          </span>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-800">{entry.status}</span>
                            <span className="text-[11px] text-slate-400">{entry.date}</span>
                          </div>
                          <p className="mt-0.5 text-slate-600">{entry.note}</p>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
