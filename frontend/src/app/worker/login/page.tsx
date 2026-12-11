"use client";

import { useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';
import { Lock, Phone, QrCode, User, Wallet } from 'lucide-react';
import {
  GlassButton,
  GlassCard,
  GlassTabs,
} from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import FlipText from '@/components/block/flip-text';
import FixNowLogo from '@/components/block/fixnow-logo';

const COLS = 13;
const ROWS = 7;
const gridFade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2));
  return Math.min(1, Math.max(0, (1 - distance) / 0.45));
};

export default function WorkerLogin() {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [password, setPassword] = useState('');
  const [upiId, setUpiId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [qrUploading, setQrUploading] = useState(false);
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'REGISTER') {
        const res = await api.post('/auth/register', { name, phone, password, role: 'WORKER', upiId });
        setAuth(res.data.data.token, res.data.data.user);
        router.push('/worker');
      } else {
        const res = await api.post('/auth/login', { phone, password });
        setAuth(res.data.data.token, res.data.data.user);
        router.push('/worker');
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setError('');
    setQrUploading(true);
    try {
      const formData = new FormData();
      formData.append('qr', e.target.files[0]);
      const res = await api.post('/auth/parse-qr', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.data?.upiId) {
        setUpiId(res.data.data.upiId);
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.response?.data?.message || 'Failed to parse QR code');
    } finally {
      setQrUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="relative isolate min-h-screen bg-[#F6F4EF] dark:bg-[#121211] flex items-center justify-center p-6 font-sans text-[#1E2421] dark:text-[#F6F4EF]">
      <Link href="/" className="absolute top-6 left-6 hover:opacity-85 transition-opacity">
        <FixNowLogo />
      </Link>

      <div
        aria-hidden
        className="pointer-events-none fixed top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]"
      >
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <span
            key={i}
            className="relative size-10"
            style={{ opacity: gridFade(i % COLS, Math.floor(i / COLS)) }}
          >
            <span className="absolute inset-x-0 top-0 h-px bg-black/[0.06] dark:bg-white/[0.07]" />
            <span className="absolute inset-y-0 left-0 w-px bg-black/[0.06] dark:bg-white/[0.07]" />
          </span>
        ))}
      </div>

      <GlassCard className="w-full max-w-md p-8 animate-calm-in">
        <div className="text-center mb-7">
          <span className="mb-3 inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-3 py-1 text-xs font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
            Cooperative Technician Network
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
            <FlipText hoverText="Fair pay, local gigs.">Professional Portal</FlipText>
          </h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm mt-1.5">
            Access nearby dispatches, OCR billing, and direct payouts
          </p>
        </div>

        <div className="flex justify-center mb-7">
          <GlassTabs
            aria-label="Worker auth mode"
            size="sm"
            value={mode}
            onValueChange={setMode}
            options={[
              { value: 'LOGIN', label: 'Sign In' },
              { value: 'REGISTER', label: 'Register' },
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
            <>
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
                  placeholder="Ramesh Kumar"
                  required={mode === 'REGISTER'}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5 px-3">
                  UPI ID for Direct Payouts
                </label>
                <div className="space-y-2.5">
                  <GlassInput
                    size="lg"
                    type="text"
                    value={upiId}
                    onValueChange={setUpiId}
                    start={<Wallet className="w-4 h-4" />}
                    placeholder="example@bank"
                  />
                  <label
                    className={`flex items-center justify-center gap-2 w-full rounded-full border border-dashed border-black/15 dark:border-white/20 bg-white/40 dark:bg-neutral-900/40 py-2.5 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-white/70 dark:hover:bg-neutral-800/60 transition-colors cursor-pointer ${
                      qrUploading ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    {qrUploading ? 'Parsing QR Code...' : 'Or Upload UPI QR Screenshot'}
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      disabled={qrUploading}
                      onChange={handleQrUpload}
                    />
                  </label>
                </div>
              </div>
            </>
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
              required
            />
          </div>

          <div className="pt-2">
            <GlassButton
              type="submit"
              size="lg"
              material="tinted"
              disabled={loading}
              className="w-full bg-[#2F5D50] text-white"
            >
              {loading ? 'Processing...' : mode === 'LOGIN' ? 'Sign In' : 'Register'}
            </GlassButton>
          </div>
        </form>

        <div className="mt-6 pt-5 border-t border-black/[0.06] dark:border-white/[0.08] text-center">
          <Link
            href="/customer/login"
            className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
          >
            Looking to book a repair? Switch to Customer Portal &rarr;
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
