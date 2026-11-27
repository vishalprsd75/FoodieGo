import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await login(email, password);
      navigate('/');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoCustomerLogin = async () => {
    try {
      setLoading(true);
      setEmail('customer@foodiego.com');
      setPassword('password123');
      await login('customer@foodiego.com', 'password123');
      navigate('/');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 group mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <span className="text-white font-extrabold text-2xl font-display">F</span>
          </div>
          <span className="text-3xl font-extrabold font-display text-slate-900">
            Foodie<span className="text-primary-500">Go</span>
          </span>
        </Link>
        <h2 className="text-2xl font-bold text-slate-900 font-display">
          Welcome back
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Sign in to your customer account to order delicious food
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-slate-200 sm:px-10 space-y-6">
          {/* Quick Demo Login Button */}
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-primary-700 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-primary-500" />
              <span>One-Click Demo Access</span>
            </div>
            <button
              type="button"
              onClick={handleDemoCustomerLogin}
              disabled={loading}
              className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-md transition-all active:scale-95"
            >
              🚀 Fill & Login as Demo Customer (Rahul)
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. rahul@example.com"
                  className="input-field pl-10 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-10 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary text-xs py-3 flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-primary-500 hover:underline">
              Create Account
            </Link>
          </div>

          {/* Quick links to other portal logins */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-4 text-xs">
            <Link to="/delivery/login" className="text-slate-500 hover:text-primary-500 font-medium">
              Delivery Partner Login →
            </Link>
            <span className="text-slate-300">•</span>
            <Link to="/admin/login" className="text-slate-500 hover:text-primary-500 font-medium">
              Admin Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
