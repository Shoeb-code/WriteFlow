import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Calculator } from 'lucide-react';
import { requestService } from '../../services/requestService';
import RequestForm from '../../components/requests/RequestForm';

export default function CreateRequest() {
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);

  const initialQuote = useMemo(() => {
    if (location.state?.quote) return location.state.quote;
    try {
      const saved = sessionStorage.getItem('writeflow_pending_quote');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, [location.state]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const { request } = await requestService.createRequest(formData);
      sessionStorage.removeItem('writeflow_pending_quote');
      toast.success(`Request ${request.requestId} submitted successfully!`);
      navigate(`/client/requests/${request.requestId}`, { replace: true });
    } catch (error) {
      toast.error(error.message || 'Failed to submit writing request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            to="/client/requests"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Requests
          </Link>
          <h2 className="mt-2 text-xl font-bold text-slate-900">Submit a New Writing Request</h2>
          <p className="mt-1 text-sm text-slate-500">
            Select your pricing plan, page count, and preferred delivery date, then describe your
            writing requirements.
          </p>
        </div>

        <Link
          to="/client/pricing"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <Calculator className="h-3.5 w-3.5 text-blue-600" />
          Compare Pricing Plans
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <RequestForm
          onSubmit={handleSubmit}
          isSubmitting={submitting}
          initialQuote={initialQuote}
        />
      </div>
    </div>
  );
}
