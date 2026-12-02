import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Feather, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

export default function Login() {
  const { login, isAuthenticated, isAdmin, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/client/dashboard'} replace />;
  }

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      await refreshProfile();
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        const redirectTarget =
          location.state?.from?.pathname ||
          (sessionStorage.getItem('writeflow_pending_quote') ? '/client/requests/new' : '/client/dashboard');
        navigate(redirectTarget, { replace: true });
      }
    } catch (error) {
      toast.error(error.message || 'Unable to sign in');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left branding panel */}
      <div className="hidden w-1/2 flex-col justify-between bg-slate-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Feather className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">WriteFlow</span>
        </div>

        <div className="max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/80 px-3.5 py-1.5 text-xs font-medium text-blue-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Commercial Writing Operations Platform
          </div>
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">
            Streamline client writing briefs, deadlines, and editorial communication.
          </h2>
          <p className="text-sm leading-relaxed text-slate-400">
            Submit structured writing requests, track real-time progress across every milestone,
            exchange files, and collaborate directly with our editorial team in one unified workspace.
          </p>
        </div>

        <p className="text-xs text-slate-500">
          &copy; {new Date().getFullYear()} WriteFlow Platform. Secure HTTP-only session authentication.
        </p>
      </div>

      {/* Right login form */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <div className="mb-4 inline-flex items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Feather className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-slate-900">WriteFlow</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sign in to your account</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Enter your credentials to access your client or administrator workspace.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <Input
              label="Email Address"
              type="email"
              icon={Mail}
              placeholder="you@company.com"
              required
              error={errors.email?.message}
              {...register('email', {
                required: 'Email address is required',
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: 'Please enter a valid email address',
                },
              })}
            />

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className={`block w-full rounded-lg border bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.password
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-blue-500 focus:ring-blue-100'
                  }`}
                  {...register('password', {
                    required: 'Password is required',
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs font-medium text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full py-2.5">
              Sign In
            </Button>
          </form>

          <div className="space-y-2 text-center text-sm text-slate-600">
            <p>
              Need to submit a writing request?{' '}
              <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700">
                Submit Work Request
              </Link>
            </p>
            <p>
              Want to check rates first?{' '}
              <Link to="/pricing" className="font-semibold text-slate-800 hover:text-blue-600">
                View Pricing &amp; Quote Calculator
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
