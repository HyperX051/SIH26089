"use client";

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useStomp } from '@/hooks/useStomp';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { QRCodeCanvas } from 'qrcode.react';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import {
  GlassButton,
  GlassCard,
  GlassTabs,
} from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import { KineticWaveLoader } from '@/components/block/loading-animations';
import FlipText from '@/components/block/flip-text';
import FixNowLogo from '@/components/block/fixnow-logo';
import DashboardThemeToggle from '@/components/block/dashboard-theme-toggle';

const MapPicker = dynamic(() => import('@/components/MapPicker'), { ssr: false });

const haversineKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

type WorkerTab = 'JOBS' | 'ACTIVE_JOB' | 'BILLING' | 'WELFARE' | 'PROFILE';

export default function WorkerDashboard() {
  const router = useRouter();
  const { user, token, logout, _hasHydrated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<WorkerTab>('JOBS');

  const [isNative, setIsNative] = useState(false);
  useEffect(() => {
    import('@capacitor/core').then(({ Capacitor }) => {
      setIsNative(Capacitor.isNativePlatform());
    });
  }, []);

  const [profile, setProfile] = useState<any>(null);
  const [billing, setBilling] = useState<any[]>([]);

  const [radius, setRadius] = useState(10);
  const [availableJobs, setAvailableJobs] = useState<any[]>([]);
  const [jobStatus, setJobStatus] = useState<
    'IDLE' | 'ACCEPTED' | 'IN_PROGRESS' | 'VERIFYING' | 'PAYMENT_PENDING' | 'PAYMENT_CLAIMED' | 'COMPLETED'
  >('IDLE');

  const [beforeImage, setBeforeImage] = useState<string | null>(null);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [receiptImage, setReceiptImage] = useState<File | null>(null);
  const [ocrData, setOcrData] = useState<any>(null);
  const [otp, setOtp] = useState('');
  const [uploadingCredential, setUploadingCredential] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [acceptingJobId, setAcceptingJobId] = useState<string | null>(null);

  const { client, connected } = useStomp();
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
  const [activeJobDetails, setActiveJobDetails] = useState<any>(null);

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!token) {
      router.push('/worker/login');
      return;
    }

    const fetchActiveJob = async () => {
      try {
        const res = await api.get('/bookings/worker/active', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.data && res.data.data.length > 0) {
          const activeJob = res.data.data[0];
          setJobStatus(activeJob.status);
          setActiveBookingId(activeJob.booking_id || activeJob.id);
          setActiveJobDetails(activeJob);
        } else {
          setJobStatus('IDLE');
          setActiveBookingId(null);
          setActiveJobDetails(null);
        }
      } catch (err) {
        console.error('Failed to fetch active jobs:', err);
      }
    };

    fetchActiveJob();
  }, [token, router, _hasHydrated]);

  useEffect(() => {
    if (jobStatus !== 'IDLE' && activeBookingId && activeJobDetails) {
      localStorage.setItem('worker_jobStatus', jobStatus);
      localStorage.setItem('worker_activeBookingId', activeBookingId);
      localStorage.setItem('worker_activeJobDetails', JSON.stringify(activeJobDetails));
    } else {
      localStorage.removeItem('worker_jobStatus');
      localStorage.removeItem('worker_activeBookingId');
      localStorage.removeItem('worker_activeJobDetails');
    }
  }, [jobStatus, activeBookingId, activeJobDetails]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get('/bookings/available', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAvailableJobs(res.data.data || []);
      } catch (e) {
        console.error('Failed to fetch available jobs', e);
      }
    };
    if (activeTab === 'JOBS' && jobStatus === 'IDLE' && token) {
      fetchJobs();
      const interval = setInterval(fetchJobs, 15000);
      return () => clearInterval(interval);
    }
  }, [activeTab, jobStatus, token]);

  useEffect(() => {
    if (client && connected && jobStatus === 'IDLE') {
      const sub = client.subscribe(`/topic/jobs`, (message) => {
        const data = JSON.parse(message.body);
        if (data.event === 'NEW_JOB_AVAILABLE') {
          if (profile?.servicePincode && data.payload.pincode) {
            if (profile.servicePincode !== data.payload.pincode) return;
          }
          if (profile?.latitude && profile?.longitude && data.payload.latitude && data.payload.longitude) {
            const distKm = haversineKm(profile.latitude, profile.longitude, data.payload.latitude, data.payload.longitude);
            if (distKm > radius) return;
          }
          setAvailableJobs((prev) => [data.payload, ...prev.filter((j) => j.booking_id !== data.payload.booking_id)]);
        }
      });
      return () => sub.unsubscribe();
    }
  }, [client, connected, jobStatus, profile, radius]);

  useEffect(() => {
    if (client && connected && activeBookingId) {
      const sub = client.subscribe(`/topic/booking/${activeBookingId}`, (message) => {
        const data = JSON.parse(message.body);
        if (data.event === 'STATUS_CHANGED' && data.payload.status === 'CANCELLED') {
          toast('The customer has cancelled this booking.');
          resetJobState();
        } else if (data.event === 'STATUS_CHANGED' && data.payload.status === 'PAYMENT_CLAIMED') {
          setJobStatus('PAYMENT_CLAIMED');
        }
      });
      return () => sub.unsubscribe();
    }
  }, [client, connected, activeBookingId]);

  useEffect(() => {
    const fetchWorkerData = async () => {
      try {
        const profRes = await api.get('/workers/profile', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(profRes.data.data);
      } catch (err) {
        console.error(err);
      }

      try {
        const billRes = await api.get('/workers/billing', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (billRes.data.data && billRes.data.data.length > 0) {
          setBilling(billRes.data.data);
        } else {
          setBilling([]);
        }
      } catch {
        setBilling([]);
      }
    };
    if (user?.id && token) {
      fetchWorkerData();
    }
  }, [user?.id, token]);

  useEffect(() => {
    if (profile?.serviceRadiusKm) {
      setRadius(Number(profile.serviceRadiusKm));
    }
  }, [profile?.serviceRadiusKm]);

  const acceptGig = async (job: any) => {
    if (acceptingJobId) return;
    setAcceptingJobId(job.booking_id);
    try {
      await api.post(`/bookings/${job.booking_id}/accept`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setActiveBookingId(job.booking_id);
      setActiveJobDetails(job);
      setJobStatus('ACCEPTED');
      setActiveTab('ACTIVE_JOB');
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Job is no longer available.');
      if (err.response?.data?.error?.message !== 'You must be online to accept jobs') {
        setAvailableJobs((prev) => prev.filter((j) => j.booking_id !== job.booking_id));
      }
    } finally {
      setAcceptingJobId(null);
    }
  };

  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` },
    });
    return res.data.data.url;
  };

  const simulateOCR = async (file: File) => {
    try {
      const url = await uploadFile(file);
      setReceiptImage(url as any);
      const res = await api.post(
        '/ai/ocr-receipt',
        { bookingId: activeBookingId, receiptImageUrl: url },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOcrData(res.data.data);
    } catch {
      toast.error('Failed to process receipt.');
    }
  };

  const handleBeforeImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    try {
      const url = await uploadFile(e.target.files[0]);
      setBeforeImage(url);
    } catch {
      toast.error('Upload failed');
    }
  };

  const handleAfterImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    try {
      const url = await uploadFile(e.target.files[0]);
      setAfterImage(url);
      const res = await api.post(
        '/ai/verify-repair',
        { bookingId: activeBookingId, beforeImageUrl: beforeImage, afterImageUrl: url },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = res.data.data;
      toast.success(`AI Audit Complete: ${data.verified ? 'Verified' : 'Checked'} (${data.confidence_score})`);
    } catch {
      toast.error('Upload failed');
    }
  };

  const verifyOTP = async () => {
    try {
      const res = await api.post(
        `/bookings/${activeBookingId}/verify-otp-complete`,
        { enteredOtp: otp },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setJobStatus('PAYMENT_PENDING');
      if (res.data?.data?.payment_uri) {
        setActiveJobDetails((prev: any) => ({ ...prev, payment_uri: res.data.data.payment_uri }));
      }
    } catch {
      toast.error('Invalid OTP or server error');
    }
  };

  const resetJobState = () => {
    setJobStatus('IDLE');
    setActiveBookingId(null);
    setActiveJobDetails(null);
    setOtp('');
    setBeforeImage(null);
    setAfterImage(null);
    setReceiptImage(null);
    setOcrData(null);
    setActiveTab('JOBS');
  };

  const handleCredentialUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !user?.id) return;
    setUploadingCredential(true);
    try {
      const url = await uploadFile(e.target.files[0]);
      await api.post(
        '/workers/profile/submit-kyc',
        { certificateImageUrl: url },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfile((prev: any) => ({ ...prev, approval_status: 'PENDING', iti_certified: false }));
      toast.success('Document submitted for Admin review!');
    } catch {
      toast.error('Failed to submit credential. Please try again.');
    } finally {
      setUploadingCredential(false);
      e.target.value = '';
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploadingPhoto(true);
    const formData = new FormData();
    formData.append('file', e.target.files[0]);
    try {
      const res = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` },
      });
      const photoUrl = res.data.data.url;
      await api.patch('/workers/profile/details', { photoUrl }, { headers: { Authorization: `Bearer ${token}` } });
      setProfile((prev: any) => ({ ...prev, photoUrl }));
      toast.success('Profile photo updated!');
    } catch {
      toast.error('Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const toggleAvailability = async () => {
    if (!profile) return;
    const newStatus = !profile.isAvailable;
    try {
      await api.patch(
        '/workers/profile/availability',
        { is_available: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfile({ ...profile, isAvailable: newStatus });
    } catch (err) {
      console.error('Failed to toggle availability', err);
    }
  };

  const updateLocation = async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        const permissions = await Geolocation.checkPermissions();
        if (permissions.location !== 'granted') {
          const req = await Geolocation.requestPermissions();
          if (req.location !== 'granted') {
            toast.error('Location permission denied.');
            return;
          }
        }
      }
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 10000 });
      const { latitude, longitude } = pos.coords;
      let addressLabel = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
        const data = await res.json();
        if (data.display_name) {
          const a = data.address;
          const parts = [a?.suburb || a?.neighbourhood, a?.city || a?.town || a?.village].filter(Boolean);
          addressLabel = parts.length > 0 ? parts.join(', ') : data.display_name.split(',').slice(0, 2).join(',').trim();
        }
      } catch {}
      await api.patch('/workers/profile/details', { latitude, longitude }, { headers: { Authorization: `Bearer ${token}` } });
      setProfile((prev: any) => ({ ...prev, latitude, longitude, locationAddress: addressLabel }));
      toast.success(`Location updated: ${addressLabel}`);
    } catch {
      toast.error('Failed to get your location. Please check permissions.');
    }
  };

  const updateServiceRadius = async (newRadius: number) => {
    setRadius(newRadius);
    try {
      await api.patch(
        '/workers/profile/radius',
        { service_radius_km: newRadius },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error('Failed to update radius', err);
    }
  };

  const tabTitle =
    activeTab === 'JOBS'
      ? 'Dispatch Radar'
      : activeTab === 'ACTIVE_JOB'
      ? 'Execution Workflow'
      : activeTab === 'BILLING'
      ? 'Past Jobs'
      : activeTab === 'WELFARE'
      ? 'Cooperative Welfare'
      : 'Professional Profile';

  return (
    <div className="min-h-screen bg-[#F6F4EF] dark:bg-[#121211] flex flex-col font-sans text-[#1E2421] dark:text-[#F6F4EF] pb-20 md:pb-0">
      {/* Frosted Header */}
      <header className="h-16 sticky top-0 z-40 flex items-center justify-between px-4 md:px-8 bg-[#F6F4EF]/85 dark:bg-[#121211]/85 backdrop-blur-xl border-b border-[#E5DFD3] dark:border-white/[0.08] shrink-0">
        <Link href="/worker">
          <FixNowLogo suffix="Worker" />
        </Link>

        <div className="hidden lg:block">
          <GlassTabs
            aria-label="Worker sections"
            size="sm"
            value={activeTab}
            onValueChange={setActiveTab}
            options={[
              { value: 'JOBS', label: 'Radar' },
              { value: 'ACTIVE_JOB', label: 'Active Job' },
              { value: 'BILLING', label: 'Past Jobs' },
              { value: 'WELFARE', label: 'Welfare' },
              { value: 'PROFILE', label: 'Profile' },
            ]}
          />
        </div>

        <div className="flex items-center gap-2">
          <DashboardThemeToggle scope="worker" />
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-3 py-1 text-xs font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
            <span className={`w-1.5 h-1.5 rounded-full ${jobStatus === 'IDLE' ? 'bg-[#2F5D50] dark:bg-[#9AC7B9] animate-pulse' : 'bg-neutral-500'}`} />
            {jobStatus === 'IDLE' ? 'Available' : 'On Job'}
          </span>
          {jobStatus !== 'IDLE' && jobStatus !== 'COMPLETED' && (
            <GlassButton
              size="sm"
              onClick={async () => {
                try {
                  await api.post('/safety/sos', { bookingId: activeBookingId, latitude: 0, longitude: 0, telemetry: {} });
                  toast.success('SOS Alert Triggered! Authorities notified.');
                } catch {
                  toast.error('Failed to trigger SOS');
                }
              }}
            >
              Emergency SOS
            </GlassButton>
          )}
          <GlassButton size="sm" onClick={() => { logout(); router.push('/'); }}>
            Sign Out
          </GlassButton>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
        {/* Mobile/Tablet Tabs */}
        <div className="lg:hidden mb-6 overflow-x-auto pb-1">
          <GlassTabs
            aria-label="Worker sections mobile"
            size="sm"
            value={activeTab}
            onValueChange={setActiveTab}
            options={[
              { value: 'JOBS', label: 'Radar' },
              { value: 'ACTIVE_JOB', label: 'Active' },
              { value: 'BILLING', label: 'Past' },
              { value: 'WELFARE', label: 'Welfare' },
              { value: 'PROFILE', label: 'Profile' },
            ]}
          />
        </div>

        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            <FlipText
              hoverText={
                activeTab === 'JOBS'
                  ? 'Nearby verified requests.'
                  : activeTab === 'ACTIVE_JOB'
                  ? 'Step-by-step completion.'
                  : activeTab === 'BILLING'
                  ? 'Clear earnings history.'
                  : activeTab === 'WELFARE'
                  ? 'Insurance & shared fund.'
                  : 'Verified credentials.'
              }
            >
              {tabTitle}
            </FlipText>
          </h1>
        </div>

        {/* ── JOBS / RADAR ── */}
        {activeTab === 'JOBS' && (
          <div className="flex flex-col lg:flex-row gap-6 animate-calm-in">
            <div className="w-full lg:w-1/3 flex flex-col gap-5">
              {(!profile?.aadhaar_verified && !profile?.iti_certified) ? (
                <GlassCard className="p-6 space-y-4">
                  <span className="inline-flex w-max items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#B86B4B]/12 dark:bg-[#C97B59]/15 px-3 py-1 text-xs font-medium text-[#B86B4B] dark:text-[#C97B59]">
                    Verification Required
                  </span>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Upload your identity credentials and receive at least one verified badge before viewing and accepting jobs.
                  </p>
                  <GlassButton material="tinted" onClick={() => setActiveTab('PROFILE')} className="w-full bg-[#2F5D50] text-white">
                    Verify Profile Now
                  </GlassButton>
                </GlassCard>
              ) : (
                <>
                  <GlassCard className="p-6 space-y-4">
                    <div className="flex justify-between items-center text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      <span>Search Radius</span>
                      <span className="text-neutral-900 dark:text-neutral-100 font-semibold">{radius} km</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="50"
                      value={radius}
                      onChange={(e) => setRadius(Number(e.target.value))}
                      onMouseUp={(e) => updateServiceRadius(Number((e.target as HTMLInputElement).value))}
                      onTouchEnd={(e) => updateServiceRadius(Number((e.target as HTMLInputElement).value))}
                      className="w-full accent-neutral-900 dark:accent-neutral-100"
                    />
                    <div className="rounded-full border border-black/[0.06] dark:border-white/[0.08] bg-black/[0.03] dark:bg-white/[0.04] py-2.5 px-4 flex items-center justify-center gap-2.5 text-xs font-medium text-neutral-600 dark:text-neutral-300">
                      <span className="w-2 h-2 rounded-full bg-neutral-900 dark:bg-white animate-pulse" />
                      Listening for local broadcasts...
                    </div>
                  </GlassCard>

                  <div className="space-y-3">
                    <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 px-1">Available Jobs</p>
                    {(!profile?.iti_certified || !profile?.upi_id) ? (
                      <GlassCard className="p-6 text-center space-y-3">
                        <h2 className="text-lg font-semibold">Complete Your Profile</h2>
                        <p className="text-xs text-neutral-500">
                          Add your UPI ID and verify your trade credentials to start receiving jobs.
                        </p>
                        <GlassButton size="sm" material="tinted" className="bg-[#2F5D50] text-white" onClick={() => setActiveTab('PROFILE')}>
                          Go to Profile
                        </GlassButton>
                      </GlassCard>
                    ) : (
                      (() => {
                        const wLat = profile?.latitude || 12.9716;
                        const wLng = profile?.longitude || 77.5946;
                        const filteredJobs = availableJobs.filter((job) => {
                          if (job.address_text === 'IVR_REQUEST') return true;
                          if (!job.latitude || !job.longitude) return true;
                          return haversineKm(wLat, wLng, job.latitude, job.longitude) <= radius;
                        });

                        if (filteredJobs.length === 0) {
                          return (
                            <GlassCard className="p-8 text-center text-sm text-neutral-500">
                              No jobs currently available in your area.
                            </GlassCard>
                          );
                        }

                        return filteredJobs.map((job, idx) => (
                          <GlassCard key={job.booking_id || idx} className="p-5 space-y-4">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <h4 className="font-semibold text-base">{job.service_type || 'Service'} Request</h4>
                                <p className="text-xs text-neutral-500 mt-0.5">
                                  Est. Payout: <span className="text-neutral-900 dark:text-white font-semibold">₹{job.estimated_wage}</span>
                                </p>
                              </div>
                              <span className="inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
                                {job.address_text === 'IVR_REQUEST' ? 'IVR Booking' : 'New'}
                              </span>
                            </div>

                            {job.address_text !== 'IVR_REQUEST' ? (
                              <div className="rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] p-3 text-xs text-neutral-600 dark:text-neutral-300">
                                {job.custom_prompt_text || 'No description provided.'}
                              </div>
                            ) : (
                              <div className="rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] p-3 space-y-2 text-xs">
                                <div>
                                  <span className="text-neutral-500">Pincode: </span>
                                  <span className="font-semibold">{job.pincode}</span>
                                </div>
                                {job.customer_phone && (
                                  <a href={`tel:${job.customer_phone}`} className="block text-center rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 py-2 font-medium">
                                    Call Customer: {job.customer_phone}
                                  </a>
                                )}
                              </div>
                            )}

                            <GlassButton
                              material="tinted"
                              onClick={() => acceptGig(job)}
                              disabled={acceptingJobId === job.booking_id || jobStatus !== 'IDLE'}
                              className="w-full bg-[#2F5D50] text-white"
                            >
                              {acceptingJobId === job.booking_id
                                ? 'Accepting...'
                                : jobStatus !== 'IDLE'
                                ? 'Finish Active Job First'
                                : 'Accept Job'}
                            </GlassButton>
                          </GlassCard>
                        ));
                      })()
                    )}
                  </div>
                </>
              )}
            </div>

            <GlassCard className="hidden lg:block w-2/3 min-h-[540px] relative z-0 overflow-hidden p-0">
              <MapPicker
                initialPosition={{ lat: profile?.latitude || 12.9716, lng: profile?.longitude || 77.5946 }}
                onLocationSelect={() => {}}
                readOnly
                radius={radius}
                jobs={(!profile?.aadhaar_verified && !profile?.iti_certified) ? [] : availableJobs}
              />
            </GlassCard>
          </div>
        )}

        {/* ── ACTIVE JOB ── */}
        {activeTab === 'ACTIVE_JOB' && (
          <div className="flex flex-col lg:flex-row gap-6 min-h-[540px] animate-calm-in">
            {!activeBookingId ? (
              <GlassCard className="w-full flex items-center justify-center p-12 text-center">
                <div className="space-y-4">
                  <h2 className="text-2xl font-semibold">No Active Job</h2>
                  <p className="text-sm text-neutral-500">You don&apos;t have any ongoing jobs at the moment.</p>
                  <GlassButton material="tinted" className="bg-[#2F5D50] text-white" onClick={() => setActiveTab('JOBS')}>
                    Find Jobs on Dispatch Radar
                  </GlassButton>
                </div>
              </GlassCard>
            ) : (
              <>
                <div className="w-full lg:w-1/3">
                  {jobStatus !== 'IDLE' && jobStatus !== 'COMPLETED' && (
                    <GlassCard className="p-6 space-y-5">
                      <div>
                        <span className="mb-2 inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
                          Accepted Job
                        </span>
                        <h2 className="text-xl font-semibold">{activeJobDetails?.service_type || 'Service'} Request</h2>
                      </div>

                      <div className="rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] p-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Location</span>
                          <span className="font-medium">
                            {activeJobDetails?.address_text === 'IVR_REQUEST'
                              ? `Pincode: ${activeJobDetails.pincode}`
                              : activeJobDetails?.latitude
                              ? `${haversineKm(profile?.latitude || 12.9716, profile?.longitude || 77.5946, activeJobDetails.latitude, activeJobDetails.longitude).toFixed(1)} km away`
                              : 'Unknown'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Est. Payout</span>
                          <span className="font-semibold">₹{activeJobDetails?.estimated_wage || '450'}</span>
                        </div>
                      </div>

                      {activeJobDetails?.address_text === 'IVR_REQUEST' && activeJobDetails.customer_phone && (
                        <a href={`tel:${activeJobDetails.customer_phone}`} className="block text-center rounded-full bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 py-2.5 text-xs font-medium">
                          Call Customer: {activeJobDetails.customer_phone}
                        </a>
                      )}

                      {jobStatus === 'ACCEPTED' && (
                        <GlassButton material="tinted" onClick={() => setJobStatus('IN_PROGRESS')} className="w-full bg-[#2F5D50] text-white">
                          Arrived &amp; Start Job
                        </GlassButton>
                      )}
                    </GlassCard>
                  )}
                </div>

                <GlassCard className="w-full lg:w-2/3 min-h-[380px] p-6 relative overflow-hidden">
                  {jobStatus === 'ACCEPTED' && (
                    <div className="absolute inset-0 z-0 overflow-hidden rounded-[24px]">
                      <div className="absolute top-4 right-4 z-10">
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&origin=${profile?.latitude || 12.9716},${profile?.longitude || 77.5946}&destination=${activeJobDetails?.latitude || 12.9716},${activeJobDetails?.longitude || 77.5946}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full bg-white/90 text-neutral-900 px-4 py-2 shadow-md border border-black/10 font-medium text-xs"
                        >
                          Open in Google Maps
                        </a>
                      </div>
                      <MapPicker
                        initialPosition={{ lat: profile?.latitude || 12.9716, lng: profile?.longitude || 77.5946 }}
                        destinationPosition={{ lat: activeJobDetails?.latitude || 12.9716, lng: activeJobDetails?.longitude || 77.5946 }}
                        onLocationSelect={() => {}}
                      />
                    </div>
                  )}

                  {jobStatus === 'IN_PROGRESS' && (
                    <div className="space-y-6">
                      <h2 className="text-xl font-semibold">Job Execution Protocol</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.12] p-5 space-y-3">
                          <h3 className="text-xs font-medium uppercase tracking-wider text-neutral-500">1. Photo Audit</h3>
                          <label className="block w-full py-3.5 text-center rounded-xl border border-dashed border-black/15 dark:border-white/20 text-xs font-medium cursor-pointer hover:bg-black/[0.03]">
                            {beforeImage ? 'Before: Uploaded' : 'Upload Before Photo'}
                            <input type="file" className="hidden" onChange={handleBeforeImage} accept="image/*" />
                          </label>
                          <label className="block w-full py-3.5 text-center rounded-xl border border-dashed border-black/15 dark:border-white/20 text-xs font-medium cursor-pointer hover:bg-black/[0.03]">
                            {afterImage ? 'After: Uploaded' : 'Upload After Photo'}
                            <input type="file" className="hidden" onChange={handleAfterImage} accept="image/*" disabled={!beforeImage} />
                          </label>
                        </div>

                        <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.12] p-5 flex flex-col justify-between">
                          <h3 className="text-xs font-medium uppercase tracking-wider text-neutral-500 mb-3">2. Hardware Receipt (OCR)</h3>
                          {!receiptImage ? (
                            <label className="flex-1 py-6 text-center rounded-xl border border-dashed border-black/15 dark:border-white/20 text-xs font-medium cursor-pointer hover:bg-black/[0.03]">
                              Scan Bill via OCR
                              <input type="file" className="hidden" onChange={(e) => { if (e.target.files?.[0]) simulateOCR(e.target.files[0]); }} accept="image/*" />
                            </label>
                          ) : ocrData ? (
                            <div className="space-y-2 text-xs">
                              {ocrData.extracted_items?.map((i: any, idx: number) => (
                                <div key={idx} className="flex justify-between font-mono">
                                  <span>{i.item}</span><span>₹{i.price}</span>
                                </div>
                              ))}
                              <div className="border-t border-black/10 pt-2 flex justify-between font-semibold">
                                <span>Total Added</span><span>₹{ocrData.total_receipt_amount}</span>
                              </div>
                            </div>
                          ) : (
                            <KineticWaveLoader compact label="Running OCR & price check…" className="py-3" />
                          )}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.12] p-5 space-y-3">
                        <h3 className="text-xs font-medium uppercase tracking-wider text-neutral-500">3. Mutual Closure OTP</h3>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="000000"
                            className="flex-1 rounded-full bg-black/[0.03] dark:bg-white/[0.05] border border-black/[0.08] dark:border-white/[0.12] px-5 py-3 text-center tracking-[0.4em] font-mono text-lg focus:outline-none"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                          />
                          <GlassButton
                            material="tinted"
                            size="lg"
                            className="bg-[#2F5D50] text-white"
                            onClick={verifyOTP}
                            disabled={otp.length !== 6 || !beforeImage || !afterImage}
                          >
                            Verify &amp; Close
                          </GlassButton>
                        </div>
                      </div>
                    </div>
                  )}

                  {jobStatus === 'PAYMENT_PENDING' && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black/25 backdrop-blur-sm z-50 p-4">
                      <GlassCard className="p-8 text-center max-w-md w-full bg-white/95 dark:bg-neutral-900/95 space-y-5">
                        <h2 className="text-2xl font-semibold">Awaiting Payment</h2>
                        <p className="text-xs text-neutral-500">Show this QR code to the customer to receive exact payment.</p>
                        {activeJobDetails?.payment_uri && (
                          <div className="bg-white p-4 rounded-2xl border border-black/10 inline-block">
                            <QRCodeCanvas value={activeJobDetails.payment_uri} size={180} level="H" />
                          </div>
                        )}
                        <GlassButton
                          material="tinted"
                          className="w-full bg-[#2F5D50] text-white"
                          onClick={async () => {
                            try {
                              await api.post(`/bookings/${activeBookingId}/worker-confirm-payment`, {}, { headers: { Authorization: `Bearer ${token}` } });
                              setJobStatus('COMPLETED');
                            } catch { toast.error('Failed to confirm payment'); }
                          }}
                        >
                          I have received Cash / Direct Payment
                        </GlassButton>
                      </GlassCard>
                    </div>
                  )}

                  {jobStatus === 'PAYMENT_CLAIMED' && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black/25 backdrop-blur-sm z-50 p-4">
                      <GlassCard className="p-8 text-center max-w-md w-full bg-white/95 dark:bg-neutral-900/95 space-y-5">
                        <h2 className="text-2xl font-semibold">Payment Claimed</h2>
                        <p className="text-sm text-neutral-500">
                          Did you receive ₹{activeJobDetails?.pricing?.total_amount || activeJobDetails?.estimated_wage || '0.00'}?
                        </p>
                        <GlassButton
                          material="tinted"
                          className="w-full bg-[#2F5D50] text-white"
                          onClick={async () => {
                            try {
                              await api.post(`/bookings/${activeBookingId}/worker-confirm-payment`, {}, { headers: { Authorization: `Bearer ${token}` } });
                              setJobStatus('COMPLETED');
                            } catch { toast.error('Failed to confirm payment'); }
                          }}
                        >
                          Confirm Receipt
                        </GlassButton>
                      </GlassCard>
                    </div>
                  )}

                  {jobStatus === 'COMPLETED' && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black/25 backdrop-blur-sm z-50 p-4">
                      <GlassCard className="p-8 text-center max-w-md w-full bg-white/95 dark:bg-neutral-900/95 space-y-5">
                        <h2 className="text-2xl font-semibold">Job Completed</h2>
                        <div className="rounded-2xl bg-black/[0.03] dark:bg-white/[0.05] p-4 text-sm font-mono text-left space-y-2">
                          <div className="flex justify-between"><span>Base Wage</span><span>₹{activeJobDetails?.estimated_wage || '450.00'}</span></div>
                          <div className="flex justify-between text-neutral-500"><span>Welfare Deduction</span><span>-₹22.50</span></div>
                          <div className="border-t border-black/10 pt-2 flex justify-between font-semibold">
                            <span>Net Settlement</span>
                            <span>₹{(parseFloat(activeJobDetails?.estimated_wage || '450') - 22.5).toFixed(2)}</span>
                          </div>
                        </div>
                        <GlassButton material="tinted" onClick={resetJobState} className="w-full bg-[#2F5D50] text-white">
                          Return to Radar
                        </GlassButton>
                      </GlassCard>
                    </div>
                  )}
                </GlassCard>
              </>
            )}
          </div>
        )}

        {/* ── PAST JOBS ── */}
        {activeTab === 'BILLING' && (
          <div className="max-w-4xl space-y-4 animate-calm-in">
            {billing.length === 0 ? (
              <GlassCard className="p-12 text-center text-sm text-neutral-500">No past bookings found.</GlassCard>
            ) : (
              billing.map((b: any) => (
                <GlassCard key={b.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-base">{b.serviceType}</h3>
                    <p className="text-xs text-neutral-500 mt-1">Completed: {new Date(b.completedAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-semibold">₹{b.totalEarnings}</p>
                    <p className="text-xs text-neutral-500">Base: ₹{b.baseWage} · Mat: ₹{b.materialCost}</p>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        )}

        {/* ── WELFARE ── */}
        {activeTab === 'WELFARE' && (
          <div className="max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-5 animate-calm-in">
            <GlassCard className="p-7 flex flex-col justify-between space-y-5">
              <div>
                <span className="mb-3 inline-flex w-max items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-3 py-1 text-xs font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
                  Cooperative Health Insurance
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-neutral-900 dark:bg-white animate-pulse" />
                  <h3 className="text-3xl font-semibold">Active</h3>
                </div>
                <p className="text-base font-medium mt-2">Cover: ₹2,00,000</p>
                <p className="text-xs text-neutral-500 mt-1">Valid until Dec 2026</p>
              </div>
              <GlassButton size="sm" className="w-max">View Policy Card</GlassButton>
            </GlassCard>

            <div className="grid grid-rows-2 gap-5">
              <GlassCard className="p-6 flex flex-col justify-center">
                <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 mb-1">Provident Fund (Matched)</p>
                <h3 className="text-2xl font-semibold">₹14,500.00</h3>
              </GlassCard>
              <GlassCard className="p-6 flex flex-col justify-center">
                <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 mb-1">Platform Dividend Share</p>
                <h3 className="text-2xl font-semibold">₹1,250.00</h3>
                <p className="text-xs text-neutral-500 mt-1">To be credited Q4 2026</p>
              </GlassCard>
            </div>
          </div>
        )}

        {/* ── PROFILE ── */}
        {activeTab === 'PROFILE' && (
          <div className="max-w-4xl space-y-6 animate-calm-in">
            <LanguageSwitcher />

            <GlassCard className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 rounded-2xl bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-3xl font-semibold overflow-hidden relative group cursor-pointer shrink-0">
                  {profile?.photoUrl ? (
                    <img
                      src={`${process.env.NEXT_PUBLIC_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:8080'}${profile.photoUrl}`}
                      alt="Worker Photo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{user?.name?.[0] || 'W'}</span>
                  )}
                  <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white text-[10px] font-medium">
                    {uploadingPhoto ? '...' : 'Upload'}
                    <input type="file" accept="image/*" className="hidden" disabled={uploadingPhoto} onChange={handlePhotoUpload} />
                  </label>
                </div>
                <div>
                  <h2 className="text-2xl font-semibold">{profile?.name || user?.name || 'Professional'}</h2>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    ★ {profile?.rating?.toFixed(1) || '4.9'} / 5.0 · {profile?.totalJobs || 0} Jobs Completed
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-neutral-500">
                  {profile?.isAvailable ? 'Online / Active' : 'Offline'}
                </span>
                <button
                  type="button"
                  onClick={toggleAvailability}
                  aria-label="Toggle duty status"
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                    profile?.isAvailable ? 'bg-[#2F5D50] dark:bg-[#3A7262]' : 'bg-neutral-300 dark:bg-neutral-700'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                      profile?.isAvailable ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </GlassCard>

            <GlassCard className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold">Current GPS Location</h3>
                <p className="text-xs text-neutral-500 mt-1">
                  {profile?.locationAddress ||
                    (profile?.latitude && profile?.longitude
                      ? `${Number(profile.latitude).toFixed(5)}°N, ${Number(profile.longitude).toFixed(5)}°E`
                      : 'Location not set — update GPS to receive nearby jobs.')}
                </p>
              </div>
              <GlassButton material="tinted" size="sm" className="bg-[#2F5D50] text-white" onClick={updateLocation}>
                Update GPS
              </GlassButton>
            </GlassCard>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <GlassCard className="p-6 space-y-4">
                <h3 className="text-base font-semibold">Verified Credentials</h3>
                <div className="flex justify-between items-center rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] p-4">
                  <div>
                    <p className="text-sm font-medium">Identity Verified</p>
                    <p className="text-xs text-neutral-500">Aadhar / KYC</p>
                  </div>
                  <span className="inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
                    {profile?.aadhaar_verified ? 'Verified' : 'Pending'}
                  </span>
                </div>
                <div className="flex justify-between items-center rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] p-4">
                  <div>
                    <p className="text-sm font-medium">Trade Certified</p>
                    <p className="text-xs text-neutral-500">ITI / NSQF</p>
                  </div>
                  <span className="inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#2F5D50]/10 dark:bg-[#9AC7B9]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#2F5D50] dark:text-[#9AC7B9]">
                    {profile?.iti_certified ? 'Verified' : 'Pending'}
                  </span>
                </div>

                {profile?.approval_status === 'PENDING' ? (
                  <div className="rounded-full border border-dashed border-black/15 dark:border-white/20 py-3 text-center text-xs font-medium text-neutral-500">
                    Pending Admin Approval
                  </div>
                ) : (
                  <label className="block w-full rounded-full border border-dashed border-black/15 dark:border-white/20 py-3 text-center text-xs font-medium text-neutral-600 dark:text-neutral-300 cursor-pointer hover:bg-black/[0.03]">
                    {uploadingCredential ? 'Uploading...' : '+ Upload Credential / License'}
                    <input type="file" className="hidden" accept="image/*,.pdf" disabled={uploadingCredential} onChange={handleCredentialUpload} />
                  </label>
                )}
              </GlassCard>

              <GlassCard className="p-6 space-y-4">
                <h3 className="text-base font-semibold">Payment &amp; Area Details</h3>
                <div>
                  <label className="block text-xs font-medium text-neutral-500 mb-1.5 px-3">UPI ID</label>
                  <GlassInput
                    value={profile?.upi_id || ''}
                    onValueChange={(val: string) => setProfile((prev: any) => ({ ...prev, upi_id: val }))}
                    placeholder="worker@upi"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-500 mb-1.5 px-3">Service Pincode</label>
                  <GlassInput
                    value={profile?.servicePincode || ''}
                    onValueChange={(val: string) => setProfile((prev: any) => ({ ...prev, servicePincode: val }))}
                    placeholder="e.g. 560001"
                  />
                </div>
                <GlassButton
                  material="tinted"
                  className="w-full"
                  disabled={!profile?.upi_id && !profile?.servicePincode}
                  onClick={async () => {
                    try {
                      await api.patch(
                        '/workers/profile/details',
                        { upiId: profile?.upi_id, servicePincode: profile?.servicePincode },
                        { headers: { Authorization: `Bearer ${token}` } }
                      );
                      toast.success('Profile details saved successfully!');
                    } catch {
                      toast.error('Failed to save profile details');
                    }
                  }}
                >
                  Save Details
                </GlassButton>
                <label className="block w-full rounded-full border border-dashed border-black/15 dark:border-white/20 py-2.5 text-center text-xs font-medium text-neutral-600 dark:text-neutral-300 cursor-pointer hover:bg-black/[0.03]">
                  Upload QR Image
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={async (e) => {
                      if (!e.target.files?.[0]) return;
                      const fd = new FormData();
                      fd.append('qr', e.target.files[0]);
                      try {
                        const res = await api.post('/auth/parse-qr', fd);
                        if (res.data.data?.upiId) {
                          setProfile((prev: any) => ({ ...prev, upi_id: res.data.data.upiId }));
                          toast.success('UPI ID extracted from QR!');
                        } else {
                          toast.error('Could not extract UPI ID.');
                        }
                      } catch {
                        toast.error('Failed to parse QR code.');
                      }
                    }}
                  />
                </label>
              </GlassCard>
            </div>
          </div>
        )}
      </main>

      {isNative && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#f6f5f1]/90 dark:bg-[#111111]/90 backdrop-blur-xl border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-around p-2 z-50">
          {(
            [
              { id: 'JOBS', label: 'Radar' },
              { id: 'ACTIVE_JOB', label: 'Active' },
              { id: 'BILLING', label: 'Past' },
              { id: 'WELFARE', label: 'Welfare' },
              { id: 'PROFILE', label: 'Profile' },
            ] as { id: WorkerTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-2 py-2 text-[11px] font-medium ${
                activeTab === tab.id ? 'text-neutral-900 dark:text-white font-semibold' : 'text-neutral-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
