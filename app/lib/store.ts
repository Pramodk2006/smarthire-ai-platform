import { create } from 'zustand';

// Unified Job Application Interface
export interface JobApplication {
  id: string;
  company: string;
  position: string;
  location: string;
  status: 'applied' | 'screening' | 'interview' | 'final-round' | 'offer' | 'rejected' | 'withdrawn';
  appliedDate: string;
  lastUpdate: string;
  salary?: string;
  jobUrl?: string;
  notes?: string;
  nextAction?: string;
  nextActionDate?: string;
}

// Unified User Profile Interface
export interface UserProfile {
  name: string;
  email: string;
  currentRole: string;
  targetRole: string;
  experience: number;
  skills: string[];
  resumeScore: number;
  profilePicture?: string;
}

// Analytics Interface
export interface Analytics {
  totalApplications: number;
  responseRate: number;
  interviewRate: number;
  offerRate: number;
  avgResponseTime: number;
  topCompanies: { name: string; count: number }[];
  statusDistribution: { status: string; count: number; color: string }[];
  monthlyTrends: { month: string; applications: number; interviews: number; offers: number }[];
}

// Store State Interface
interface AppState {
  // User Data
  userProfile: UserProfile;
  
  // Job Applications
  applications: JobApplication[];
  analytics: Analytics | null;
  
  // Loading States
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setUserProfile: (profile: UserProfile) => void;
  setApplications: (apps: JobApplication[]) => void;
  addApplication: (app: Omit<JobApplication, 'id'>) => void;
  updateApplication: (id: string, updates: Partial<JobApplication>) => void;
  deleteApplication: (id: string) => void;
  fetchApplications: () => Promise<void>;
  computeAnalytics: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

// API Configuration
const API_BASE = import.meta.env.DEV ? 'http://localhost:4001' : '';

// Default User Profile
const defaultUserProfile: UserProfile = {
  name: "Alex Thompson",
  email: "alex.thompson@email.com",
  currentRole: "Junior Frontend Developer",
  targetRole: "Senior Full-Stack Developer",
  experience: 2,
  skills: ["React", "JavaScript", "CSS", "HTML", "Git"],
  resumeScore: 78,
  profilePicture: undefined
};

// Analytics Computation Helper
function computeAnalytics(apps: JobApplication[]): Analytics {
  const total = apps.length;
  if (total === 0) {
    return {
      totalApplications: 0,
      responseRate: 0,
      interviewRate: 0,
      offerRate: 0,
      avgResponseTime: 0,
      topCompanies: [],
      statusDistribution: [],
      monthlyTrends: []
    };
  }

  // Calculate rates
  const responded = apps.filter(a => !['applied'].includes(a.status)).length;
  const interviewCount = apps.filter(a => ['screening', 'interview', 'final-round', 'offer'].includes(a.status)).length;
  const offerCount = apps.filter(a => a.status === 'offer').length;

  // Top companies
  const companyCounts: Record<string, number> = {};
  apps.forEach(a => {
    companyCounts[a.company] = (companyCounts[a.company] || 0) + 1;
  });
  const topCompanies = Object.entries(companyCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Status distribution
  const statusNames: Record<string, string> = {
    applied: 'Applied',
    screening: 'Phone Screen',
    interview: 'Interview',
    'final-round': 'Final Round',
    offer: 'Offer',
    rejected: 'Rejected',
    withdrawn: 'Withdrawn'
  };
  
  const statusCounts: Record<string, number> = {};
  apps.forEach(a => {
    const key = statusNames[a.status] || a.status;
    statusCounts[key] = (statusCounts[key] || 0) + 1;
  });
  
  const statusDistribution = Object.entries(statusCounts).map(([status, count], i) => ({
    status,
    count,
    color: ['bg-blue-500', 'bg-yellow-500', 'bg-purple-500', 'bg-orange-500', 'bg-green-500', 'bg-red-500'][i % 6]
  }));

  // Monthly trends
  const monthMap: Record<string, { month: string; applications: number; interviews: number; offers: number }> = {};
  apps.forEach(a => {
    const d = new Date(a.appliedDate);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const monthLabel = d.toLocaleString('default', { month: 'short' }) + ` ${d.getFullYear()}`;
    
    if (!monthMap[key]) monthMap[key] = { month: monthLabel, applications: 0, interviews: 0, offers: 0 };
    monthMap[key].applications += 1;
    if (['interview', 'final-round'].includes(a.status)) monthMap[key].interviews += 1;
    if (a.status === 'offer') monthMap[key].offers += 1;
  });

  const monthlyTrends = Object.values(monthMap).sort((a, b) => 0); // Keep insertion order

  return {
    totalApplications: total,
    responseRate: total ? Math.round((responded / total) * 100) : 0,
    interviewRate: total ? Math.round((interviewCount / total) * 100) : 0,
    offerRate: total ? Math.round((offerCount / total) * 100) : 0,
    avgResponseTime: 5, // Mock average response time in days
    topCompanies,
    statusDistribution,
    monthlyTrends
  };
}

// Create Zustand Store
export const useAppStore = create<AppState>((set, get) => ({
  // Initial State
  userProfile: defaultUserProfile,
  applications: [],
  analytics: null,
  isLoading: false,
  error: null,

  // Actions
  setUserProfile: (profile) => set({ userProfile: profile }),

  setApplications: (apps) => {
    const analytics = computeAnalytics(apps);
    set({ applications: apps, analytics });
  },

  addApplication: async (appData) => {
    const { applications, fetchApplications } = get();
    
    try {
      set({ isLoading: true, error: null });
      
      const response = await fetch(`${API_BASE}/api/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appData)
      });

      if (!response.ok) throw new Error('Failed to add application');
      
      // Refresh applications from server
      await fetchApplications();
      
    } catch (error) {
      console.error('Failed to add application:', error);
      set({ error: 'Failed to add application' });
    } finally {
      set({ isLoading: false });
    }
  },

  updateApplication: async (id, updates) => {
    try {
      set({ isLoading: true, error: null });
      
      const { applications } = get();
      const app = applications.find(a => a.id === id);
      if (!app) throw new Error('Application not found');

      const updatedApp = { ...app, ...updates, lastUpdate: new Date().toISOString().split('T')[0] };
      
      const response = await fetch(`${API_BASE}/api/applications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedApp)
      });

      if (!response.ok) throw new Error('Failed to update application');
      
      // Update local state
      const updatedApps = applications.map(a => a.id === id ? updatedApp : a);
      const analytics = computeAnalytics(updatedApps);
      set({ applications: updatedApps, analytics });
      
    } catch (error) {
      console.error('Failed to update application:', error);
      set({ error: 'Failed to update application' });
    } finally {
      set({ isLoading: false });
    }
  },

  deleteApplication: async (id) => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await fetch(`${API_BASE}/api/applications/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete application');
      
      // Update local state
      const { applications } = get();
      const updatedApps = applications.filter(a => a.id !== id);
      const analytics = computeAnalytics(updatedApps);
      set({ applications: updatedApps, analytics });
      
    } catch (error) {
      console.error('Failed to delete application:', error);
      set({ error: 'Failed to delete application' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchApplications: async () => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await fetch(`${API_BASE}/api/applications`);
      if (!response.ok) throw new Error('Failed to fetch applications');
      
      const data = await response.json();
      const analytics = computeAnalytics(data || []);
      
      set({ 
        applications: data || [], 
        analytics,
        isLoading: false 
      });
      
    } catch (error) {
      console.error('Failed to fetch applications:', error);
      set({ 
        error: 'Failed to fetch applications',
        isLoading: false 
      });
    }
  },

  computeAnalytics: () => {
    const { applications } = get();
    const analytics = computeAnalytics(applications);
    set({ analytics });
  },

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error })
}));