"use client";

import { useState, useEffect, useMemo } from 'react';
import { api } from '@/lib/api';
import { useStomp } from '@/hooks/useStomp';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Download, Search, AlertTriangle } from 'lucide-react';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { GlassButton, GlassCard, GlassTabs } from '@/components/liquid-glass';
import { toast } from '@/components/liquid-glass/glass-toast';
import FixNowLogo from '@/components/block/fixnow-logo';
import FlipText from '@/components/block/flip-text';
import DashboardThemeToggle from '@/components/block/dashboard-theme-toggle';

const MapPicker = dynamic(() => import('@/components/MapPicker'), { ssr: false });

type ModalType = 'workers' | 'bookings' | 'sos' | 'ledger' | 'kyc' | 'disputes' | 'dispatch' | null;
type TimeRange = 'today' | '7d' | '30d' | 'all';

const PAGE_SIZE = 8;

export default function AdminApp() {
  const [ledger, setLedger] = useState<{ grossTurnover: string; reserve: string; dividendPool: string } | null>(null);
  const [stats, setStats] = useState<{ activeWorkers: number | null; totalBookings: number | null; avgDispatchTime: string | null }>({
    activeWorkers: null,
    totalBookings: null,
    avgDispatchTime: null,
  });
  const [distribution, setDistribution] = useState<Record<string, number>>({});
  const [kycPending, setKycPending] = useState<any[]>([]);
  const [sosAlerts, setSosAlerts] = useState<any[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [allBookings, setAllBookings] = useState<any[]>([]);
  const [loadingLedger, setLoadingLedger] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>('all');

  const [modalType, setModalType] = useState<ModalType>(null);
  const [modalData, setModalData] = useState<any[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalSearch, setModalSearch] = useState('');
  const [modalStatusFilter, setModalStatusFilter] = useState('ALL');
  const [modalPage, setModalPage] = useState(1);

  const { client, connected } = useStomp();
  const { user, token, logout, _hasHydrated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const fetchLedger = async () => {
      setLoadingLedger(true);
      try {
        const res = await api.get(`/admin/cooperative/dividend-ledger?range=${timeRange}`);
        const payload = res.data.data;
        setLedger({
          grossTurnover: payload?.gross_turnover?.toString() ?? '—',
          reserve: payload?.commission_reserve?.toString() ?? '—',
          dividendPool: payload?.dividend_pool_balance?.toString() ?? '—',
        });
      } catch (err) {
        console.error('Ledger API failed:', err);
      } finally {
        setLoadingLedger(false);
      }
    };

    const fetchStats = async () => {
      setLoadingStats(true);
      try {
        const res = await api.get(`/admin/stats?range=${timeRange}`);
        const payload = res.data.data;
        setStats({
          activeWorkers: payload?.active_workers ?? null,
          totalBookings: payload?.total_bookings ?? null,
          avgDispatchTime:
            payload?.avg_dispatch_time_seconds != null
              ? `${Math.floor(payload.avg_dispatch_time_seconds / 60)}m ${payload.avg_dispatch_time_seconds % 60}s`
              : null,
        });
      } catch (err) {
        console.error('Stats API failed:', err);
      } finally {
        setLoadingStats(false);
      }
    };

    const fetchDistribution = async () => {
      try {
        const res = await api.get('/admin/stats/distribution');
        setDistribution(res.data.data || {});
      } catch (err) {
        console.error('Distribution API failed', err);
      }
    };

    const fetchKyc = async () => {
      try {
        const res = await api.get('/admin/workers/kyc-pending');
        setKycPending(res.data?.data || []);
      } catch (err) {
        console.error('KYC API failed:', err);
      }
    };

    const fetchAllBookings = async () => {
      try {
        const res = await api.get('/admin/bookings');
        setAllBookings(res.data.data || []);
      } catch (err) {
        console.error('All bookings API failed:', err);
      }
    };

    const fetchSosAlerts = async () => {
      try {
        const res = await api.get('/admin/sos');
        const allAlerts = res.data.data || [];
        setSosAlerts(allAlerts.filter((a: any) => a.status === 'OPEN'));
      } catch (err) {
        console.error('SOS API failed:', err);
      }
    };

    const fetchDisputes = async () => {
      try {
        const res = await api.get('/admin/disputes');
        const list = res.data?.data || [];
        setDisputes(list.filter((d: any) => d.status !== 'RESOLVED'));
      } catch {
        setDisputes([]);
      }
    };

    if (!_hasHydrated) return;
    if (!token) {
      router.push('/admin/login');
      return;
    }

    fetchLedger();
    fetchStats();
    fetchDistribution();
    fetchKyc();
    fetchAllBookings();
    fetchSosAlerts();
    fetchDisputes();
  }, [_hasHydrated, token, router, timeRange]);

  useEffect(() => {
    if (client && connected) {
      const sosSub = client.subscribe('/topic/admin/sos', (message) => {
        const data = JSON.parse(message.body);
        if (data.event === 'SOS_ALERT') {
          setSosAlerts((prev) => [data.payload, ...prev]);
          toast.error('New SOS Alert received!');
        }
      });

      const statsSub = client.subscribe('/topic/admin/stats', (message) => {
        const data = JSON.parse(message.body);
        if (data.event === 'ADMIN_STATS_UPDATE') {
          api.get('/admin/stats').then((res) => {
            const payload = res.data.data;
            setStats((prev) => ({
              ...prev,
              activeWorkers: payload?.active_workers ?? null,
              totalBookings: payload?.total_bookings ?? null,
            }));
          });
        }
      });

      return () => {
        sosSub.unsubscribe();
        statsSub.unsubscribe();
      };
    }
  }, [client, connected]);

  const openModal = async (type: Exclude<ModalType, null>, workerId?: string) => {
    setModalType(type);
    setModalSearch('');
    setModalStatusFilter('ALL');
    setModalPage(1);
    setModalData([]);

    if (type === 'dispatch') {
      setModalLoading(false);
      setModalData(allBookings.slice(0, 40));
      return;
    }

    setModalLoading(true);
    try {
      let endpoint = '';
      if (type === 'workers') endpoint = '/admin/workers/active';
      if (type === 'bookings') endpoint = '/admin/bookings';
      if (type === 'sos') endpoint = '/admin/sos';
      if (type === 'ledger') endpoint = '/admin/cooperative/ledger-breakdown';
      if (type === 'disputes') endpoint = '/admin/disputes';
      if (type === 'kyc' && workerId) endpoint = `/admin/workers/${workerId}/kyc-details`;
      else if (type === 'kyc') endpoint = '/admin/workers/kyc-pending';

      const res = await api.get(endpoint);
      const data = res.data.data;
      setModalData(Array.isArray(data) ? data : data ? [data] : []);
    } catch (err) {
      console.error('Failed to load modal data', err);
      if (type === 'kyc' && workerId) {
        const worker = kycPending.find((w: any) => w.id === workerId);
        if (worker) setModalData([worker]);
      } else if (type === 'kyc') {
        setModalData(kycPending);
      } else if (type === 'disputes') {
        setModalData(disputes);
      }
    } finally {
      setModalLoading(false);
    }
  };

  const handleResolveSos = async (id: string) => {
    try {
      await api.post(`/admin/sos/${id}/resolve`);
      setModalData((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'RESOLVED' } : a)));
      setSosAlerts((prev) => prev.filter((a) => a.id !== id));
      toast.success('SOS alert marked resolved.');
    } catch {
      toast.error('Failed to resolve SOS.');
    }
  };

  const handleResolveDispute = async (id: string) => {
    try {
      await api.post(`/admin/disputes/${id}/resolve`);
      setModalData((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'RESOLVED' } : d)));
      setDisputes((prev) => prev.filter((d) => d.id !== id));
      toast.success('Dispute ticket resolved.');
    } catch {
      toast.error('Failed to resolve dispute.');
    }
  };

  const handleToggleWorkerStatus = async (worker: any) => {
    const nextSuspended = !worker.is_suspended;
    try {
      await api.patch(`/admin/workers/${worker.id}/status`, { suspended: nextSuspended });
      setModalData((prev) =>
        prev.map((w) => (w.id === worker.id ? { ...w, is_suspended: nextSuspended } : w))
      );
      toast.success(nextSuspended ? `${worker.name} suspended.` : `${worker.name} reactivated.`);
    } catch {
      toast.error('Failed to update worker status.');
    }
  };

  const handleExportLedgerCsv = () => {
    if (!modalData.length) return;
    const headers = ['Booking ID', 'Service', 'Worker', 'Turnover (INR)', 'Commission (INR)'];
    const rows = modalData.map((r) => [
      r.booking_id ?? '',
      r.service_type ?? '',
      r.worker_name ?? '',
      r.total_turnover ?? 0,
      r.commission_deducted ?? 0,
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fixnow-ledger-${timeRange}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Ledger CSV exported.');
  };

  const filteredModalData = useMemo(() => {
    if (modalType === 'kyc') return modalData;
    const q = modalSearch.trim().toLowerCase();
    return modalData.filter((row) => {
      if (modalStatusFilter !== 'ALL') {
        const statusVal = (row.status || row.skill_type || '').toUpperCase();
        if (statusVal !== modalStatusFilter) return false;
      }
      if (!q) return true;
      return JSON.stringify(row).toLowerCase().includes(q);
    });
  }, [modalData, modalSearch, modalStatusFilter, modalType]);

  const totalPages = Math.max(1, Math.ceil(filteredModalData.length / PAGE_SIZE));
  const paginatedModalData = useMemo(() => {
    const start = (modalPage - 1) * PAGE_SIZE;
    return filteredModalData.slice(start, start + PAGE_SIZE);
  }, [filteredModalData, modalPage]);

  const StatCard = ({
    label,
    value,
    loading,
    onClick,
  }: {
    label: string;
    value: string | number | null;
    loading: boolean;
    onClick?: () => void;
  }) => (
    <div onClick={onClick} className={onClick ? 'cursor-pointer' : undefined}>
      <GlassCard className={`p-6 transition-transform ${onClick ? 'hover:-translate-y-0.5' : ''}`}>
        <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 mb-2 uppercase tracking-wider">
          {label}
        </p>
        {loading ? (
          <div className="h-9 w-24 bg-black/[0.06] dark:bg-white/[0.08] rounded-xl animate-pulse" />
        ) : value != null ? (
          <h3 className="text-3xl font-semibold tracking-tight">{value}</h3>
        ) : (
          <h3 className="text-xl font-medium text-neutral-400">No data</h3>
        )}
      </GlassCard>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#121211] flex flex-col font-sans text-[#1E2421] dark:text-[#F6F4EF]">
      {/* Frosted Header */}
      <header className="h-16 sticky top-0 z-50 px-6 md:px-8 flex justify-between items-center bg-[#F6F4EF]/85 dark:bg-[#121211]/85 backdrop-blur-xl border-b border-[#E5DFD3] dark:border-white/[0.08]">
        <Link href="/admin">
          <FixNowLogo suffix="Admin" />
        </Link>

        <div className="flex items-center gap-2.5">
          <DashboardThemeToggle scope="admin" />
          <LanguageSwitcher compact />
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#D6C7B2]/12 px-3 py-1 text-xs font-medium text-[#2F5D50] dark:text-[#D6C7B2]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2F5D50] dark:bg-[#C97B59] animate-pulse" />
            Live Stream
          </span>
          {user?.name && (
            <span className="hidden md:inline text-xs font-medium text-neutral-500 dark:text-neutral-400 px-2">
              {user.name}
            </span>
          )}
          <GlassButton
            size="sm"
            onClick={() => {
              logout();
              router.push('/');
            }}
          >
            Sign Out
          </GlassButton>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-8 w-full max-w-[1360px] mx-auto space-y-6 animate-calm-in">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              <FlipText hoverText="City-wide cooperative overview.">Admin Command</FlipText>
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              Monitor active dispatches, worker verification, disputes, and cooperative ledger
            </p>
          </div>

          <GlassTabs
            aria-label="Stats time range"
            size="sm"
            value={timeRange}
            onValueChange={setTimeRange}
            options={[
              { value: 'today', label: 'Today' },
              { value: '7d', label: '7 Days' },
              { value: '30d', label: '30 Days' },
              { value: 'all', label: 'All Time' },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard label="Active Workers" value={stats.activeWorkers} loading={loadingStats} onClick={() => openModal('workers')} />
              <StatCard label="Total Bookings" value={stats.totalBookings} loading={loadingStats} onClick={() => openModal('bookings')} />
              <StatCard label="Avg Dispatch Time" value={stats.avgDispatchTime} loading={loadingStats} onClick={() => openModal('dispatch')} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* SOS Incidents */}
              <div onClick={() => openModal('sos')} className="cursor-pointer">
                <GlassCard className="p-6 h-full hover:-translate-y-0.5 transition-transform">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-lg flex items-center gap-2.5 text-[#B86B4B] dark:text-[#C97B59]">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#B86B4B] opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#B86B4B]" />
                      </span>
                      SOS Incidents
                    </h2>
                    <span className="text-xs text-neutral-500">{sosAlerts.length} Open</span>
                  </div>
                  {sosAlerts.length > 0 ? (
                    <div className="space-y-2.5 max-h-[190px] overflow-y-auto">
                      {sosAlerts.map((alert, idx) => (
                        <div key={idx} className="rounded-2xl border border-[#B86B4B]/25 bg-[#B86B4B]/10 p-3.5 text-xs">
                          <p className="font-semibold text-[#B86B4B] dark:text-[#C97B59]">
                            Emergency Alert: Booking {alert.booking_id}
                          </p>
                          <p className="text-neutral-600 dark:text-neutral-400 mt-1">
                            Location: {alert.latitude}, {alert.longitude}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] p-4 text-xs text-neutral-500">
                      No active incidents. Listening for live SOS alerts.
                    </div>
                  )}
                </GlassCard>
              </div>

              {/* Service Demand Breakdown */}
              <GlassCard className="p-6 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-semibold text-lg">Demand Breakdown</h2>
                  <span className="rounded-full bg-[#2F5D50]/10 dark:bg-[#D6C7B2]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#D6C7B2]">
                    Live
                  </span>
                </div>
                <div className="flex-1 flex flex-col gap-3 overflow-y-auto">
                  {Object.keys(distribution).length > 0 ? (
                    Object.entries(distribution)
                      .sort((a, b) => b[1] - a[1])
                      .map(([service, count], idx) => {
                        const total = Object.values(distribution).reduce((acc, val) => acc + val, 0);
                        const percentage = Math.round((count / total) * 100);
                        return (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-xs font-medium text-neutral-600 dark:text-neutral-400">
                              <span>{service}</span>
                              <span>{percentage}%</span>
                            </div>
                            <div className="w-full bg-black/[0.06] dark:bg-white/[0.08] rounded-full h-2 overflow-hidden">
                              <div className="bg-[#2F5D50] dark:bg-[#B86B4B] h-2 rounded-full" style={{ width: `${percentage}%` }} />
                            </div>
                          </div>
                        );
                      })
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-neutral-500 py-8">
                      No data available
                    </div>
                  )}
                </div>
              </GlassCard>
            </div>

            {/* Live Dispatch Radar */}
            <GlassCard className="p-6 flex flex-col h-[380px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-semibold text-lg">Global Dispatch Map</h2>
                <span className="rounded-full bg-[#2F5D50]/10 dark:bg-[#D6C7B2]/12 px-3 py-0.5 text-xs font-medium text-[#2F5D50] dark:text-[#D6C7B2]">
                  Live
                </span>
              </div>
              <div className="flex-1 border border-[#E5DFD3] dark:border-white/[0.12] rounded-2xl relative overflow-hidden z-0">
                <MapPicker
                  initialPosition={{ lat: 12.9716, lng: 77.5946 }}
                  onLocationSelect={() => {}}
                  markers={[
                    ...allBookings
                      .filter((b) => b.latitude && b.longitude)
                      .map((b) => ({
                        id: b.id || b.booking_id,
                        lat: b.latitude,
                        lng: b.longitude,
                        type: 'BOOKING' as const,
                      })),
                    ...sosAlerts.map((s, idx) => ({
                      id: `sos-${idx}`,
                      lat: s.latitude,
                      lng: s.longitude,
                      type: 'SOS' as const,
                    })),
                  ]}
                />
              </div>
            </GlassCard>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-4 space-y-6">
            {/* Federation Ledger */}
            <div onClick={() => openModal('ledger')} className="cursor-pointer">
              <GlassCard className="p-6 hover:-translate-y-0.5 transition-transform">
                <h2 className="font-semibold text-lg mb-5">Federation Ledger</h2>
                {loadingLedger ? (
                  <div className="space-y-3">
                    <div className="h-16 bg-black/[0.05] dark:bg-white/[0.06] rounded-2xl animate-pulse" />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="h-20 bg-black/[0.05] dark:bg-white/[0.06] rounded-2xl animate-pulse" />
                      <div className="h-20 bg-black/[0.05] dark:bg-white/[0.06] rounded-2xl animate-pulse" />
                    </div>
                  </div>
                ) : ledger ? (
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] p-4">
                      <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Gross Turnover</p>
                      <p className="text-3xl font-semibold font-mono">₹{ledger.grossTurnover}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] p-4">
                        <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Reserve (5%)</p>
                        <p className="text-lg font-semibold font-mono">₹{ledger.reserve}</p>
                      </div>
                      <div className="rounded-2xl bg-[#2F5D50]/10 dark:bg-[#D6C7B2]/12 p-4 text-[#2F5D50] dark:text-[#D6C7B2]">
                        <p className="text-xs font-medium uppercase tracking-wider mb-1">Dividend Pool</p>
                        <p className="text-lg font-semibold font-mono">₹{ledger.dividendPool}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] p-5 text-center text-xs text-neutral-500">
                    Ledger data unavailable
                  </div>
                )}
              </GlassCard>
            </div>

            {/* Dispute & Ticket Management */}
            <div onClick={() => openModal('disputes')} className="cursor-pointer">
              <GlassCard className="p-6 hover:-translate-y-0.5 transition-transform">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-semibold text-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#B86B4B] dark:text-[#C97B59]" />
                    Disputes &amp; Tickets
                  </h2>
                  <span className="rounded-full bg-[#B86B4B]/15 px-2.5 py-0.5 text-xs font-medium text-[#B86B4B] dark:text-[#C97B59]">
                    {disputes.length} Open
                  </span>
                </div>
                {disputes.length === 0 ? (
                  <div className="p-4 text-center rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] text-xs text-neutral-500">
                    No open disputes. Click to view ticket history.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[200px] overflow-y-auto">
                    {disputes.slice(0, 3).map((d, idx) => (
                      <div key={idx} className="rounded-2xl border border-[#E5DFD3] dark:border-white/[0.1] p-3 text-xs">
                        <p className="font-semibold truncate">{d.reason || d.subject || 'Service Dispute'}</p>
                        <p className="text-neutral-500 mt-0.5">Booking: {d.booking_id || '—'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </div>

            {/* Worker KYC Desk */}
            <GlassCard className="p-6">
              <div className="flex justify-between items-center mb-5">
                <h2 className="font-semibold text-lg">KYC / Onboarding</h2>
                {kycPending.length > 0 && (
                  <span className="rounded-full bg-[#B86B4B]/15 px-2.5 py-0.5 text-xs font-medium text-[#B86B4B] dark:text-[#C97B59]">
                    {kycPending.length} Pending
                  </span>
                )}
              </div>
              {kycPending.length === 0 ? (
                <div className="p-6 text-center rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] text-xs text-neutral-500">
                  No KYC requests pending
                </div>
              ) : (
                <div className="space-y-3 max-h-[380px] overflow-y-auto">
                  {kycPending.map((worker: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-2xl border border-[#E5DFD3] dark:border-white/[0.1] bg-white/50 dark:bg-neutral-900/50 space-y-3">
                      <div>
                        <h3 className="font-semibold text-base">{worker.name || `Wrk-${worker.id?.toString().slice(-4)}`}</h3>
                        <p className="text-xs text-neutral-500 mt-0.5">{worker.skill_type || 'Pending assignment'}</p>
                      </div>
                      <GlassButton
                        size="sm"
                        material="tinted"
                        className="w-full bg-[#2F5D50] text-white"
                        onClick={() => openModal('kyc', worker.id)}
                      >
                        Review Docs
                      </GlassButton>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>
        </div>
      </main>

      {/* Modal Overlay */}
      {modalType && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalType(null)} />
          <GlassCard className="w-full max-w-4xl max-h-[85vh] flex flex-col relative z-10 overflow-hidden bg-[#FFFDF9]/95 dark:bg-neutral-900/95 animate-liquid-pour">
            <div className="flex flex-wrap justify-between items-center gap-3 p-6 border-b border-[#E5DFD3] dark:border-white/[0.08]">
              <h2 className="text-xl font-semibold">
                {modalType === 'workers' && 'Worker Management'}
                {modalType === 'bookings' && 'All Bookings'}
                {modalType === 'sos' && 'SOS Alerts'}
                {modalType === 'ledger' && 'Federation Ledger Breakdown'}
                {modalType === 'kyc' && 'Review Worker Documents'}
                {modalType === 'disputes' && 'Dispute & Ticket Resolution'}
                {modalType === 'dispatch' && 'Dispatch Time Breakdown'}
              </h2>
              <div className="flex items-center gap-2">
                {modalType === 'ledger' && modalData.length > 0 && (
                  <GlassButton size="sm" onClick={handleExportLedgerCsv}>
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </GlassButton>
                )}
                <button
                  onClick={() => setModalType(null)}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-neutral-600 dark:text-neutral-300 hover:bg-black/10 transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Search & Status Filter Bar */}
            {modalType !== 'kyc' && (
              <div className="px-6 pt-4 pb-2 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between border-b border-[#E5DFD3]/60 dark:border-white/[0.06]">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={modalSearch}
                    onChange={(e) => {
                      setModalSearch(e.target.value);
                      setModalPage(1);
                    }}
                    placeholder="Search records..."
                    className="w-full rounded-full border border-[#E5DFD3] dark:border-white/[0.12] bg-white/80 dark:bg-neutral-800/80 pl-9 pr-4 py-1.5 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5D50]/50 dark:focus-visible:ring-[#D6C7B2]/50 focus:border-[#2F5D50]"
                  />
                </div>

                {(modalType === 'bookings' || modalType === 'sos' || modalType === 'disputes') && (
                  <div className="flex flex-wrap gap-1.5">
                    {(modalType === 'bookings'
                      ? ['ALL', 'SEARCHING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']
                      : ['ALL', 'OPEN', 'RESOLVED']
                    ).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setModalStatusFilter(st);
                          setModalPage(1);
                        }}
                        className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                          modalStatusFilter === st
                            ? 'bg-[#2F5D50] text-white dark:bg-[#B86B4B]'
                            : 'bg-black/[0.04] dark:bg-white/[0.06] text-neutral-600 dark:text-neutral-300'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-6">
              {modalLoading ? (
                <div className="flex justify-center items-center h-40 text-xs font-medium text-neutral-500 animate-pulse">
                  Loading data...
                </div>
              ) : filteredModalData.length === 0 ? (
                <div className="flex justify-center items-center h-40 text-xs font-medium text-neutral-500">
                  No matching records found
                </div>
              ) : modalType !== 'kyc' ? (
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                      <thead className="text-neutral-500 font-semibold uppercase tracking-wider text-xs border-b border-[#E5DFD3] dark:border-white/[0.08]">
                        <tr>
                          {modalType === 'workers' && (
                            <>
                              <th className="px-4 py-3">Name</th>
                              <th className="px-4 py-3">Phone</th>
                              <th className="px-4 py-3">Rating</th>
                              <th className="px-4 py-3">Total Jobs</th>
                              <th className="px-4 py-3">Action</th>
                            </>
                          )}
                          {(modalType === 'bookings' || modalType === 'dispatch') && (
                            <>
                              <th className="px-4 py-3">ID</th>
                              <th className="px-4 py-3">Service</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3">Customer</th>
                              <th className="px-4 py-3">Worker</th>
                              <th className="px-4 py-3">Date</th>
                            </>
                          )}
                          {modalType === 'sos' && (
                            <>
                              <th className="px-4 py-3">Booking ID</th>
                              <th className="px-4 py-3">User</th>
                              <th className="px-4 py-3">Phone</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3">Date</th>
                              <th className="px-4 py-3">Actions</th>
                            </>
                          )}
                          {modalType === 'disputes' && (
                            <>
                              <th className="px-4 py-3">Booking ID</th>
                              <th className="px-4 py-3">Issue</th>
                              <th className="px-4 py-3">Raised By</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3">Action</th>
                            </>
                          )}
                          {modalType === 'ledger' && (
                            <>
                              <th className="px-4 py-3">Booking ID</th>
                              <th className="px-4 py-3">Service</th>
                              <th className="px-4 py-3">Worker</th>
                              <th className="px-4 py-3">Turnover (₹)</th>
                              <th className="px-4 py-3 text-[#B86B4B]">Commission (₹)</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5DFD3]/60 dark:divide-white/[0.06]">
                        {paginatedModalData.map((row, i) => (
                          <tr key={i} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors">
                            {modalType === 'workers' && (
                              <>
                                <td className="px-4 py-3.5 font-medium">{row.name}</td>
                                <td className="px-4 py-3.5 font-mono text-xs">{row.phone}</td>
                                <td className="px-4 py-3.5">{row.rating} ★</td>
                                <td className="px-4 py-3.5">{row.total_jobs}</td>
                                <td className="px-4 py-3.5">
                                  <GlassButton
                                    size="sm"
                                    onClick={() => handleToggleWorkerStatus(row)}
                                  >
                                    {row.is_suspended ? 'Reactivate' : 'Suspend'}
                                  </GlassButton>
                                </td>
                              </>
                            )}
                            {(modalType === 'bookings' || modalType === 'dispatch') && (
                              <>
                                <td className="px-4 py-3.5 font-mono text-xs text-neutral-500">
                                  {(row.id || row.booking_id || '').toString().split('-')[0]}...
                                </td>
                                <td className="px-4 py-3.5">{row.service_type}</td>
                                <td className="px-4 py-3.5">
                                  <span className="rounded-full bg-black/[0.05] dark:bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-medium">
                                    {row.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5">{row.customer_name || '—'}</td>
                                <td className="px-4 py-3.5">{row.worker_name || 'Unassigned'}</td>
                                <td className="px-4 py-3.5 text-xs text-neutral-500">
                                  {row.created_at ? new Date(row.created_at).toLocaleString() : '—'}
                                </td>
                              </>
                            )}
                            {modalType === 'sos' && (
                              <>
                                <td className="px-4 py-3.5 font-mono text-xs text-[#B86B4B]">
                                  {(row.booking_id || '').toString().split('-')[0]}...
                                </td>
                                <td className="px-4 py-3.5">{row.user_name}</td>
                                <td className="px-4 py-3.5 font-mono text-xs">{row.user_phone}</td>
                                <td className="px-4 py-3.5">
                                  <span className="rounded-full bg-[#B86B4B]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#B86B4B]">
                                    {row.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 text-xs text-neutral-500">{new Date(row.created_at).toLocaleString()}</td>
                                <td className="px-4 py-3.5 flex gap-2">
                                  {row.status === 'OPEN' && (
                                    <GlassButton size="sm" material="tinted" className="bg-[#2F5D50] text-white" onClick={() => handleResolveSos(row.id)}>
                                      Resolve
                                    </GlassButton>
                                  )}
                                  <a href="tel:100" className="rounded-full border border-[#B86B4B]/30 px-3 py-1.5 text-xs font-medium text-[#B86B4B]">
                                    Dial 100
                                  </a>
                                  <a
                                    href={`https://maps.google.com/?q=${row.latitude},${row.longitude}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="rounded-full border border-[#E5DFD3] px-3 py-1.5 text-xs font-medium"
                                  >
                                    Maps
                                  </a>
                                </td>
                              </>
                            )}
                            {modalType === 'disputes' && (
                              <>
                                <td className="px-4 py-3.5 font-mono text-xs text-neutral-500">
                                  {(row.booking_id || '').toString().split('-')[0] || '—'}
                                </td>
                                <td className="px-4 py-3.5">{row.reason || row.subject || 'Service Dispute'}</td>
                                <td className="px-4 py-3.5">{row.raised_by || row.customer_name || 'User'}</td>
                                <td className="px-4 py-3.5">
                                  <span className="rounded-full bg-[#B86B4B]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#B86B4B]">
                                    {row.status || 'OPEN'}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5">
                                  {row.status !== 'RESOLVED' && (
                                    <GlassButton size="sm" material="tinted" className="bg-[#2F5D50] text-white" onClick={() => handleResolveDispute(row.id)}>
                                      Resolve
                                    </GlassButton>
                                  )}
                                </td>
                              </>
                            )}
                            {modalType === 'ledger' && (
                              <>
                                <td className="px-4 py-3.5 font-mono text-xs text-neutral-500">
                                  {(row.booking_id || '').toString().split('-')[0]}...
                                </td>
                                <td className="px-4 py-3.5">{row.service_type}</td>
                                <td className="px-4 py-3.5">{row.worker_name}</td>
                                <td className="px-4 py-3.5 text-[#2F5D50] dark:text-[#D6C7B2]">₹{row.total_turnover}</td>
                                <td className="px-4 py-3.5 text-[#B86B4B] font-semibold">-₹{row.commission_deducted}</td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between pt-2 text-xs text-neutral-500">
                      <span>
                        Page {modalPage} of {totalPages} ({filteredModalData.length} records)
                      </span>
                      <div className="flex gap-2">
                        <GlassButton
                          size="sm"
                          disabled={modalPage <= 1}
                          onClick={() => setModalPage((p) => Math.max(1, p - 1))}
                        >
                          Previous
                        </GlassButton>
                        <GlassButton
                          size="sm"
                          disabled={modalPage >= totalPages}
                          onClick={() => setModalPage((p) => Math.min(totalPages, p + 1))}
                        >
                          Next
                        </GlassButton>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                modalType === 'kyc' &&
                modalData[0] && (
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-neutral-500 mb-3 uppercase tracking-wider">Uploaded Document</p>
                      <div className="border border-[#E5DFD3] dark:border-white/[0.1] p-2 bg-black/[0.03] dark:bg-white/[0.04] rounded-2xl">
                        {modalData[0].certification_url ? (
                          <img
                            src={`${process.env.NEXT_PUBLIC_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:8080'}${modalData[0].certification_url}`}
                            alt="Worker Document"
                            className="w-full object-contain max-h-[50vh] rounded-xl"
                          />
                        ) : (
                          <div className="h-[40vh] flex items-center justify-center text-neutral-500 text-xs font-medium">
                            No document uploaded
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="w-full md:w-80 flex flex-col gap-5">
                      <div>
                        <h3 className="text-2xl font-semibold">{modalData[0].name || 'Worker'}</h3>
                        <p className="text-sm font-mono text-neutral-500 mt-1">{modalData[0].phone}</p>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-neutral-500 mb-2 uppercase tracking-wider">
                            Assign Trade Tier
                          </label>
                          <select
                            id="tierSelect"
                            className="w-full bg-white/80 dark:bg-neutral-800/80 border border-[#E5DFD3] dark:border-white/[0.12] px-4 py-3 text-sm font-medium rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5D50]/50 dark:focus-visible:ring-[#D6C7B2]/50"
                            defaultValue="SKILLED"
                          >
                            <option value="BASIC">BASIC</option>
                            <option value="SKILLED">SKILLED</option>
                            <option value="EXPERT">EXPERT</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-2.5 pt-4 border-t border-[#E5DFD3] dark:border-white/[0.08]">
                          <GlassButton
                            size="lg"
                            material="tinted"
                            className="w-full bg-[#2F5D50] text-white"
                            onClick={async () => {
                              try {
                                const tier = (document.getElementById('tierSelect') as HTMLSelectElement).value;
                                const workerId = modalData[0].id;
                                await api.post(`/admin/workers/${workerId}/approve`, { tier });
                                setKycPending((prev) => prev.filter((w) => w.id !== workerId));
                                toast.success('Worker Approved!');
                                setModalType(null);
                              } catch {
                                toast.error('Failed to approve');
                              }
                            }}
                          >
                            Approve &amp; Certify
                          </GlassButton>

                          <GlassButton
                            size="lg"
                            className="w-full text-[#B86B4B]"
                            onClick={async () => {
                              try {
                                const workerId = modalData[0].id;
                                await api.post(`/admin/workers/${workerId}/reject`);
                                setKycPending((prev) => prev.filter((w) => w.id !== workerId));
                                toast.success('Worker Rejected');
                                setModalType(null);
                              } catch {
                                toast.error('Failed to reject');
                              }
                            }}
                          >
                            Reject
                          </GlassButton>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
