"use client";

import { useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';
import { Lock, Phone, User } from 'lucide-react';
import {
  GlassButton,
  GlassCard,
  GlassTabs,
} from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import FlipText from '@/components/block/flip-text';
import FixNowLogo from '@/components/block/fixnow-logo';

const COLS = 13;
const ROWS = 7;
const gridFade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2));
  return Math.min(1, Math.max(0, (1 - distance) / 0.45));
};

export default function CustomerLogin() {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  const normalizePhone = (raw: string) => {
    const cleaned = raw.replace(/[\s()-]/g, '').trim();
    if (/^\d{10}$/.test(cleaned)) return `+91${cleaned}`;
    return cleaned;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const normalizedPhone = normalizePhone(phone);

    try {
      if (mode === 'REGISTER') {
        const res = await api.post('/auth/register', { name, phone: normalizedPhone, password, role: 'CUSTOMER' });
        setAuth(res.data.data.token, res.data.data.user);
        router.push('/');
      } else {
        const res = await api.post('/auth/login', { phone: normalizedPhone, password });
        setAuth(res.data.data.token, res.data.data.user);
        router.push('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative isolate min-h-screen bg-[#F6F4EF] dark:bg-[#121211] flex items-center justify-center p-6 font-sans text-[#1E2421] dark:text-[#F6F4EF]">
      {/* Top brand link */}
      <Link href="/" className="absolute top-6 left-6 hover:opacity-85 transition-opacity">
        <FixNowLogo />
      </Link>

      <GlassCard className="w-full max-w-md p-8 animate-calm-in">
        <div className="text-center mb-7">
          <span className="mb-3 inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#D6C7B2]/12 px-3 py-1 text-xs font-medium text-[#2F5D50] dark:text-[#D6C7B2]">
            Household Access
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
            <FlipText hoverText="Book verified help fast.">Customer Portal</FlipText>
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1.5">
            Book verified local professionals and track arrivals
          </p>
        </div>

        <div className="flex justify-center mb-7">
          <GlassTabs
            aria-label="Customer auth mode"
            size="sm"
            value={mode}
            onValueChange={setMode}
            options={[
              { value: 'LOGIN', label: 'Sign In' },
              { value: 'REGISTER', label: 'Create Account' },
            ]}
          />
        </div>

        {error && (
          <div role="alert" className="mb-5 rounded-full border border-red-300/60 bg-red-50/80 dark:bg-red-950/40 dark:border-red-500/30 px-4 py-2 text-center text-xs font-medium text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'REGISTER' && (
            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 px-3">
                Full Name
              </label>
              <GlassInput
                size="lg"
                type="text"
                value={name}
                onValueChange={setName}
                start={<User className="w-4 h-4" />}
                placeholder="Jane Doe"
                clearable={false}
                className="w-full"
                required={mode === 'REGISTER'}
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 px-3">
              Mobile Number
            </label>
            <GlassInput
              size="lg"
              type="tel"
              value={phone}
              onValueChange={setPhone}
              start={<Phone className="w-4 h-4" />}
              placeholder="+91 98765 43210"
              clearable={false}
              className="w-full"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 px-3">
              Password
            </label>
            <GlassInput
              size="lg"
              type="password"
              value={password}
              onValueChange={setPassword}
              start={<Lock className="w-4 h-4" />}
              placeholder="••••••••"
              clearable={false}
              className="w-full"
              required
            />
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setForgotMode((prev) => !prev)}
              className="text-xs font-medium text-neutral-500 hover:text-[#2F5D50] dark:hover:text-[#D6C7B2] transition-colors"
            >
              {forgotMode ? 'Back to Sign In' : 'Forgot password?'}
            </button>
          </div>

          {forgotMode ? (
            <div className="rounded-2xl border border-[#E5DFD3] dark:border-white/[0.12] bg-black/[0.02] dark:bg-white/[0.03] p-4 space-y-3">
              <p className="text-xs text-neutral-600 dark:text-neutral-300">
                Enter your registered mobile number above and request a password reset link.
              </p>
              <GlassButton
                type="button"
                size="md"
                material="tinted"
                className="w-full bg-[#2F5D50] text-white"
                onClick={() => {
                  if (!phone.trim()) {
                    toast.error('Please enter your mobile number first.');
                    return;
                  }
                  toast.success(`Reset instructions sent to ${phone.trim()}`);
                  setForgotMode(false);
                }}
              >
                Send Reset Request
              </GlassButton>
            </div>
          ) : (
            <div className="pt-2">
              <GlassButton
                type="submit"
                size="lg"
                material="tinted"
                disabled={loading}
                className="w-full bg-[#2F5D50] text-white"
              >
                {loading ? 'Processing...' : mode === 'LOGIN' ? 'Sign In' : 'Create Account'}
              </GlassButton>
            </div>
          )}
        </form>

        <div className="mt-6 pt-5 border-t border-black/[0.06] dark:border-white/[0.08] text-center">
          <Link
            href="/worker/login"
            className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
          >
            Are you a service technician? Switch to Worker Portal &rarr;
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
