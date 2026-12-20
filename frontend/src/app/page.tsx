"use client";

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  OutreachRadarLoader,
  StepRelayLoader,
} from '@/components/block/loading-animations';
import {
  ThermometerSnowflake,
  SprayCan,
  Wrench,
  Zap,
  Hammer,
  Paintbrush,
  Bug,
  Sparkles,
  MapPin,
  Loader2,
  LogOut,
  CheckCircle,
  Car,
  MonitorSmartphone,
  ShieldCheck,
  Moon,
  Sun,
  Camera,
  CalendarClock,
  MoreHorizontal,
  UserCheck,
  Compass,
  Receipt,
  LayoutGrid,
  HelpCircle,
  Users,
  Mail,
  ArrowRight,
  Clock,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { api } from '@/lib/api';
import { useStomp } from '@/hooks/useStomp';
import { useAuthStore } from '@/store/useAuthStore';
import UPIPayment from '@/components/UPIPayment';
import { useTheme } from 'next-themes';
import { Field } from '@ui-sdk/react/field';
import {
  GlassButton,
  GlassCard,
  GlassTabs,
} from '@/components/liquid-glass';
import { GlassInput, GlassInputError } from '@/components/liquid-glass/glass-input';
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  GlassMenuTrigger,
} from '@/components/liquid-glass/glass-menu';
import { GlassSearch, type GlassSearchLayer } from '@/components/liquid-glass/glass-search';
import { GlassSelect } from '@/components/liquid-glass/glass-select';
import { toast } from '@/components/liquid-glass/glass-toast';
import FlipText from '@/components/block/flip-text';
import HeroAmbientMotion from '@/components/block/hero-ambient-motion';
import RepairFlowRibbon from '@/components/block/repair-flow-ribbon';
import FixNowLogo from '@/components/block/fixnow-logo';
import AiTriggerOrb from '@/components/block/ai-trigger-orb';
import FixNowFooter from '@/components/block/fixnow-footer';

const DynamicMapPicker = dynamic(() => import('@/components/MapPicker'), { ssr: false });

type BookingStatus = 'IDLE' | 'SEARCHING' | 'ACCEPTED' | 'COMPLETED' | 'FEEDBACK';
type AudienceTab = 'customers' | 'workers' | 'cooperative';

const CATEGORIES = [
  { id: 'AC_REPAIR', name: "AC Repair", icon: <ThermometerSnowflake className="w-5 h-5" />, basePrice: 399 },
  { id: 'CLEANING', name: "Deep Cleaning", icon: <SprayCan className="w-5 h-5" />, basePrice: 799 },
  { id: 'PLUMBER', name: "Plumbing", icon: <Wrench className="w-5 h-5" />, basePrice: 199 },
  { id: 'ELECTRICIAN', name: "Electrician", icon: <Zap className="w-5 h-5" />, basePrice: 199 },
  { id: 'CARPENTER', name: "Carpentry", icon: <Hammer className="w-5 h-5" />, basePrice: 199 },
  { id: 'PAINTER', name: "Painting", icon: <Paintbrush className="w-5 h-5" />, basePrice: 299 },
  { id: 'PEST_CONTROL', name: "Pest Control", icon: <Bug className="w-5 h-5" />, basePrice: 499 },
  { id: 'CAR_MECHANIC', name: "Car Mechanic", icon: <Car className="w-5 h-5" />, basePrice: 299 },
  { id: 'APPLIANCE', name: "Appliances", icon: <MonitorSmartphone className="w-5 h-5" />, basePrice: 199 },
  { id: 'ROOFING', name: "Roofing", icon: <ShieldCheck className="w-5 h-5" />, basePrice: 299 },
  { id: 'HANDYMAN', name: "Handyman", icon: <Wrench className="w-5 h-5" />, basePrice: 199 },
  { id: 'LAPTOP_REPAIR', name: "Laptop Repair", icon: <MonitorSmartphone className="w-5 h-5" />, basePrice: 299 },
  { id: 'WASHING_MACHINE', name: "Washing Machine", icon: <Zap className="w-5 h-5" />, basePrice: 199 },
  { id: 'REFRIGERATOR', name: "Refrigerator", icon: <ThermometerSnowflake className="w-5 h-5" />, basePrice: 199 },
  { id: 'SOFA_CLEANING', name: "Sofa Cleaning", icon: <SprayCan className="w-5 h-5" />, basePrice: 399 },
  { id: 'WATER_PURIFIER', name: "Water Purifier", icon: <Wrench className="w-5 h-5" />, basePrice: 199 },
  { id: 'GEYSER_REPAIR', name: "Geyser Repair", icon: <Zap className="w-5 h-5" />, basePrice: 199 },
  { id: 'BATHROOM_CLEANING', name: "Bath Cleaning", icon: <SprayCan className="w-5 h-5" />, basePrice: 299 },
];

const DELIVERY_OPTIONS = [
  { value: 'instant', label: 'Instant (Under 30 mins)' },
  { value: 'same-day', label: 'Same day (Flexible slot)' },
  { value: 'scheduled', label: 'Scheduled (Up to 30 days)' },
  { value: 'emergency', label: 'Late-night SOS (City-dependent)', disabled: true },
];

const DELIVERY_DETAILS: Record<string, { eta: string; fee: string; summary: string }> = {
  instant: {
    eta: '15–30 mins',
    fee: '₹0 dispatch fee',
    summary: 'Nearest verified professional on the dispatch radar accepts your request immediately.',
  },
  'same-day': {
    eta: 'Within 3 hours',
    fee: '₹0 dispatch fee',
    summary: 'Pick a comfortable window today while paying the exact same standard base wage.',
  },
  scheduled: {
    eta: 'Your chosen date & time',
    fee: '₹0 dispatch fee',
    summary: 'Reserve a technician up to a month in advance with live arrival tracking on the day.',
  },
};

const ROLE_CONTENT: Record<
  AudienceTab,
  {
    intro: string;
    cards: { step: string; title: string; body: string }[];
  }
> = {
  customers: {
    intro: 'Get everyday home repairs done without haggling, hidden charges, or waiting in the dark.',
    cards: [
      {
        step: '01',
        title: 'Pick a service & pin your location',
        body: 'Choose from plumbing, electrical, AC, or appliance repair, describe the issue, and optionally attach a photo.',
      },
      {
        step: '02',
        title: 'See upfront, honest pricing',
        body: 'Every job starts with a clear base wage. Any spare parts are billed strictly from scanned store receipts.',
      },
      {
        step: '03',
        title: 'Track live & pay with OTP',
        body: 'Follow your verified worker on the map, share the 6-digit closure OTP only when satisfied, and settle via UPI.',
      },
    ],
  },
  workers: {
    intro: 'Built for independent technicians in Tier 2 and Tier 3 cities to earn fairly and work safely.',
    cards: [
      {
        step: '01',
        title: 'Nearby Dispatch Radar',
        body: 'See verified local requests around you on a live map and accept the jobs that fit your skills and schedule.',
      },
      {
        step: '02',
        title: 'Automatic Receipt Billing (OCR)',
        body: 'Snap a photo of hardware store bills—our OCR reads the material cost automatically so there are no disputes.',
      },
      {
        step: '03',
        title: 'Built-in Safety & Direct Payouts',
        body: 'Carry digital credentials, use the one-tap Emergency SOS when needed, and receive transparent payouts.',
      },
    ],
  },
  cooperative: {
    intro: 'A community-first model where city operations, payouts, and disputes stay transparent.',
    cards: [
      {
        step: '01',
        title: 'City-Wide Dispatch Visibility',
        body: 'Administrators monitor active requests, available technicians, and response times across neighbourhoods in real time.',
      },
      {
        step: '02',
        title: 'Shared Cooperative Ledger',
        body: 'Platform revenue, worker earnings, and cooperative savings are tracked openly without predatory commissions.',
      },
      {
        step: '03',
        title: 'Fair Dispute Resolution',
        body: 'Photo evidence, scanned receipts, and OTP completion logs make resolving any issue fast and objective.',
      },
    ],
  },
};

const COLS = 13;
const ROWS = 7;

const gridFade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2));
  return Math.min(1, Math.max(0, (1 - distance) / 0.45));
};

function SubtleGrid({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)] ${className}`}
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
  );
}

export default function Home() {
  const router = useRouter();
  const { user, token, logout } = useAuthStore();
  const { client, connected } = useStomp();
  const { theme, setTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);

    if (process.env.NEXT_PUBLIC_APP_TYPE === 'WORKER') {
      if (!user || user.role !== 'WORKER') {
        router.push('/worker/login');
      } else {
        router.push('/worker');
      }
      return;
    }

    if (user?.role === 'WORKER') {
      router.push('/worker');
    } else if (user?.role === 'ADMIN') {
      router.push('/admin');
    }
  }, [user, router]);

  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [showAllServices, setShowAllServices] = useState(false);
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>('IDLE');
  const [problemDescription, setProblemDescription] = useState('');
  const [bookingType, setBookingType] = useState<'INSTANT' | 'SCHEDULED'>('INSTANT');
  const [scheduledFor, setScheduledFor] = useState<string>('');
  const [issuePhoto, setIssuePhoto] = useState<File | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);

  const [aiAssessment, setAiAssessment] = useState<any>(null);
  const [location, setLocation] = useState<{ latitude: number; longitude: number; address: string; pincode: string } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [rating, setRating] = useState(0);

  // Landing page interactive states
  const [audienceTab, setAudienceTab] = useState<AudienceTab>('customers');
  const [deliverySpeed, setDeliverySpeed] = useState<string | null>('instant');
  const [emailInput, setEmailInput] = useState('');
  const [emailError, setEmailError] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState('');

  const searchLayers: GlassSearchLayer[] = [
    {
      value: 'services',
      label: 'Services',
      icon: <LayoutGrid className="w-3.5 h-3.5" />,
      items: CATEGORIES.map((c) => ({
        value: `service:${c.id}`,
        label: c.name,
        description: `Starts at ₹${c.basePrice} · Verified local technician`,
        keywords: [c.id.toLowerCase(), 'repair', 'home'],
      })),
    },
    {
      value: 'how-it-works',
      label: 'How it works',
      icon: <HelpCircle className="w-3.5 h-3.5" />,
      items: [
        {
          value: 'topic:pricing',
          label: 'Transparent base wage & OCR receipts',
          description: 'Understand how estimates and material bills work',
          keywords: ['cost', 'price', 'bill', 'ocr'],
        },
        {
          value: 'topic:tracking',
          label: 'Live GPS tracking & OTP closure',
          description: 'Follow arrival on the map and verify completion',
          keywords: ['map', 'otp', 'gps'],
        },
        {
          value: 'topic:cooperative',
          label: 'Cooperative model for workers',
          description: 'Fair payouts, dispatch radar, and SOS safety',
          keywords: ['worker', 'safety', 'sos'],
        },
      ],
    },
    {
      value: 'portals',
      label: 'Portals',
      icon: <Users className="w-3.5 h-3.5" />,
      items: [
        {
          value: 'portal:/customer/login',
          label: 'Customer Sign In',
          description: 'Book a service or track active requests',
        },
        {
          value: 'portal:/worker/login',
          label: 'Worker Portal',
          description: 'Open dispatch radar & manage jobs',
        },
        {
          value: 'portal:/admin/login',
          label: 'Admin Cooperative',
          description: 'City-wide dispatch & ledger overview',
        },
      ],
    },
  ];

  const handleSearchAction = (item: { value: string }) => {
    if (item.value.startsWith('service:')) {
      const id = item.value.replace('service:', '');
      if (!token) {
        router.push('/customer/login');
        return;
      }
      setSelectedService(id);
      return;
    }
    if (item.value.startsWith('portal:')) {
      router.push(item.value.replace('portal:', ''));
      return;
    }
    if (item.value === 'topic:pricing') {
      document.getElementById('pricing-section')?.scrollIntoView({ behavior: 'smooth' });
    } else if (item.value === 'topic:cooperative') {
      setAudienceTab('cooperative');
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setAudienceTab('customers');
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const fetchLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation not supported by your browser.');
      return;
    }
    setLocationLoading(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        let pincode = '000000';
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await res.json();
          address = data.display_name || address;
          pincode = data.address?.postcode?.replace(/\s/g, '').slice(0, 6) || '000000';
        } catch {}
        setLocation({ latitude, longitude, address, pincode });
        setLocationLoading(false);
      },
      () => {
        setLocationError('Location permission denied.');
        setLocationLoading(false);
      },
      { timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    if (client && connected && bookingId) {
      const sub = client.subscribe(`/topic/booking/${bookingId}`, (message) => {
        const data = JSON.parse(message.body);
        if (data.event === 'STATUS_CHANGED') {
          setBookingStatus(data.payload.status);
        }
      });
      return () => sub.unsubscribe();
    }
  }, [client, connected, bookingId]);

  const handleBookService = async () => {
    if (!token) {
      router.push('/customer/login');
      return;
    }
    if (!problemDescription.trim() || !selectedService) {
      toast.error('Please describe the problem before booking.');
      return;
    }
    if (bookingType === 'SCHEDULED' && !scheduledFor) {
      toast.error('Please select a date and time for your scheduled booking.');
      return;
    }
    if (!location) {
      fetchLocation();
      toast.error('Please allow or select location before booking.');
      return;
    }

    setBookingStatus('SEARCHING');
    try {
      let finalScheduledFor = null;
      if (bookingType === 'SCHEDULED') {
        finalScheduledFor = new Date(scheduledFor).toISOString();
      }

      const bookingReq = {
        serviceType: selectedService,
        categoryType: 'CUSTOM',
        bookingType,
        customPromptText: problemDescription.trim(),
        scheduledFor: finalScheduledFor,
        latitude: location.latitude,
        longitude: location.longitude,
        pincode: location.pincode || '000000',
        addressText: location.address || 'Current Location',
      };

      let response;
      if (issuePhoto) {
        const formData = new FormData();
        formData.append("booking", new Blob([JSON.stringify(bookingReq)], { type: "application/json" }));
        formData.append("photo", issuePhoto);
        response = await api.post('/bookings', formData);
      } else {
        response = await api.post('/bookings', bookingReq, {
          headers: { 'Content-Type': 'application/json' },
        });
      }
      setBookingId(response.data.booking_id || response.data.data?.id);
    } catch (err) {
      console.error("Failed to create booking:", err);
      setBookingStatus('IDLE');
      toast.error("Failed to create booking");
    }
  };

  const handleSimulateCompletion = async () => {
    try {
      await api.post(`/bookings/${bookingId}/verify-otp-complete`, { enteredOtp: "482910" });
    } catch {}
    setBookingStatus('COMPLETED');
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = emailInput.trim();
    if (!trimmed) {
      setEmailError('Enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError('');
    setSubscribedEmail(trimmed);
  };

  const displayedCategories = showAllServices ? CATEGORIES : CATEGORIES.slice(0, 12);
  const activeDelivery = DELIVERY_DETAILS[deliverySpeed ?? 'instant'] ?? DELIVERY_DETAILS.instant;

  const getMaxDate = () => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().slice(0, 16);
  };

  const getMinDate = () => new Date().toISOString().slice(0, 16);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F6F4EF] dark:bg-[#121211] font-sans text-[#1E2421] dark:text-[#F6F4EF] transition-colors duration-300">
      {/* Calm Frosted Navbar */}
      <header className="fixed top-0 w-full z-50 bg-[#F6F4EF]/85 dark:bg-[#121211]/85 backdrop-blur-xl border-b border-[#E5DFD3] dark:border-white/[0.08]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setSelectedService(null);
              setBookingStatus('IDLE');
              setShowAllServices(false);
            }}
            className="text-left"
          >
            <FixNowLogo />
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-600 dark:text-neutral-400">
            <a href="#how-it-works" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
              How it works
            </a>
            <a href="#pricing-section" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
              Pricing
            </a>
            <a href="#services-section" className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
              Services
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {!token ? (
              <Link href="/customer/login">
                <GlassButton size="sm" material="tinted" className="bg-[#2F5D50] text-white">
                  Sign In
                </GlassButton>
              </Link>
            ) : (
              <div className="flex items-center gap-2 rounded-full border border-black/[0.08] dark:border-white/[0.12] bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md pl-1.5 pr-3 py-1">
                <Link href="/customer?tab=profile" className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center text-xs font-semibold uppercase">
                    {user?.name?.[0] || 'U'}
                  </div>
                  <span className="text-xs font-medium">{user?.name || 'Customer'}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    router.push('/');
                  }}
                  aria-label="Log out"
                  className="ml-1 text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <GlassMenu>
              <GlassMenuTrigger aria-label="More options" className="w-10 px-0">
                <MoreHorizontal className="w-4 h-4" />
              </GlassMenuTrigger>
              <GlassMenuContent align="end">
                <GlassMenuItem onClick={() => router.push('/customer')}>
                  <UserCheck className="w-4 h-4 text-neutral-500" />
                  Customer Bookings
                </GlassMenuItem>
                <GlassMenuItem onClick={() => router.push('/worker/login')}>
                  <Wrench className="w-4 h-4 text-neutral-500" />
                  Join as Professional
                </GlassMenuItem>
                <GlassMenuSub>
                  <GlassMenuSubTrigger>
                    <Compass className="w-4 h-4 text-neutral-500" />
                    Portals
                  </GlassMenuSubTrigger>
                  <GlassMenuSubContent>
                    <GlassMenuItem onClick={() => router.push('/customer/login')}>Customer Login</GlassMenuItem>
                    <GlassMenuItem onClick={() => router.push('/worker/login')}>Worker Login</GlassMenuItem>
                    <GlassMenuItem onClick={() => router.push('/admin/login')}>Admin Cooperative</GlassMenuItem>
                  </GlassMenuSubContent>
                </GlassMenuSub>
                <GlassMenuSeparator />
                <GlassMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                  {mounted && theme === 'dark' ? (
                    <>
                      <Sun className="w-4 h-4 text-neutral-500" />
                      Light Appearance
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 text-neutral-500" />
                      Dark Appearance
                    </>
                  )}
                </GlassMenuItem>
              </GlassMenuContent>
            </GlassMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 sm:pt-28 pb-14 sm:pb-24 px-4 sm:px-6 max-w-[1160px] mx-auto min-h-[calc(100vh-64px)]">
        {/* LANDING PAGE (when no service is selected) */}
        {!selectedService && bookingStatus === 'IDLE' && (
          <div className="space-y-12 sm:space-y-20">
            {/* Hero Section */}
            <section className="relative isolate flex flex-col items-center text-center pt-4 sm:pt-10 pb-6 sm:pb-12">
              <HeroAmbientMotion />
              <SubtleGrid />

              <span className="mb-4 sm:mb-6 inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#FFFDF9]/80 dark:bg-neutral-900/70 backdrop-blur-md px-3 py-1 text-[11px] sm:text-xs font-medium text-[#2F5D50] dark:text-[#D6C7B2] shadow-sm">
                Cooperative Local Services · Tier 2 &amp; 3 Cities
              </span>

              <h1 className="max-w-3xl text-3xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.2] text-neutral-900 dark:text-neutral-50 animate-calm-in">
                Trusted local repairs,{' '}
                <FlipText hoverText="with upfront pricing." className="text-[#2F5D50] dark:text-[#D6C7B2]">
                  without the guesswork.
                </FlipText>
              </h1>

              <p className="mt-3.5 sm:mt-5 max-w-2xl text-sm sm:text-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
                FixNow connects households with verified plumbers, electricians, and technicians nearby—with upfront base wages, receipt-verified material bills, and live arrival tracking.
              </p>

              {/* Hero GlassSearch */}
              <div className="mt-6 sm:mt-9 mx-auto flex w-full max-w-md justify-center">
                <GlassSearch
                  label="Search"
                  placeholder="Search"
                  layers={searchLayers}
                  limit={4}
                  className="w-full"
                  onAction={handleSearchAction}
                />
              </div>

              <div className="mt-5 sm:mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                <GlassButton
                  size="lg"
                  material="tinted"
                  className="bg-[#2F5D50] text-white"
                  onClick={() => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Browse Services
                  <ArrowRight className="w-4 h-4" />
                </GlassButton>
                <Link href="/worker/login">
                  <GlassButton size="lg">Join as a Worker</GlassButton>
                </Link>
              </div>
            </section>

            {/* Wispr-style Repair-to-Technician Live Match Ribbon */}
            <RepairFlowRibbon />

            {/* How It Works (GlassTabs + GlassCards) */}
            <section id="how-it-works" className="scroll-mt-24">
              <div className="flex flex-col items-center text-center mb-10">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
                  Simple for everyone involved
                </h2>
                <p className="mt-2.5 max-w-xl text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
                  {ROLE_CONTENT[audienceTab].intro}
                </p>

                <div className="mt-5 sm:mt-6 max-w-full overflow-x-auto pb-1">
                  <GlassTabs
                    aria-label="FixNow roles"
                    size="sm"
                    value={audienceTab}
                    onValueChange={setAudienceTab}
                    options={[
                      { value: 'customers', label: 'For Customers' },
                      { value: 'workers', label: 'For Workers' },
                      { value: 'cooperative', label: 'Cooperative' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
                {ROLE_CONTENT[audienceTab].cards.map((card) => (
                  <div
                    key={card.step}
                    className="rounded-[22px] border border-[#E5DFD3] dark:border-white/[0.12] bg-[#FFFDF9]/75 dark:bg-neutral-900/65 backdrop-blur-md p-5 sm:p-6 flex flex-col justify-between shadow-sm"
                  >
                    <div>
                      <span className="inline-block text-xs font-mono font-semibold text-[#B86B4B] dark:text-[#C97B59] mb-2">
                        STEP {card.step}
                      </span>
                      <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {card.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Transparent Pricing & Speed Preview (GlassSelect + GlassCard + GlassBadge) */}
            <section id="pricing-section" className="scroll-mt-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <span className="inline-flex items-center rounded-full border border-[#E5DFD3] dark:border-white/[0.14] bg-[#B86B4B]/12 dark:bg-[#C97B59]/15 px-3 py-1 text-xs font-medium text-[#B86B4B] dark:text-[#C97B59]">
                    Upfront &amp; Receipt-Verified
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
                    Know what you pay before anyone knocks.
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
                    Whether you need urgent help in 30 minutes or want to schedule a visit next week, the base labour rate stays the same. Spare parts are scanned via OCR directly from store receipts.
                  </p>

                  <div className="pt-2">
                    <GlassSelect
                      label="Choose a booking speed"
                      placeholder="Choose a speed"
                      options={DELIVERY_OPTIONS}
                      value={deliverySpeed}
                      onValueChange={setDeliverySpeed}
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <GlassCard live className="p-6 flex flex-col justify-between min-h-[190px]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                        Arrival Window
                      </span>
                      <Clock className="w-4 h-4 text-neutral-500" />
                    </div>
                    <div className="my-4">
                      <p className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white">
                        {activeDelivery.eta}
                      </p>
                      <p className="mt-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        {activeDelivery.fee}
                      </p>
                    </div>
                    <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                      {activeDelivery.summary}
                    </p>
                  </GlassCard>

                  <GlassCard live className="p-6 flex flex-col justify-between min-h-[190px]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                        Price Structure
                      </span>
                      <Receipt className="w-4 h-4 text-neutral-500" />
                    </div>
                    <ul className="my-3 space-y-2.5 text-sm">
                      <li className="flex items-center justify-between">
                        <span className="text-neutral-600 dark:text-neutral-400">Standard Base Wage</span>
                        <span className="font-medium">From ₹199</span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span className="text-neutral-600 dark:text-neutral-400">Material Cost</span>
                        <span className="font-medium">OCR Receipt</span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span className="text-neutral-600 dark:text-neutral-400">Hidden Platform Fees</span>
                        <span className="font-medium">₹0</span>
                      </li>
                    </ul>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Settled via UPI only after OTP verification.
                    </p>
                  </GlassCard>
                </div>
              </div>
            </section>

            {/* Services Grid */}
            <section id="services-section" className="scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
                    What do you need help with?
                  </h2>
                  <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
                    Select any service below to request an instant or scheduled visit.
                  </p>
                </div>
                <GlassButton
                  size="sm"
                  onClick={() => setShowAllServices((prev) => !prev)}
                >
                  {showAllServices ? 'Show fewer' : `View all ${CATEGORIES.length} services`}
                </GlassButton>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
                {displayedCategories.map((service) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => {
                      if (!token) {
                        router.push('/customer/login');
                        return;
                      }
                      setSelectedService(service.id);
                    }}
                    className="text-left group focus:outline-none"
                  >
                    <div className="rounded-[20px] border border-[#E5DFD3] dark:border-white/[0.12] bg-[#FFFDF9]/75 dark:bg-neutral-900/65 backdrop-blur-md p-3.5 sm:p-5 h-full flex flex-col items-center text-center justify-between shadow-sm transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:border-[#2F5D50]/40 dark:group-hover:border-[#D6C7B2]/40">
                      <div className="mb-2.5 rounded-xl bg-[#2F5D50]/10 dark:bg-[#D6C7B2]/10 p-2.5 sm:p-3 text-[#2F5D50] dark:text-[#D6C7B2] transition-colors group-hover:bg-[#2F5D50] group-hover:text-[#F6F4EF] dark:group-hover:bg-[#B86B4B] dark:group-hover:text-white">
                        {service.icon}
                      </div>
                      <div>
                        <h3 className="font-medium text-xs sm:text-sm text-neutral-900 dark:text-neutral-100">
                          {service.name}
                        </h3>
                        <p className="mt-0.5 text-[11px] sm:text-xs text-neutral-500 dark:text-neutral-400">
                          From ₹{service.basePrice}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Calm Updates / City Availability Form (GlassInput + GlassButton) */}
            <section className="relative isolate py-10 flex flex-col items-center text-center">
              <SubtleGrid />

              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
                Bring FixNow to your neighbourhood
              </h2>
              <p className="mt-2 max-w-md text-sm text-neutral-600 dark:text-neutral-400">
                Leave your email to get notified when new cooperative worker hubs open in your city.
              </p>

              <form
                onSubmit={handleSubscribe}
                className="mt-6 flex w-full max-w-md flex-col gap-2.5 sm:flex-row sm:items-center"
              >
                <div className="relative min-w-0 sm:flex-1 text-left">
                  <Field name="email" className="relative">
                    <GlassInput
                      size="lg"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      clearable={false}
                      value={emailInput}
                      start={<Mail className="w-4 h-4" />}
                      onValueChange={(val: string) => {
                        setEmailInput(val);
                        if (emailError) setEmailError('');
                        if (subscribedEmail) setSubscribedEmail('');
                      }}
                      className="w-full"
                    />
                    <div className="absolute inset-x-0 top-full mt-2">
                      <GlassInputError match="valueMissing">
                        Enter your email address.
                      </GlassInputError>
                      <GlassInputError match="typeMismatch">
                        Enter a valid email address.
                      </GlassInputError>
                    </div>
                  </Field>
                </div>
                <GlassButton type="submit" size="lg" material="tinted" className="shrink-0 bg-[#2F5D50] text-white">
                  {subscribedEmail ? 'Subscribed' : 'Notify Me'}
                </GlassButton>
              </form>
            </section>
          </div>
        )}

        {/* State: Booking Form */}
        {selectedService && bookingStatus === 'IDLE' && (
          <GlassCard className="max-w-2xl mx-auto p-8 md:p-10 animate-calm-in">
            <button
              onClick={() => setSelectedService(null)}
              className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 mb-6 uppercase tracking-wider flex items-center gap-2 transition-colors"
            >
              &larr; Back to Services
            </button>

            <div className="mb-8 pb-5 border-b border-[#E5DFD3] dark:border-white/[0.08] flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground mb-1">
                  Book: {CATEGORIES.find((c) => c.id === selectedService)?.name}
                </h2>
                <p className="text-muted-foreground text-sm">
                  Provide details so professionals can accurately accept your job.
                </p>
              </div>
            </div>

            <div className="space-y-7">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
                  Service Timing
                </label>
                <div className="mb-4">
                  <GlassTabs
                    aria-label="Service Timing"
                    value={bookingType}
                    onValueChange={setBookingType}
                    options={[
                      { value: 'INSTANT', label: 'Instant' },
                      { value: 'SCHEDULED', label: 'Schedule Later' },
                    ]}
                  />
                </div>
                {bookingType === 'SCHEDULED' && (
                  <div className="animate-in fade-in slide-in-from-top-2">
                    <input
                      type="datetime-local"
                      min={getMinDate()}
                      max={getMaxDate()}
                      value={scheduledFor}
                      onChange={(e) => setScheduledFor(e.target.value)}
                      className="w-full bg-white/70 dark:bg-neutral-900/70 border border-[#E5DFD3] dark:border-white/[0.12] rounded-2xl p-3 text-sm text-foreground focus:outline-none focus:border-[#2F5D50] transition-colors"
                    />
                    <p className="text-[11px] text-muted-foreground mt-2">
                      You can schedule up to 1 month in advance.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
                  Problem Details
                </label>
                <div className="relative mb-3">
                  <textarea
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                    placeholder="Describe the issue in detail..."
                    rows={4}
                    className="w-full bg-white/70 dark:bg-neutral-900/70 border border-[#E5DFD3] dark:border-white/[0.12] rounded-2xl p-4 text-foreground text-sm focus:outline-none focus:border-[#2F5D50] transition-all resize-none"
                  />
                </div>

                <div className="flex flex-col gap-2 relative mt-3">
                  <label className="inline-flex items-center justify-center gap-2 bg-white/70 hover:bg-white dark:bg-neutral-800/70 text-foreground border border-[#E5DFD3] dark:border-white/[0.12] px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer w-max">
                    <Camera className="w-4 h-4" /> {issuePhoto ? 'Change Photo' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setIssuePhoto(e.target.files ? e.target.files[0] : null)}
                    />
                  </label>
                  {issuePhoto && (
                    <span className="text-xs text-[#2F5D50] dark:text-[#9AC7B9] font-medium flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Photo attached
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
                  Service Location
                </label>
                <div className="border border-[#E5DFD3] dark:border-white/[0.12] rounded-2xl overflow-hidden mb-3 h-[250px] bg-background">
                  <DynamicMapPicker
                    initialPosition={location ? { lat: location.latitude, lng: location.longitude } : null}
                    onLocationSelect={async (lat, lng) => {
                      setLocationLoading(true);
                      let address = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
                      let pincode = '000000';
                      try {
                        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
                        const data = await res.json();
                        address = data.display_name || address;
                        pincode = data.address?.postcode?.replace(/\s/g, '').slice(0, 6) || '000000';
                      } catch {}
                      setLocation({ latitude: lat, longitude: lng, address, pincode });
                      setLocationLoading(false);
                    }}
                  />
                </div>

                <div className="flex items-center justify-between border border-[#E5DFD3] dark:border-white/[0.12] rounded-2xl p-4 bg-white/60 dark:bg-neutral-900/60 text-sm">
                  <div className="flex items-center gap-3 truncate">
                    {locationLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground shrink-0" />
                    ) : (
                      <MapPin className="w-4 h-4 text-[#2F5D50] dark:text-[#9AC7B9] shrink-0" />
                    )}
                    <span className="font-medium text-foreground truncate">
                      {locationLoading ? "Detecting location..." : location ? location.address : locationError || "Please pin your location"}
                    </span>
                  </div>
                  <GlassButton size="sm" onClick={fetchLocation} className="shrink-0 ml-4">
                    Auto Detect
                  </GlassButton>
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#2F5D50]/8 dark:bg-[#9AC7B9]/10 p-4 rounded-2xl border border-[#2F5D50]/15 dark:border-[#9AC7B9]/20">
                <span className="text-sm font-medium text-foreground">Estimated Base Price</span>
                <span className="text-lg font-semibold text-[#2F5D50] dark:text-[#9AC7B9]">
                  ₹{CATEGORIES.find((c) => c.id === selectedService)?.basePrice || 199}
                </span>
              </div>

              <GlassButton
                size="lg"
                material="tinted"
                onClick={handleBookService}
                disabled={!problemDescription.trim() || locationLoading || !location || (bookingType === 'SCHEDULED' && !scheduledFor)}
                className="w-full bg-[#2F5D50] text-white"
              >
                Broadcast Job
              </GlassButton>
            </div>
          </GlassCard>
        )}

        {/* Status: SEARCHING */}
        {bookingStatus === 'SEARCHING' && (
          <div className="max-w-xl mx-auto border border-border p-10 sm:p-12 text-center bg-card rounded-3xl animate-in zoom-in-95 shadow-xl">
            <OutreachRadarLoader
              label="Broadcasting request to nearby verified pros…"
              className="mb-5"
            />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-2">Booking Raised!</h2>
            <p className="text-muted-foreground text-sm mb-6">
              We will notify you as soon as a professional accepts your job.
            </p>
            <StepRelayLoader
              steps={['Request', 'Match Pro', 'Booked']}
              activeStep={1}
              className="mb-7"
            />
            <div className="bg-background rounded-xl p-4 border border-border text-left mb-8">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Details</p>
              <p className="text-foreground text-sm font-medium">{problemDescription}</p>
              {bookingType === 'SCHEDULED' && scheduledFor && (
                <p className="text-muted-foreground text-xs mt-2 font-medium">
                  Scheduled For: {new Date(scheduledFor).toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() => {
                  setBookingStatus('IDLE');
                  setProblemDescription('');
                  setIssuePhoto(null);
                  setBookingType('INSTANT');
                  setSelectedService(null);
                  setAiAssessment(null);
                  setShowAllServices(false);
                }}
                className="bg-[#2F5D50] hover:bg-[#264c41] text-white dark:bg-[#D6C7B2] dark:text-[#121211] dark:hover:bg-[#e3d7c5] px-6 py-3 rounded-full font-semibold text-xs tracking-wide transition-colors shadow-sm"
              >
                Book Another
              </button>
              <Link
                href="/customer"
                className="border border-border bg-card hover:bg-muted text-foreground px-6 py-3 rounded-full font-semibold text-xs tracking-wide transition-colors shadow-sm"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        )}

        {/* Status: ACCEPTED */}
        {bookingStatus === 'ACCEPTED' && (
          <div className="max-w-xl mx-auto space-y-6 animate-in slide-in-from-bottom-8">
            <div className="border border-border rounded-3xl bg-card p-10 text-center relative overflow-hidden">
              <CheckCircle className="w-12 h-12 text-[#2F5D50] dark:text-[#D6C7B2] mx-auto mb-4" />
              <h2 className="text-2xl font-extrabold text-foreground mb-4">Worker Assigned</h2>
              <StepRelayLoader
                steps={['Request', 'Match Pro', 'Booked']}
                activeStep={2}
                className="mb-6"
              />
              <p className="text-muted-foreground text-sm mb-8">
                {bookingType === 'INSTANT'
                  ? "A professional has claimed your job and is en route."
                  : `A professional has claimed your job and will arrive at ${new Date(scheduledFor).toLocaleString()}.`}
              </p>

              <div className="flex items-center gap-4 border border-border rounded-xl bg-background p-4 mb-8 text-left">
                <div className="w-12 h-12 bg-neutral-200 dark:bg-neutral-800 rounded-full flex items-center justify-center font-bold text-muted-foreground">
                  PRO
                </div>
                <div>
                  <h3 className="font-bold text-foreground">Independent Professional</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 px-2 py-0.5 uppercase tracking-wider font-bold rounded-sm">
                      Verified Credentials
                    </span>
                  </div>
                </div>
              </div>

              <div className="border border-border rounded-xl bg-background p-6">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Closure OTP</p>
                <div className="text-4xl font-mono font-bold tracking-[0.2em] text-foreground">482910</div>
                <p className="text-xs text-muted-foreground mt-2">
                  Provide this only when the job is completed to your satisfaction.
                </p>
              </div>
            </div>

            <button
              onClick={handleSimulateCompletion}
              className="w-full text-xs font-bold text-muted-foreground hover:text-foreground py-2 uppercase tracking-wider transition-colors"
            >
              [Dev] Simulate Completion
            </button>
          </div>
        )}

        {/* Status: COMPLETED */}
        {bookingStatus === 'COMPLETED' && (
          <div className="max-w-lg mx-auto space-y-6 animate-in zoom-in-95">
            <div className="text-center mb-8">
              <CheckCircle className="w-16 h-16 text-foreground mx-auto mb-4" />
              <h2 className="text-3xl font-extrabold text-foreground">Job Complete</h2>
              <p className="text-muted-foreground mt-2">
                Please settle the payment via UPI directly to the professional.
              </p>
            </div>

            <div className="border border-border rounded-3xl bg-card p-6 overflow-hidden">
              <UPIPayment
                amount={aiAssessment ? parseInt(aiAssessment.estimated_cost_range.replace(/\D/g, '').substring(0, 3)) || 450 : 450}
                workerName="Independent Professional"
                onPaymentSuccess={() => setBookingStatus('FEEDBACK')}
              />
            </div>
          </div>
        )}

        {/* Status: FEEDBACK */}
        {bookingStatus === 'FEEDBACK' && (
          <div className="max-w-lg mx-auto border border-border rounded-3xl bg-card p-10 text-center animate-in slide-in-from-bottom-8">
            <h2 className="text-2xl font-extrabold text-foreground mb-2">Rate Service</h2>
            <p className="text-muted-foreground text-sm mb-8">Help maintain the platform&apos;s quality standards.</p>

            <div className="flex justify-center gap-1 mb-8">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className={`text-4xl transition-all ${
                    rating >= star
                      ? 'text-foreground'
                      : 'text-neutral-200 dark:text-neutral-800 hover:text-muted-foreground'
                  }`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              placeholder="Optional feedback..."
              className="w-full bg-background border border-border rounded-2xl p-4 text-foreground text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5D50]/50 dark:focus-visible:ring-[#D6C7B2]/50 focus:border-[#2F5D50] dark:focus:border-[#D6C7B2] resize-none h-24 mb-6 transition-colors"
            />

            <button
              onClick={() => {
                setBookingStatus('IDLE');
                setRating(0);
                setProblemDescription('');
                setIssuePhoto(null);
                setBookingType('INSTANT');
                setSelectedService(null);
                setAiAssessment(null);
                setShowAllServices(false);
              }}
              className="w-full bg-[#2F5D50] hover:bg-[#264c41] text-white dark:bg-[#D6C7B2] dark:text-[#121211] dark:hover:bg-[#e3d7c5] py-3.5 rounded-full font-semibold text-sm tracking-wide transition-colors shadow-sm"
            >
              Submit &amp; Close
            </button>
          </div>
        )}
      </main>

      {!selectedService && bookingStatus === 'IDLE' && <FixNowFooter />}

      <AiTriggerOrb
        onSelectService={(serviceId) => {
          if (!token) {
            router.push('/customer/login');
            return;
          }
          setSelectedService(serviceId);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
