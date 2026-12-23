"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useStomp } from '@/hooks/useStomp';

const MapPicker = dynamic(() => import('@/components/MapPicker'), { ssr: false });
import Link from 'next/link';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import {
  GlassButton,
  GlassCard,
  GlassTabs,
} from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import FlipText from '@/components/block/flip-text';
import FixNowLogo from '@/components/block/fixnow-logo';
import DashboardThemeToggle from '@/components/block/dashboard-theme-toggle';
import {
  OrbitalArcsLoader,
  ShimmerCardLoader,
  StepRelayLoader,
} from '@/components/block/loading-animations';

// ─── Calm Neutral Status Config ────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; dot: string }> = {
  SEARCHING:             { label: 'Searching for Worker', dot: 'bg-neutral-400 animate-pulse' },
  ACCEPTED:              { label: 'Worker Assigned',      dot: 'bg-neutral-700 dark:bg-neutral-300' },
  ARRIVED:               { label: 'Worker Arrived',       dot: 'bg-neutral-800 dark:bg-neutral-200' },
  IN_PROGRESS:           { label: 'In Progress',          dot: 'bg-neutral-900 dark:bg-white animate-pulse' },
  PAYMENT_PENDING:       { label: 'Payment Due',          dot: 'bg-neutral-700 dark:bg-neutral-300' },
  PAYMENT_CLAIMED:       { label: 'Payment Sent',         dot: 'bg-neutral-600 dark:bg-neutral-400' },
  COMPLETED:             { label: 'Completed',            dot: 'bg-neutral-900 dark:bg-neutral-100' },
  CANCELLED:             { label: 'Cancelled',            dot: 'bg-neutral-300 dark:bg-neutral-700' },
  CANCELLED_COMPENSATED: { label: 'Cancelled',            dot: 'bg-neutral-300 dark:bg-neutral-700' },
};

// ─── Service SVG icons ─────────────────────────────────────────────────────
function ServiceIcon({ type }: { type: string }) {
  const cls = "w-5 h-5 text-neutral-600 dark:text-neutral-300";
  switch (type) {
    case 'ELECTRICIAN': return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>;
    case 'PLUMBER':     return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>;
    case 'AC_REPAIR':   return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 3v1m0 16v1M4.22 4.22l.707.707m12.146 12.146l.707.707M1 12h2m18 0h2M4.22 19.78l.707-.707M18.364 5.636l.707-.707M12 6a6 6 0 100 12 6 6 0 000-12z"/></svg>;
    case 'PAINTER':     return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/></svg>;
    case 'CARPENTER':   return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"/></svg>;
    default:            return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>;
  }
}

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} onMouseEnter={() => setHover(star)} onMouseLeave={() => setHover(0)} onClick={() => onChange(star)} className="transition-transform hover:scale-110">
          <svg className={`w-7 h-7 transition-colors ${(hover || value) >= star ? 'fill-neutral-900 text-neutral-900 dark:fill-neutral-100 dark:text-neutral-100' : 'fill-neutral-200 text-neutral-200 dark:fill-neutral-800 dark:text-neutral-800'}`} viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </button>
      ))}
    </div>
  );
}

function StarsDisplay({ value, size = 'sm' }: { value: number; size?: 'sm' | 'xs' }) {
  const sz = size === 'xs' ? 'w-3 h-3' : 'w-4 h-4';
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} className={`${sz} ${s <= value ? 'fill-neutral-800 text-neutral-800 dark:fill-neutral-200 dark:text-neutral-200' : 'fill-neutral-200 text-neutral-200 dark:fill-neutral-800 dark:text-neutral-800'}`} viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

// ─── Job Detail Panel ──────────────────────────────────────────────────────
function JobDetailPanel({ booking, token, onClose, onRefresh }: {
  booking: any; token: string; onClose: () => void; onRefresh: () => void;
}) {
  const [rating, setRating] = useState<number>(booking.customer_rating || 0);
  const [comment, setComment] = useState<string>(booking.customer_comment || "");
  const [submittingRating, setSubmittingRating] = useState(false);
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [callingMasked, setCallingMasked] = useState(false);
  const [showDispute, setShowDispute] = useState(false);
  const [disputeReason, setDisputeReason] = useState("Billing / Receipt Mismatch");
  const [disputeDesc, setDisputeDesc] = useState("");
  const [submittingDispute, setSubmittingDispute] = useState(false);
  const [workerCoords, setWorkerCoords] = useState<{ lat: number; lng: number } | null>(
    booking.worker_latitude && booking.worker_longitude
      ? { lat: Number(booking.worker_latitude), lng: Number(booking.worker_longitude) }
      : null
  );

  const { client, connected } = useStomp();
  useEffect(() => {
    if (!client || !connected || !booking?.id || !['ACCEPTED', 'ARRIVED', 'IN_PROGRESS'].includes(booking.status)) return;
    const sub = client.subscribe(`/topic/booking/${booking.id}`, (message) => {
      try {
        const msg = JSON.parse(message.body);
        if (msg?.payload?.latitude && msg?.payload?.longitude) {
          setWorkerCoords({ lat: Number(msg.payload.latitude), lng: Number(msg.payload.longitude) });
        }
        if (msg?.event === 'STATUS_CHANGED') onRefresh();
      } catch {}
    });
    return () => { sub.unsubscribe(); };
  }, [client, connected, booking?.id, booking?.status, onRefresh]);

  const handleMaskedCall = async () => {
    setCallingMasked(true);
    try {
      const res = await api.post('/telephony/exotel/masked-call', { bookingId: booking.id });
      const virtualNum = res.data?.data?.masked_virtual_number || '+91-80-XXXX-4200';
      toast.success(`Privacy bridge ready (${virtualNum}). Connecting safely…`);
    } catch {
      toast.error('Unable to start masked call right now.');
    } finally {
      setCallingMasked(false);
    }
  };

  const handleCreateDispute = async () => {
    if (!disputeReason.trim()) return;
    setSubmittingDispute(true);
    try {
      await api.post('/disputes', {
        bookingId: booking.id,
        reason: disputeReason,
        description: disputeDesc,
      });
      toast.success('Dispute ticket submitted to cooperative support.');
      setShowDispute(false);
      setDisputeDesc('');
    } catch {
      toast.error('Failed to submit dispute ticket.');
    } finally {
      setSubmittingDispute(false);
    }
  };

  const statusCfg = STATUS_CONFIG[booking.status] || { label: booking.status, dot: 'bg-neutral-400' };
  const isActive = ['ACCEPTED', 'ARRIVED', 'IN_PROGRESS'].includes(booking.status);
  const isCompleted = booking.status === 'COMPLETED';
  const hasWorker = !!booking.worker_name;
  const showOtp = ['ACCEPTED', 'ARRIVED', 'IN_PROGRESS', 'PAYMENT_PENDING', 'PAYMENT_CLAIMED'].includes(booking.status) && booking.otp_code;

  const handleSubmitRating = async () => {
    if (!rating) return;
    setSubmittingRating(true);
    try {
      await api.post(`/bookings/${booking.id}/rate`, { stars: rating, comment }, { headers: { Authorization: `Bearer ${token}` } });
      onRefresh();
    } catch { toast.error("Failed to submit rating."); }
    finally { setSubmittingRating(false); }
  };

  const handlePaid = async () => {
    setPaying(true);
    try {
      await api.post(`/bookings/${booking.id}/customer-paid`, {}, { headers: { Authorization: `Bearer ${token}` } });
      onRefresh();
    } catch { toast.error("Failed to update payment status."); }
    finally { setPaying(false); }
  };

  const handleSos = async () => {
    try {
      await api.post('/safety/sos', { bookingId: booking.id, latitude: 0, longitude: 0, telemetry: {} });
      toast.success("SOS Alert triggered! Authorities have been notified.");
    } catch { toast.error("Failed to trigger SOS."); }
  };

  const handleCancel = async () => {
    if (!cancelReason.trim()) return toast.error("Please provide a reason");
    setCancelling(true);
    try {
      await api.post(`/bookings/${booking.id}/cancel`, {
        reason: cancelReason,
        cancelledBy: "CUSTOMER",
      }, { headers: { Authorization: `Bearer ${token}` } });
      onRefresh();
      setShowCancelConfirm(false);
    } catch { toast.error("Failed to cancel booking."); }
    finally { setCancelling(false); }
  };

  const dateStr = booking.date
    ? (() => { const d = new Date(booking.date); return isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }); })()
    : '—';

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="absolute inset-0 bg-black/25 backdrop-blur-sm" onClick={onClose} />
      <GlassCard className="relative w-full md:max-w-xl rounded-b-none md:rounded-[28px] flex flex-col max-h-[92vh] overflow-hidden bg-white/90 dark:bg-neutral-900/90 animate-calm-in">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex-1 min-w-0 pr-4">
            <h2 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 mb-1.5">
              {booking.serviceType.replace(/_/g, ' ')}
            </h2>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
                <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                {statusCfg.label}
              </span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">{dateStr}</span>
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/10 text-neutral-600 dark:text-neutral-300 transition-colors shrink-0 text-sm">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          {/* Worker */}
          <div className="p-6">
            <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider mb-3">Assigned Worker</p>
            {hasWorker ? (
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 flex items-center justify-center font-semibold text-lg shrink-0">
                  {booking.worker_name?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-neutral-900 dark:text-neutral-100">{booking.worker_name}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {booking.worker_tier && (
                      <span className="inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-white/70 dark:bg-neutral-800/70 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                        {booking.worker_tier}
                      </span>
                    )}
                    {booking.worker_iti_certified && (
                      <span className="inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-2 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
                        ITI Certified
                      </span>
                    )}
                    {booking.worker_rating > 0 && (
                      <span className="text-xs font-medium text-neutral-500">★ {Number(booking.worker_rating).toFixed(1)}</span>
                    )}
                    {booking.worker_phone && (
                      <span className="text-[11px] font-mono text-neutral-400">
                        +91 ••••••{String(booking.worker_phone).slice(-4)}
                      </span>
                    )}
                  </div>
                </div>
                {booking.worker_phone && (
                  <button
                    type="button"
                    onClick={handleMaskedCall}
                    disabled={callingMasked}
                    title="Privacy-masked call"
                    className="px-3 h-9 inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] dark:border-white/[0.12] bg-white/70 dark:bg-neutral-800/70 hover:bg-white text-xs font-medium text-[#2F5D50] dark:text-[#D6C7B2] transition-colors shrink-0"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    {callingMasked ? 'Bridging…' : 'Masked Call'}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <OrbitalArcsLoader size={40} />
                  <p className="text-sm text-neutral-500 font-medium">Searching for a verified worker nearby…</p>
                </div>
                <StepRelayLoader steps={['Request', 'Match Pro', 'Assigned']} activeStep={0} />
              </div>
            )}
          </div>

          {/* Location */}
          {booking.address && (
            <div className="px-6 py-5">
              <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider mb-1.5">Service Location</p>
              <p className="text-sm text-neutral-900 dark:text-neutral-100 leading-relaxed">{booking.address}</p>
              {booking.pincode && <p className="text-xs text-neutral-500 mt-1">Pincode: {booking.pincode}</p>}
            </div>
          )}

          {/* OTP */}
          {showOtp && (
            <div className="px-6 py-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-neutral-900 dark:bg-white animate-pulse" />
                <p className="text-[11px] font-medium text-neutral-600 dark:text-neutral-300 uppercase tracking-wider">Closure OTP</p>
              </div>
              <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-black/[0.03] dark:bg-white/[0.04] px-6 py-5 flex flex-col items-center gap-3">
                <div className="flex gap-2.5">
                  {booking.otp_code.split('').map((digit: string, i: number) => (
                    <div key={i} className="w-10 h-12 flex items-center justify-center bg-white dark:bg-neutral-800 border border-black/[0.08] dark:border-white/[0.12] rounded-xl shadow-sm">
                      <span className="text-xl font-semibold text-neutral-900 dark:text-white font-mono">{digit}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-neutral-500 text-center">Share this code with the worker only when the job is fully done.</p>
              </div>
            </div>
          )}

          {/* Invoice */}
          <div className="px-6 py-5">
            <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider mb-3">Invoice</p>
            <div className="bg-black/[0.03] dark:bg-white/[0.04] rounded-2xl border border-black/[0.06] dark:border-white/[0.08] p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-500">Service charge</span>
                <span className="text-neutral-900 dark:text-neutral-100 font-medium">₹{Number(booking.amount || 0).toFixed(2)}</span>
              </div>
              <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-2 flex justify-between text-sm font-semibold">
                <span>Total</span>
                <span>₹{Number(booking.amount || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {booking.status === 'PAYMENT_PENDING' && (
            <div className="px-6 py-5 space-y-3">
              <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider">Payment Required</p>
              <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-black/[0.03] dark:bg-white/[0.04] p-4 space-y-3">
                <p className="text-sm text-neutral-800 dark:text-neutral-200">
                  Please pay <strong>₹{Number(booking.amount).toFixed(2)}</strong> to the worker via their QR code or in cash.
                </p>
                <p className="text-xs text-neutral-500">
                  The booking will automatically complete once the worker confirms receipt on their device.
                </p>
                <GlassButton size="sm" material="tinted" className="bg-[#2F5D50] text-white" disabled={paying} onClick={handlePaid}>
                  {paying ? 'Updating...' : 'I Have Paid'}
                </GlassButton>
              </div>
            </div>
          )}

          {booking.status === 'PAYMENT_CLAIMED' && (
            <div className="px-6 py-5">
              <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider mb-1">Payment</p>
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Awaiting worker confirmation…</p>
            </div>
          )}

          {/* Live Worker Tracking Map & ETA */}
          {hasWorker && isActive && (
            <div className="px-6 py-5 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider">Live Arrival Tracking</p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2F5D50]/10 dark:bg-[#D6C7B2]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#D6C7B2]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2F5D50] dark:bg-[#D6C7B2] animate-pulse" />
                  {booking.status === 'ARRIVED' ? 'Arrived at location' : booking.status === 'IN_PROGRESS' ? 'Work in progress' : 'ETA ~8–12 min'}
                </span>
              </div>
              <div className="h-44 w-full rounded-2xl overflow-hidden border border-[#E5DFD3] dark:border-white/[0.12]">
                <MapPicker
                  readOnly
                  initialPosition={workerCoords || { lat: 12.9716, lng: 77.5946 }}
                  destinationPosition={
                    booking.latitude && booking.longitude
                      ? { lat: Number(booking.latitude), lng: Number(booking.longitude) }
                      : { lat: 12.9784, lng: 77.6012 }
                  }
                  onLocationSelect={() => {}}
                />
              </div>
            </div>
          )}

          {/* SOS & Cancel */}
          {isActive && (
            <div className="px-6 py-4 space-y-2.5">
              <GlassButton onClick={handleSos} className="w-full justify-center">
                Emergency SOS — Alert Authorities
              </GlassButton>
              <button
                onClick={() => setShowCancelConfirm(true)}
                className="w-full py-2.5 text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
              >
                Cancel Booking
              </button>
            </div>
          )}

          {/* Report Issue / File Dispute */}
          <div className="px-6 py-4">
            {!showDispute ? (
              <button
                type="button"
                onClick={() => setShowDispute(true)}
                className="w-full py-2 text-xs font-medium text-neutral-500 hover:text-[#B86B4B] dark:hover:text-[#C98263] transition-colors"
              >
                Report an Issue or Dispute
              </button>
            ) : (
              <div className="space-y-3 rounded-2xl border border-[#E5DFD3] dark:border-white/[0.12] bg-black/[0.02] dark:bg-white/[0.03] p-4">
                <p className="text-xs font-semibold">Submit Support Dispute</p>
                <select
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DFD3] dark:border-white/[0.12] bg-white/80 dark:bg-neutral-900/80 px-3 py-2 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5D50]/50"
                >
                  <option value="Billing / Receipt Mismatch">Billing / Receipt Mismatch</option>
                  <option value="Worker Delayed or No-Show">Worker Delayed or No-Show</option>
                  <option value="Incomplete Repair Quality">Incomplete Repair Quality</option>
                  <option value="Safety or Conduct Concern">Safety or Conduct Concern</option>
                </select>
                <textarea
                  value={disputeDesc}
                  onChange={(e) => setDisputeDesc(e.target.value)}
                  placeholder="Describe what happened..."
                  className="w-full rounded-xl border border-[#E5DFD3] dark:border-white/[0.12] bg-white/80 dark:bg-neutral-900/80 p-2.5 text-xs min-h-[70px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5D50]/50"
                />
                <div className="flex gap-2">
                  <GlassButton size="sm" onClick={() => setShowDispute(false)} className="flex-1">Cancel</GlassButton>
                  <GlassButton size="sm" material="tinted" className="flex-1 bg-[#B86B4B] text-white" disabled={submittingDispute} onClick={handleCreateDispute}>
                    {submittingDispute ? 'Submitting…' : 'Submit Dispute'}
                  </GlassButton>
                </div>
              </div>
            )}
          </div>

          {showCancelConfirm && (
            <div className="absolute inset-0 z-50 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md flex flex-col p-6 items-center justify-center">
              <h3 className="text-xl font-semibold mb-2">Cancel Booking?</h3>
              <p className="text-sm text-neutral-500 text-center mb-5">
                If a worker is already assigned, a small cancellation fee may apply to compensate them for their time.
              </p>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Why are you cancelling?"
                className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.08] dark:border-white/[0.12] rounded-2xl p-3 text-sm mb-4 min-h-[100px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5D50]/50 dark:focus-visible:ring-[#D6C7B2]/50"
              />
              <div className="flex gap-3 w-full">
                <GlassButton onClick={() => setShowCancelConfirm(false)} className="flex-1">Keep it</GlassButton>
                <GlassButton onClick={handleCancel} disabled={cancelling} material="tinted" className="flex-1 bg-[#2F5D50] text-white">
                  {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
                </GlassButton>
              </div>
            </div>
          )}

          {/* Rating */}
          {isCompleted && (
            <div className="px-6 py-5">
              <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider mb-3">Rate this Service</p>
              {booking.customer_rating ? (
                <div>
                  <StarsDisplay value={booking.customer_rating} />
                  <p className="text-xs text-neutral-500 mt-2">You rated this {booking.customer_rating} out of 5 stars</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">How was your experience{booking.worker_name ? ` with ${booking.worker_name}` : ''}?</p>
                  <StarRating value={rating} onChange={setRating} />
                  {rating > 0 && (
                    <div className="space-y-3 pt-2">
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Tell us more about your experience (optional)"
                        className="w-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.08] dark:border-white/[0.12] rounded-2xl p-3 text-sm min-h-[80px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5D50]/50 dark:focus-visible:ring-[#D6C7B2]/50"
                      />
                      <GlassButton onClick={handleSubmitRating} disabled={submittingRating} material="tinted" className="w-full bg-[#2F5D50] text-white">
                        {submittingRating ? 'Submitting…' : `Submit ${rating}-Star Rating`}
                      </GlassButton>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function CustomerDashboard() {
  const router = useRouter();
  const { user, token, logout, _hasHydrated } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'bookings' | 'profile'>('bookings');
  const [pastBookings, setPastBookings] = useState<any[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isNative, setIsNative] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');

  useEffect(() => {
    setProfileName(user?.name || '');
    setProfilePhone(user?.phone || '');
  }, [user?.name, user?.phone]);

  useEffect(() => {
    import('@capacitor/core').then(({ Capacitor }) => {
      setIsNative(Capacitor.isNativePlatform());
    });
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      if (p.get('tab') === 'profile') setActiveTab('profile');
    }
  }, []);

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!token) { router.push('/customer/login'); return; }
    if (activeTab === 'bookings') fetchPastBookings();
  }, [activeTab, token, router, _hasHydrated]);

  const fetchPastBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/customer', { headers: { Authorization: `Bearer ${token}` } });
      const rows = res.data?.data || [];
      setPastBookings([...rows].sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch {
      if (process.env.NEXT_PUBLIC_USE_MOCK === 'true') {
        setPastBookings([
          { id: 'mock-b1', serviceType: 'PLUMBER', status: 'COMPLETED', date: new Date(Date.now() - 172800000).toISOString(), address: '123 Brigade Road, Bengaluru', pincode: '560001', amount: 1250, worker_name: 'Ramesh Kumar', worker_phone: '+919876543210', worker_tier: 'SKILLED', worker_iti_certified: true, worker_rating: 4.8, otp_code: '826451', customer_rating: 4 },
        ]);
      } else {
        setPastBookings([]);
        toast.error('Unable to load your bookings. Please check your connection.');
      }
    } finally { setLoading(false); }
  };

  const activeCount = pastBookings.filter((b) =>
    ['SEARCHING', 'ACCEPTED', 'ARRIVED', 'IN_PROGRESS', 'PAYMENT_PENDING', 'PAYMENT_CLAIMED'].includes(b.status)
  ).length;

  return (
    <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#121211] flex flex-col font-sans text-[#1E2421] dark:text-[#F6F4EF] pb-20 md:pb-0">
      {/* Frosted Header */}
      <header className="h-16 sticky top-0 z-40 flex items-center justify-between px-6 md:px-10 bg-[#F6F4EF]/85 dark:bg-[#121211]/85 backdrop-blur-xl border-b border-[#E5DFD3] dark:border-white/[0.08] shrink-0">
        <Link href="/">
          <FixNowLogo />
        </Link>

        <div className="hidden sm:block">
          <GlassTabs
            aria-label="Customer navigation"
            size="sm"
            value={activeTab}
            onValueChange={setActiveTab}
            options={[
              { value: 'bookings', label: activeCount > 0 ? `My Bookings (${activeCount})` : 'My Bookings' },
              { value: 'profile', label: 'Profile' },
            ]}
          />
        </div>

        <div className="flex items-center gap-2.5">
          <DashboardThemeToggle scope="customer" />
          {activeCount > 0 && (
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-3 py-1 text-xs font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2F5D50] dark:bg-[#9AC7B9] animate-pulse" />
              {activeCount} Active
            </span>
          )}
          <button
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-2 border border-black/[0.08] dark:border-white/[0.12] px-2.5 py-1 rounded-full bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md hover:bg-white transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 flex items-center justify-center font-semibold text-xs uppercase">
              {user?.name?.[0] || 'U'}
            </div>
            <span className="font-medium text-xs hidden sm:block">{user?.name?.split(' ')[0] || 'Account'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-5 md:p-10">
        <div className="max-w-3xl mx-auto">
          {/* Mobile Tab Switcher */}
          <div className="sm:hidden flex justify-center mb-6">
            <GlassTabs
              aria-label="Customer navigation mobile"
              size="sm"
              value={activeTab}
              onValueChange={setActiveTab}
              options={[
                { value: 'bookings', label: 'My Bookings' },
                { value: 'profile', label: 'Profile' },
              ]}
            />
          </div>

          {activeTab === 'bookings' && (
            <div className="animate-calm-in">
              <div className="flex items-center justify-between gap-4 mb-8">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                    <FlipText hoverText="Live arrival & OTP.">My Bookings</FlipText>
                  </h1>
                  <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                    Track and manage all your service requests
                  </p>
                </div>
                <Link href="/">
                  <GlassButton size="sm" material="tinted" className="bg-[#2F5D50] text-white">+ New Booking</GlassButton>
                </Link>
              </div>

              {loading ? (
                <ShimmerCardLoader rows={3} />
              ) : pastBookings.length === 0 ? (
                <GlassCard className="text-center py-16 px-6">
                  <p className="text-neutral-500 font-medium text-sm mb-5">No bookings yet</p>
                  <Link href="/">
                    <GlassButton material="tinted" className="bg-[#2F5D50] text-white">Book a Service</GlassButton>
                  </Link>
                </GlassCard>
              ) : (
                <div className="space-y-3">
                  {pastBookings.map((booking: any) => {
                    const cfg = STATUS_CONFIG[booking.status] || { label: booking.status, dot: 'bg-neutral-400' };
                    const dateStr = booking.date
                      ? (() => { const d = new Date(booking.date); return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); })()
                      : '';

                    return (
                      <button
                        key={booking.id}
                        onClick={() => setSelectedBooking(booking)}
                        className="w-full text-left group focus:outline-none"
                      >
                        <GlassCard className="flex items-center gap-4 px-5 py-4 group-hover:-translate-y-0.5">
                          <div className="w-11 h-11 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                            <ServiceIcon type={booking.serviceType} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                              <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                                {booking.serviceType.replace(/_/g, ' ')}
                              </span>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
                                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                                {cfg.label}
                              </span>
                            </div>
                            {booking.worker_name && (
                              <p className="text-xs text-neutral-500 truncate">Worker: {booking.worker_name}</p>
                            )}
                            {booking.customer_rating && (
                              <div className="mt-1">
                                <StarsDisplay value={booking.customer_rating} size="xs" />
                              </div>
                            )}
                          </div>

                          <div className="text-right shrink-0 flex flex-col items-end gap-1">
                            <span className="text-sm font-semibold">₹{Number(booking.amount || 0).toFixed(0)}</span>
                            {dateStr && <span className="text-xs text-neutral-500">{dateStr}</span>}
                          </div>
                        </GlassCard>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="animate-calm-in max-w-xl mx-auto">
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  <FlipText>Profile</FlipText>
                </h1>
                <p className="text-sm text-neutral-500 mt-1">Manage your account details</p>
              </div>

              <div className="mb-6">
                <LanguageSwitcher />
              </div>

              <GlassCard className="flex items-center gap-5 p-6 mb-5">
                <div className="w-16 h-16 rounded-2xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 flex items-center justify-center text-2xl font-semibold shrink-0">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="font-semibold text-lg">{user?.name || 'Customer'}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{user?.phone}</p>
                  <span className="mt-2 inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
                    Verified Account
                  </span>
                </div>
              </GlassCard>

              <GlassCard className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-500 mb-1.5 px-3">Full Name</label>
                  <GlassInput value={profileName} onValueChange={setProfileName} placeholder="Enter your name" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500 mb-1.5 px-3">Phone Number</label>
                  <GlassInput value={profilePhone} onValueChange={setProfilePhone} placeholder="Enter phone number" />
                </div>
                <GlassButton
                  material="tinted"
                  className="w-full bg-[#2F5D50] text-white"
                  onClick={async () => {
                    try {
                      const res = await api.put('/users/profile', { name: profileName, phone: profilePhone }, { headers: { Authorization: `Bearer ${token}` } });
                      useAuthStore.getState().setAuth(token!, res.data.user);
                      toast.success("Profile updated.");
                    } catch { toast.error("Failed to update profile."); }
                  }}
                >
                  Save Changes
                </GlassButton>
              </GlassCard>

              <div className="mt-4">
                <GlassButton
                  onClick={() => { logout(); router.push('/'); }}
                  className="w-full"
                >
                  Sign Out
                </GlassButton>
              </div>
            </div>
          )}
        </div>
      </main>

      {selectedBooking && (
        <JobDetailPanel
          booking={selectedBooking}
          token={token!}
          onClose={() => setSelectedBooking(null)}
          onRefresh={() => { fetchPastBookings(); setSelectedBooking(null); }}
        />
      )}

      {isNative && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#f6f5f1]/90 dark:bg-[#111111]/90 backdrop-blur-xl border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-around p-2 z-50">
          {[
            { key: 'bookings', label: 'My Bookings' },
            { key: 'profile', label: 'Profile' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key as any)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors w-1/2 text-xs font-medium ${
                activeTab === item.key ? 'text-neutral-900 dark:text-white' : 'text-neutral-500'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
