import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Feather, Lock, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

export default function Register() {
  const { register: registerAccount, isAuthenticated, isAdmin, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/client/dashboard'} replace />;
  }

  const onSubmit = async ({ confirmPassword: _confirm, ...payload }) => {
    try {
      const user = await registerAccount(payload);
      await refreshProfile();
      toast.success(`Welcome to WriteFlow, ${user.name}!`);
      const redirectTo =
        location.state?.redirectTo ||
        (sessionStorage.getItem('writeflow_pending_quote') ? '/client/requests/new' : '/client/dashboard');
      navigate(redirectTo, { replace: true, state: { quote: location.state?.quote } });
    } catch (error) {
      toast.error(error.message || 'Registration failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 sm:px-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Feather className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Create your client account
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Start submitting writing requests and tracking deliveries in minutes.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <Input
            label="Full Name"
            icon={User}
            placeholder="Jane Doe"
            required
            error={errors.name?.message}
            {...register('name', {
              required: 'Full name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
            })}
          />

          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            placeholder="jane@company.com"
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

          <Input
            label="Phone Number"
            type="tel"
            icon={Phone}
            placeholder="+1 (555) 234-5678"
            required
            error={errors.phone?.message}
            {...register('phone', {
              required: 'Phone number is required',
              minLength: { value: 7, message: 'Please enter a valid phone number' },
            })}
          />

          <div className="space-y-1.5">
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700">
              Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 6 characters"
                className={`block w-full rounded-lg border bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.password
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-blue-500 focus:ring-blue-100'
                }`}
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' },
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

          <Input
            label="Confirm Password"
            type="password"
            icon={Lock}
            placeholder="Re-enter your password"
            required
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (val) => val === watch('password') || 'Passwords do not match',
            })}
          />

          <Button type="submit" loading={isSubmitting} className="mt-2 w-full py-2.5">
            Create Client Account
          </Button>
        </form>

        <div className="space-y-2 text-center text-sm text-slate-600">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">
              Sign in instead
            </Link>
          </p>
          <p>
            <Link to="/pricing" className="font-medium text-slate-700 hover:text-blue-600">
              View Pricing Plans &amp; Quote Calculator
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
