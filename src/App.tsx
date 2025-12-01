import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Wrench,
  Zap,
  PaintRoller,
  Hammer,
  Sparkles,
  Box,
  MoreHorizontal,
  MapPin,
  Search,
  Star,
  Clock,
  CheckCircle,
  Loader2,
  Bell,
  Users,
  X,
  Locate,
  AlertTriangle,
  Phone,
  Mail,
  ChevronRight,
} from 'lucide-react';

// --- TYPES ---
export enum JobCategory {
  PLUMBING = 'Tesisat',
  ELECTRIC = 'Elektrik',
  PAINT = 'Boya & Badana',
  ASSEMBLY = 'Montaj',
  CLEANING = 'Temizlik',
  REPAIR = 'Genel Tamirat',
  OTHER = 'Diğer',
}

export type UserRole = 'SEEKER' | 'PROVIDER';

export interface Comment {
  id: string;
  author: string;
  text: string;
  rating: number;
  date: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  avatarUrl: string;
  address: string;
  role: UserRole;
  rating?: number;
  earnings?: number;
  badge?: 'PRO' | 'SKILLED';
}

export interface Story {
  id: string;
  imageUrl: string;
  caption: string;
  timestamp: string;
}

export interface Provider {
  id: string;
  name: string;
  category: JobCategory;
  rating: number;
  reviewCount: number;
  latitude: number;
  longitude: number;
  hourlyRate: number;
  available: boolean;
  avatarUrl: string;
  phoneNumber: string;
  email: string;
  comments: Comment[];
  badge: 'PRO' | 'SKILLED';
  about: string;
  stories?: Story[];
}

export interface Address {
  city: string;
  district: string;
  fullAddress: string;
}

export interface JobRequest {
  description: string;
  category: JobCategory;
  urgency: 'Low' | 'Medium' | 'High';
  estimatedCostMin: number;
  estimatedCostMax: number;
  suggestedAction: string;
  address?: Address;
  date?: string;
}

export interface JobListing {
  id: string;
  title: string;
  description: string;
  category: JobCategory;
  latitude: number;
  longitude: number;
  urgency: 'Low' | 'Medium' | 'High';
  priceOffer: number;
  date: string;
  address: string;
  customerName: string;
  photos: string[];
}

// --- CONSTANTS ---
export const TURKEY_CENTER = { lat: 41.0082, lng: 28.9784 };

export const CATEGORY_ICONS: Record<JobCategory, React.ReactNode> = {
  [JobCategory.PLUMBING]: <Wrench className="w-6 h-6 text-white" />,
  [JobCategory.ELECTRIC]: <Zap className="w-6 h-6 text-white" />,
  [JobCategory.PAINT]: <PaintRoller className="w-6 h-6 text-white" />,
  [JobCategory.ASSEMBLY]: <Box className="w-6 h-6 text-white" />,
  [JobCategory.CLEANING]: <Sparkles className="w-6 h-6 text-white" />,
  [JobCategory.REPAIR]: <Hammer className="w-6 h-6 text-white" />,
  [JobCategory.OTHER]: <MoreHorizontal className="w-6 h-6 text-white" />,
};

export const CATEGORY_DETAILS: Record<
  JobCategory,
  {
    gradient: string;
    shadow: string;
    subtitle: string;
    isPopular?: boolean;
    label: string;
  }
> = {
  [JobCategory.PLUMBING]: {
    label: 'Tesisat',
    gradient: 'from-blue-400 to-blue-600',
    shadow: 'shadow-blue-500/30',
    subtitle: 'Musluk, Gider, Sızıntı',
    isPopular: true,
  },
  [JobCategory.ELECTRIC]: {
    label: 'Elektrik',
    gradient: 'from-yellow-400 to-amber-600',
    shadow: 'shadow-amber-500/30',
    subtitle: 'Avize, Priz, Sigorta',
  },
  [JobCategory.PAINT]: {
    label: 'Boya & Badana',
    gradient: 'from-pink-400 to-rose-600',
    shadow: 'shadow-pink-500/30',
    subtitle: 'Oda, Duvar, Tavan',
  },
  [JobCategory.ASSEMBLY]: {
    label: 'Montaj',
    gradient: 'from-orange-400 to-red-500',
    shadow: 'shadow-orange-500/30',
    subtitle: 'Mobilya, Raf, Dolap',
  },
  [JobCategory.CLEANING]: {
    label: 'Temizlik',
    gradient: 'from-cyan-400 to-teal-500',
    shadow: 'shadow-cyan-500/30',
    subtitle: 'Ev, Ofis, Detaylı',
    isPopular: true,
  },
  [JobCategory.REPAIR]: {
    label: 'Genel Tamir',
    gradient: 'from-gray-500 to-gray-700',
    shadow: 'shadow-gray-500/30',
    subtitle: 'Kırık, Dökük İşler',
  },
  [JobCategory.OTHER]: {
    label: 'Diğer',
    gradient: 'from-purple-400 to-indigo-600',
    shadow: 'shadow-purple-500/30',
    subtitle: 'Özel İhtiyaçlar',
  },
};

export const CATEGORY_COLORS: Record<JobCategory, string> = {
  [JobCategory.PLUMBING]: 'bg-blue-500',
  [JobCategory.ELECTRIC]: 'bg-yellow-500',
  [JobCategory.PAINT]: 'bg-pink-500',
  [JobCategory.ASSEMBLY]: 'bg-orange-500',
  [JobCategory.CLEANING]: 'bg-cyan-500',
  [JobCategory.REPAIR]: 'bg-gray-600',
  [JobCategory.OTHER]: 'bg-purple-500',
};

const SAMPLE_COMMENTS: Comment[] = [
  {
    id: 'c1',
    author: 'Ayşe Y.',
    text: 'Çok temiz çalıştı, vaktinde geldi.',
    rating: 5,
    date: '2 gün önce',
  },
  {
    id: 'c2',
    author: 'Mehmet K.',
    text: 'İşçilik güzel ama biraz geç kaldı.',
    rating: 4,
    date: '1 hafta önce',
  },
  {
    id: 'c3',
    author: 'Selin B.',
    text: 'Fiyat performans çok iyi, teşekkürler.',
    rating: 5,
    date: '3 gün önce',
  },
];

export const CURRENT_USER: UserProfile = {
  id: 'u_current',
  name: 'Kullanıcı Demir',
  email: 'demir@hallet.com',
  phoneNumber: '+90 533 999 8877',
  avatarUrl: 'https://i.pravatar.cc/150?u=99',
  address: 'Caddebostan Mah. Bağdat Cad. No:15, Kadıköy/İstanbul',
  role: 'SEEKER',
  rating: 4.8,
  earnings: 15400,
  badge: 'SKILLED',
};

export const MOCK_PROVIDERS: Provider[] = [
  {
    id: '1',
    name: 'Ahmet Usta',
    category: JobCategory.PLUMBING,
    rating: 4.8,
    reviewCount: 124,
    hourlyRate: 400,
    available: true,
    latitude: 41.0122,
    longitude: 28.9764,
    avatarUrl: 'https://i.pravatar.cc/150?u=1',
    phoneNumber: '+90 532 100 0001',
    email: 'ahmet@hallet.com',
    comments: SAMPLE_COMMENTS,
    badge: 'PRO',
    about: '20 yıllık tesisat tecrübemle hizmetinizdeyim.',
    stories: [
      {
        id: 's1',
        imageUrl:
          'https://images.unsplash.com/photo-1584622050111-993a426fbf0a?auto=format&fit=crop&q=80&w=600',
        caption: 'Banyo bataryası değişimi',
        timestamp: '2 sa',
      },
    ],
  },
  {
    id: '2',
    name: 'Öğrenci Berk',
    category: JobCategory.ELECTRIC,
    rating: 4.5,
    reviewCount: 15,
    hourlyRate: 150,
    available: true,
    latitude: 41.0052,
    longitude: 28.9854,
    avatarUrl: 'https://i.pravatar.cc/150?u=12',
    phoneNumber: '+90 532 100 0002',
    email: 'berk@hallet.com',
    comments: SAMPLE_COMMENTS,
    badge: 'SKILLED',
    about: 'Mühendislik öğrencisiyim, uygun fiyata iş yapıyorum.',
    stories: [
      {
        id: 's3',
        imageUrl:
          'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&q=80&w=600',
        caption: 'Avize montajı',
        timestamp: '1 gün',
      },
    ],
  },
  {
    id: '3',
    name: 'Renk Dünyası',
    category: JobCategory.PAINT,
    rating: 4.5,
    reviewCount: 42,
    hourlyRate: 300,
    available: true,
    latitude: 41.0092,
    longitude: 28.9714,
    avatarUrl: 'https://i.pravatar.cc/150?u=3',
    phoneNumber: '+90 532 100 0003',
    email: 'renk@hallet.com',
    comments: SAMPLE_COMMENTS,
    badge: 'PRO',
    about: 'Profesyonel boya badana ekibi.',
    stories: [
      {
        id: 's4',
        imageUrl:
          'https://images.unsplash.com/photo-1562259920-47afc305f369?auto=format&fit=crop&q=80&w=600',
        caption: 'Salon boyama',
        timestamp: '3 sa',
      },
    ],
  },
  {
    id: '4',
    name: 'Maharetli Cem',
    category: JobCategory.ASSEMBLY,
    rating: 4.9,
    reviewCount: 28,
    hourlyRate: 180,
    available: true,
    latitude: 41.0152,
    longitude: 28.9814,
    avatarUrl: 'https://i.pravatar.cc/150?u=14',
    phoneNumber: '+90 532 100 0004',
    email: 'cem@hallet.com',
    comments: SAMPLE_COMMENTS,
    badge: 'SKILLED',
    about: 'IKEA montajında uzmanım.',
  },
  {
    id: '5',
    name: 'Temiz Evim',
    category: JobCategory.CLEANING,
    rating: 4.6,
    reviewCount: 156,
    hourlyRate: 200,
    available: true,
    latitude: 41.0022,
    longitude: 28.9734,
    avatarUrl: 'https://i.pravatar.cc/150?u=5',
    phoneNumber: '+90 532 100 0005',
    email: 'temiz@hallet.com',
    comments: SAMPLE_COMMENTS,
    badge: 'PRO',
    about: 'Detaylı ev temizliği.',
  },
];

export const MOCK_JOBS: JobListing[] = [
  {
    id: 'j1',
    title: 'Mutfak Bataryası Değişimi',
    description: 'Mutfak bataryası su kaçırıyor.',
    category: JobCategory.PLUMBING,
    latitude: 41.011,
    longitude: 28.975,
    urgency: 'Medium',
    priceOffer: 500,
    date: 'Bugün, 14:00',
    address: 'Kadıköy',
    customerName: 'Selin B.',
    photos: [
      'https://images.unsplash.com/photo-1584622050111-993a426fbf0a?auto=format&fit=crop&q=80&w=600',
    ],
  },
  {
    id: 'j2',
    title: 'Avize Montajı',
    description: '2 adet avize takılacak.',
    category: JobCategory.ELECTRIC,
    latitude: 41.006,
    longitude: 28.984,
    urgency: 'Low',
    priceOffer: 300,
    date: 'Yarın, 10:00',
    address: 'Beyoğlu',
    customerName: 'Mert K.',
    photos: [
      'https://images.unsplash.com/photo-1513506003011-3b3215099b8e?auto=format&fit=crop&q=80&w=600',
    ],
  },
];

// --- MOCK SERVICE (No API Key Needed) ---
const mockAnalyzeJob = async (desc: string): Promise<JobRequest> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let cat = JobCategory.OTHER;
      if (
        desc.toLowerCase().includes('su') ||
        desc.toLowerCase().includes('musluk')
      )
        cat = JobCategory.PLUMBING;
      else if (
        desc.toLowerCase().includes('elektrik') ||
        desc.toLowerCase().includes('lamba')
      )
        cat = JobCategory.ELECTRIC;
      else if (desc.toLowerCase().includes('boya')) cat = JobCategory.PAINT;
      else if (desc.toLowerCase().includes('temiz')) cat = JobCategory.CLEANING;

      resolve({
        description: desc,
        category: cat,
        urgency: 'Medium',
        estimatedCostMin: 500,
        estimatedCostMax: 1000,
        suggestedAction: 'Usta incelemesi önerilir',
      });
    }, 2000);
  });
};

// --- COMPONENTS ---

const ProviderMarker: React.FC<{
  provider: Provider;
  x: number;
  y: number;
  onClick: () => void;
  isSelected: boolean;
}> = ({ provider, x, y, onClick, isSelected }) => {
  const bgColor = CATEGORY_COLORS[provider.category] || 'bg-gray-500';
  return (
    <div
      className={`absolute cursor-pointer transition-transform duration-700 ease-in-out z-[400]`}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        transform: 'translate(-50%, -100%)',
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {isSelected && (
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white px-3 py-1.5 rounded-lg shadow-xl text-xs font-bold text-gray-800 whitespace-nowrap z-20 flex flex-col items-center">
          <span>{provider.name}</span>
          <span className="text-[10px] text-gray-500 font-normal">
            {provider.hourlyRate} TL/sa
          </span>
          <div className="absolute -bottom-1 w-2 h-2 bg-white rotate-45"></div>
        </div>
      )}
      <div
        className={`relative flex items-center justify-center rounded-full shadow-lg border-2 border-white transition-transform ${
          isSelected ? 'scale-125' : 'hover:scale-110'
        }`}
      >
        <div
          className={`w-10 h-10 ${bgColor} rounded-full flex items-center justify-center`}
        >
          {CATEGORY_ICONS[provider.category]}
        </div>
        <div
          className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 ${bgColor} rotate-45 rounded-sm border-r-2 border-b-2 border-white`}
        ></div>
      </div>
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-2 bg-black/20 rounded-full blur-[2px]"></div>
    </div>
  );
};

const MapInterface: React.FC<{
  providers: Provider[];
  jobs?: JobListing[];
  onSelectProvider?: (p: Provider) => void;
  onSelectJob?: (j: JobListing) => void;
  selectedId: string | null;
  isSearching: boolean;
  userRole: UserRole;
}> = ({
  providers,
  jobs = [],
  onSelectProvider,
  onSelectJob,
  selectedId,
  isSearching,
  userRole,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [renderTrigger, setRenderTrigger] = useState(0);
  const [simulatedProviders, setSimulatedProviders] = useState(
    MOCK_PROVIDERS.map((p) => ({ id: p.id, lat: p.latitude, lng: p.longitude }))
  );

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const L = (window as any).L;
    if (!L) return;
    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false,
      center: [TURKEY_CENTER.lat, TURKEY_CENTER.lng],
      zoom: 15,
    });
    L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
      { maxZoom: 20 }
    ).addTo(map);
    map.on('move', () => setRenderTrigger((prev) => prev + 1));
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Simulation loop
  useEffect(() => {
    const interval = setInterval(() => {
      setSimulatedProviders((prev) =>
        prev.map((p) => {
          const move = (Math.random() - 0.5) * 0.0001;
          return { ...p, lat: p.lat + move, lng: p.lng + move };
        })
      );
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Calculations for React Overlay
  const activeProviders = useMemo(() => {
    if (!mapRef.current) return [];
    return providers.map((p) => {
      const sim = simulatedProviders.find((s) => s.id === p.id);
      const lat = sim ? sim.lat : p.latitude;
      const lng = sim ? sim.lng : p.longitude;
      const point = mapRef.current.latLngToContainerPoint([lat, lng]);
      return { data: p, x: point.x, y: point.y };
    });
  }, [providers, simulatedProviders, renderTrigger]);

  const activeJobs = useMemo(() => {
    if (!mapRef.current) return [];
    return jobs.map((j) => {
      const point = mapRef.current.latLngToContainerPoint([
        j.latitude,
        j.longitude,
      ]);
      return { ...j, x: point.x, y: point.y };
    });
  }, [jobs, renderTrigger]);

  const routePath = useMemo(() => {
    if (!selectedId || !mapRef.current) return null;
    const centerPoint = mapRef.current.latLngToContainerPoint([
      TURKEY_CENTER.lat,
      TURKEY_CENTER.lng,
    ]);
    if (userRole === 'SEEKER') {
      const target = activeProviders.find((p) => p.data.id === selectedId);
      if (!target) return null;
      return {
        x1: target.x,
        y1: target.y,
        x2: centerPoint.x,
        y2: centerPoint.y,
        color: '#0d9488',
      };
    }
    return null;
  }, [selectedId, activeProviders, renderTrigger]);

  return (
    <div className="absolute inset-0 w-full h-full bg-gray-200 overflow-hidden">
      <div id="map" ref={mapContainerRef} className="w-full h-full z-0" />
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {routePath && (
          <svg className="absolute inset-0 w-full h-full">
            <line
              x1={routePath.x1}
              y1={routePath.y1}
              x2={routePath.x2}
              y2={routePath.y2}
              stroke={routePath.color}
              strokeWidth="4"
              strokeDasharray="8,8"
              className="animate-dash-flow"
            />
          </svg>
        )}
        {/* User Pulse */}
        {(() => {
          if (!mapRef.current) return null;
          const pt = mapRef.current.latLngToContainerPoint([
            TURKEY_CENTER.lat,
            TURKEY_CENTER.lng,
          ]);
          return (
            <div
              className="absolute"
              style={{ transform: `translate(${pt.x}px, ${pt.y}px)` }}
            >
              <div className="relative -translate-x-1/2 -translate-y-1/2">
                <div
                  className={`w-32 h-32 rounded-full border-2 border-teal-500 opacity-20 ${
                    isSearching ? 'radar-animation' : ''
                  } absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`}
                ></div>
                <div className="w-4 h-4 bg-teal-600 rounded-full border-2 border-white shadow-lg relative z-20"></div>
              </div>
            </div>
          );
        })()}
        {userRole === 'SEEKER' &&
          activeProviders.map((p) => (
            <div key={p.data.id} className="pointer-events-auto">
              <ProviderMarker
                provider={p.data}
                x={p.x}
                y={p.y}
                onClick={() => onSelectProvider && onSelectProvider(p.data)}
                isSelected={selectedId === p.data.id}
              />
            </div>
          ))}
        {userRole === 'PROVIDER' &&
          activeJobs.map((j) => (
            <div
              key={j.id}
              className="absolute cursor-pointer pointer-events-auto"
              style={{ left: `${j.x}px`, top: `${j.y}px` }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectJob && onSelectJob(j);
              }}
            >
              <div className="bg-white p-2 rounded-lg shadow-lg border-2 border-indigo-500 -translate-x-1/2 -translate-y-full text-xs font-bold">
                {j.priceOffer}₺
              </div>
            </div>
          ))}
      </div>
      <button
        onClick={() =>
          mapRef.current?.flyTo([TURKEY_CENTER.lat, TURKEY_CENTER.lng], 15)
        }
        className="absolute top-28 right-4 bg-white p-3 rounded-full shadow-xl z-[400] pointer-events-auto"
      >
        <Locate className="w-6 h-6 text-teal-600" />
      </button>
    </div>
  );
};

const BottomSheet: React.FC<{
  children: React.ReactNode;
  isOpen: boolean;
  fullHeight?: boolean;
}> = ({ children, isOpen, fullHeight }) => (
  <div
    className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl transition-transform duration-300 z-30 ${
      isOpen ? 'translate-y-0' : 'translate-y-full'
    } ${fullHeight ? 'h-[85vh]' : 'max-h-[80vh]'}`}
  >
    <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mt-3 mb-4"></div>
    <div className="px-6 pb-8 overflow-y-auto max-h-[calc(80vh-30px)] hide-scrollbar">
      {children}
    </div>
  </div>
);

// --- MAIN APP ---
export default function App() {
  const [appState, setAppState] = useState<
    | 'SPLASH'
    | 'IDLE'
    | 'SELECTING'
    | 'ANALYZING'
    | 'MATCHING'
    | 'CONFIRMED'
    | 'PAYMENT'
    | 'PAYMENT_SUCCESS'
  >('SPLASH');
  const [userRole, setUserRole] = useState<UserRole>('SEEKER');
  const [currentUser, setCurrentUser] = useState<UserProfile>(CURRENT_USER);
  const [selectedCategory, setSelectedCategory] = useState<JobCategory | null>(
    null
  );
  const [jobDescription, setJobDescription] = useState('');
  const [jobAddress, setJobAddress] = useState<Address>({
    city: 'İstanbul',
    district: '',
    fullAddress: '',
  });
  const [jobDate, setJobDate] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(
    null
  );
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [jobAnalysis, setJobAnalysis] = useState<JobRequest | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<any>(null);

  // Splash
  useEffect(() => {
    setTimeout(() => setAppState('IDLE'), 2500);
  }, []);

  // Helpers
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };
  const toggleRole = () => {
    setUserRole((prev) => (prev === 'SEEKER' ? 'PROVIDER' : 'SEEKER'));
    showToast(
      userRole === 'SEEKER'
        ? 'Usta Moduna Geçildi'
        : 'Hizmet Alan Moduna Geçildi'
    );
  };

  // Actions
  const handleJobSubmit = async () => {
    setAppState('ANALYZING');
    const analysis = await mockAnalyzeJob(jobDescription);
    setJobAnalysis({ ...analysis, address: jobAddress, date: jobDate });
    setSelectedCategory(analysis.category);
    setAppState('MATCHING');
  };

  const handleCompleteJob = () => {
    setPaymentDetails({
      duration: 2.5,
      laborCost: (selectedProvider?.hourlyRate || 200) * 2.5,
      serviceFee: 50,
      total: (selectedProvider?.hourlyRate || 200) * 2.5 + 50,
    });
    setAppState('PAYMENT');
  };

  const handleProcessPayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setAppState('PAYMENT_SUCCESS');
      showToast('Ödeme Başarılı');
      setTimeout(() => {
        setAppState('IDLE');
        setSelectedProvider(null);
      }, 4000);
    }, 2000);
  };

  // Render Logic
  if (appState === 'SPLASH')
    return (
      <div className="fixed inset-0 bg-gray-900 z-[1000] flex flex-col items-center justify-center">
        <div className="w-24 h-24 bg-teal-500 rounded-2xl flex items-center justify-center animate-bounce">
          <Zap className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-4xl text-white font-black mt-4">HALLET</h1>
      </div>
    );

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-gray-100 font-sans">
      {toastMessage && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 bg-gray-900/90 text-white px-6 py-3 rounded-full z-[2000] animate-in fade-in slide-in-from-top-5">
          {toastMessage}
        </div>
      )}

      {/* MAP */}
      <MapInterface
        providers={MOCK_PROVIDERS}
        jobs={MOCK_JOBS}
        userRole={userRole}
        selectedId={
          userRole === 'SEEKER'
            ? selectedProvider?.id || null
            : selectedJob?.id || null
        }
        isSearching={appState === 'ANALYZING'}
        onSelectProvider={setSelectedProvider}
        onSelectJob={setSelectedJob}
      />

      {/* HEADER */}
      <div className="absolute top-0 left-0 right-0 z-30 pt-12 px-4 pointer-events-none">
        <div className="flex items-center justify-between pointer-events-auto">
          <button
            onClick={toggleRole}
            className="bg-white/90 p-2 rounded-full shadow-lg border flex items-center gap-2 font-bold text-sm text-gray-800"
          >
            <Users className="w-4 h-4" />{' '}
            {userRole === 'SEEKER' ? 'Hizmet Alan' : 'Usta Modu'}
          </button>
          <div className="flex gap-2">
            <button className="bg-white/90 p-3 rounded-full shadow-lg">
              <Bell className="w-6 h-6" />
            </button>
            <button
              onClick={() => setIsProfileOpen(true)}
              className="bg-white/90 p-1 rounded-full shadow-lg"
            >
              <img
                src={currentUser.avatarUrl}
                className="w-10 h-10 rounded-full"
              />
            </button>
          </div>
        </div>
      </div>

      {/* SEEKER IDLE CTA */}
      {userRole === 'SEEKER' && appState === 'IDLE' && (
        <div className="absolute bottom-0 left-0 right-0 p-4 pb-8 z-30">
          <div className="bg-white rounded-3xl p-4 shadow-2xl space-y-4">
            <p className="text-gray-500 text-sm">
              Yakınlarda{' '}
              <span className="text-teal-600 font-bold">
                {MOCK_PROVIDERS.length} Usta
              </span>{' '}
              aktif
            </p>
            <button
              onClick={() => setAppState('SELECTING')}
              className="w-full bg-teal-600 text-white py-5 rounded-2xl font-black text-xl shadow-lg flex items-center justify-center gap-2"
            >
              <Zap className="w-6 h-6" /> HEMEN HALLET
            </button>
          </div>
        </div>
      )}

      {/* JOB CREATION SHEET */}
      <BottomSheet isOpen={appState === 'SELECTING'} fullHeight>
        <h2 className="text-xl font-bold mb-4">İş Detayları</h2>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {Object.values(JobCategory).map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`p-3 rounded-xl border flex items-center gap-2 ${
                  selectedCategory === c
                    ? 'bg-teal-50 border-teal-500'
                    : 'bg-white'
                }`}
              >
                {CATEGORY_ICONS[c]}{' '}
                <span className="text-xs font-bold">{c}</span>
              </button>
            ))}
          </div>
          <textarea
            className="w-full bg-gray-50 p-4 rounded-xl border"
            placeholder="Ne yapılacak?"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          ></textarea>
          <button
            onClick={handleJobSubmit}
            className="w-full bg-teal-600 text-white py-4 rounded-xl font-bold"
          >
            Ustaları Çağır
          </button>
        </div>
      </BottomSheet>

      {/* LOADING */}
      {appState === 'ANALYZING' && (
        <div className="fixed inset-0 z-50 bg-white/80 flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 text-teal-600 animate-spin" />
          <p className="mt-4 font-bold text-gray-600">Analiz Ediliyor...</p>
        </div>
      )}

      {/* PROVIDER LIST */}
      <BottomSheet
        isOpen={userRole === 'SEEKER' && appState === 'MATCHING'}
        fullHeight
      >
        <h3 className="font-bold text-lg mb-4">Eşleşen Ustalar</h3>
        <div className="space-y-3 pb-20">
          {MOCK_PROVIDERS.map((p) => (
            <div
              key={p.id}
              onClick={() => setSelectedProvider(p)}
              className={`p-4 rounded-2xl border flex gap-4 ${
                selectedProvider?.id === p.id
                  ? 'border-teal-500 bg-teal-50'
                  : 'bg-white'
              }`}
            >
              <img
                src={p.avatarUrl}
                className="w-14 h-14 rounded-full bg-gray-200"
              />
              <div className="flex-1">
                <div className="font-bold">{p.name}</div>
                <div className="text-xs text-gray-500 flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-500" /> {p.rating} •{' '}
                  {p.hourlyRate}₺/sa
                </div>
                {selectedProvider?.id === p.id && (
                  <div className="mt-2 text-xs text-gray-600">{p.about}</div>
                )}
              </div>
            </div>
          ))}
        </div>
        {selectedProvider && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t z-50">
            <button
              onClick={() => {
                setAppState('CONFIRMED');
                showToast('Usta Yola Çıktı!');
              }}
              className="w-full bg-teal-600 text-white py-4 rounded-xl font-bold"
            >
              ÇAĞIR
            </button>
          </div>
        )}
      </BottomSheet>

      {/* CONFIRMED SCREEN */}
      {appState === 'CONFIRMED' && (
        <div className="fixed inset-0 z-50 bg-teal-600 flex flex-col items-center justify-center text-white px-6 text-center">
          <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 shadow-2xl animate-bounce">
            <CheckCircle className="w-16 h-16 text-teal-600" />
          </div>
          <h2 className="text-4xl font-black mb-2">USTA GELİYOR!</h2>
          <p className="text-teal-100 mb-8">
            {selectedProvider?.name} yola çıktı.
          </p>
          <div className="flex gap-4 w-full max-w-xs">
            <button className="flex-1 bg-white/20 backdrop-blur-sm p-4 rounded-xl flex items-center justify-center hover:bg-white/30">
              <Phone className="w-6 h-6 text-white" />
            </button>
            <button className="flex-1 bg-white/20 backdrop-blur-sm p-4 rounded-xl flex items-center justify-center hover:bg-white/30">
              <Mail className="w-6 h-6 text-white" />
            </button>
          </div>
          <button
            onClick={handleCompleteJob}
            className="w-full max-w-xs bg-white text-teal-600 py-4 rounded-xl font-black mt-8"
          >
            İŞİ TAMAMLA & ÖDE
          </button>
        </div>
      )}

      {/* PAYMENT SHEET */}
      <BottomSheet isOpen={appState === 'PAYMENT'}>
        <h2 className="text-2xl font-black text-center mb-6">Ödeme</h2>
        <div className="bg-gray-50 p-6 rounded-2xl border-2 border-dashed mb-6 text-center">
          <div className="text-3xl font-black text-teal-600">
            {paymentDetails?.total.toFixed(2)} ₺
          </div>
        </div>
        <button
          onClick={handleProcessPayment}
          className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold"
        >
          {isProcessingPayment ? 'İşleniyor...' : 'Ödemeyi Onayla'}
        </button>
      </BottomSheet>

      {/* PROFILE SHEET */}
      <BottomSheet isOpen={isProfileOpen} fullHeight>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Profil</h2>
          <button onClick={() => setIsProfileOpen(false)}>
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="text-center mb-8">
          <img
            src={currentUser.avatarUrl}
            className="w-24 h-24 rounded-full mx-auto mb-4"
          />
          <h3 className="text-xl font-bold">{currentUser.name}</h3>
          <p className="text-gray-500">{currentUser.email}</p>
        </div>
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-xl">
            <div className="text-xs text-gray-500 font-bold uppercase">
              Adres
            </div>
            {currentUser.address}
          </div>
          {userRole === 'PROVIDER' && (
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-indigo-50 p-3 rounded-xl text-center">
                <div className="font-bold text-lg">{currentUser.rating}</div>
                <div className="text-xs">Puan</div>
              </div>
              <div className="bg-indigo-50 p-3 rounded-xl text-center">
                <div className="font-bold text-lg">{currentUser.earnings}₺</div>
                <div className="text-xs">Kazanç</div>
              </div>
            </div>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
