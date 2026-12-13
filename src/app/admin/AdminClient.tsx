'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import styles from './admin.module.css';
import ThemeToggle from '@/components/ui/ThemeToggle';
import type {
  AdminRole,
  AdminUserRecord,
  DonationRecord,
  ExpenseCategory,
  ExpenseRecord,
  FoodListingRecord,
  FoodStatus,
  PaymentMethod,
  StatsRecord,
  VolunteerRecord,
  VolunteerStatus,
} from '@/types';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Heart,
  ImagePlus,
  IndianRupee,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Utensils,
  X,
} from 'lucide-react';

type AdminTab = 'overview' | 'expenses' | 'donations' | 'food' | 'volunteers' | 'admins';

interface DemoHint {
  email: string;
  defaultPasswordActive: boolean;
}

interface ConfirmState {
  title: string;
  message: string;
  onConfirm: () => Promise<void>;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Meals',
  'Community Kitchen',
  'Groceries',
  'Logistics',
  'Packaging',
];

export default function AdminPanel() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminRole, setAdminRole] = useState<AdminRole>('admin');
  const [demoHint, setDemoHint] = useState<DemoHint | null>(null);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [stats, setStats] = useState<StatsRecord | null>(null);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [foodListings, setFoodListings] = useState<FoodListingRecord[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerRecord[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  const [newAdminForm, setNewAdminForm] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [adminInviteBanner, setAdminInviteBanner] = useState<{
    email: string;
    sent: boolean;
    reason?: string;
    previewText: string;
  } | null>(null);
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmModal, setConfirmModal] = useState<ConfirmState | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [foodFilter, setFoodFilter] = useState<'all' | 'pending' | 'verified'>('all');
  const [volFilter, setVolFilter] = useState<'all' | VolunteerStatus>('all');

  // Expense Form State (Add / Edit)
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [expenseForm, setExpenseForm] = useState({
    purpose: '',
    category: 'Meals' as ExpenseCategory,
    amount: '',
    peopleServed: '',
    location: '',
    proofImage: '',
    date: new Date().toISOString().slice(0, 10),
  });
  const [uploadingProof, setUploadingProof] = useState(false);

  // Manual Donation Form State
  const [manualDonation, setManualDonation] = useState({
    name: '',
    amount: '',
    city: '',
    paymentMethod: 'Cash' as PaymentMethod,
    message: '',
  });

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.overscrollBehavior = 'none';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      html.style.overflow = '';
      body.style.overflow = '';
      body.style.position = '';
      body.style.top = '';
      body.style.left = '';
      body.style.right = '';
      body.style.overscrollBehavior = '';
      html.style.scrollBehavior = 'auto';
      window.scrollTo(0, scrollY);
      html.style.scrollBehavior = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileNavOpen]);

  const loadDashboardData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [stRes, expRes, donRes, foodRes, volRes, admRes] = await Promise.all([
        axios.get<StatsRecord>('/api/stats'),
        axios.get<{ expenses: ExpenseRecord[] }>('/api/expenses'),
        axios.get<{ donations: DonationRecord[] }>('/api/donations?limit=200'),
        axios.get<{ listings: FoodListingRecord[] }>('/api/food?all=true'),
        axios.get<{ volunteers: VolunteerRecord[] }>('/api/volunteers'),
        axios.get<{ admins: AdminUserRecord[] }>('/api/admin/users'),
      ]);
      setStats(stRes.data);
      setExpenses(expRes.data.expenses || []);
      setDonations(donRes.data.donations || []);
      setFoodListings(foodRes.data.listings || []);
      setVolunteers(volRes.data.volunteers || []);
      setAdminUsers(admRes.data.admins || []);
    } catch (err) {
      console.error('Admin load error:', err);
      showToast('error', 'Failed to refresh admin data.');
    } finally {
      setDataLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      try {
        const res = await axios.get<{
          authenticated: boolean;
          email: string | null;
          role: AdminRole | null;
          demoHint: DemoHint | null;
        }>('/api/admin/auth');
        if (!active) return;
        setAuthenticated(res.data.authenticated);
        setAdminEmail(res.data.email || '');
        setAdminRole(res.data.role || 'admin');
        setDemoHint(res.data.demoHint);
        setAuthChecked(true);
        if (res.data.authenticated) {
          await loadDashboardData();
        }
      } catch {
        if (active) setAuthChecked(true);
      }
    };
    initAuth();
    return () => {
      active = false;
    };
  }, [loadDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await axios.post<{
        success: boolean;
        email: string;
        role: AdminRole;
      }>('/api/admin/auth', loginForm);
      if (res.data.success) {
        setAuthenticated(true);
        setAdminEmail(res.data.email);
        setAdminRole(res.data.role || 'admin');
        await loadDashboardData();
      }
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : undefined;
      setLoginError(msg || 'Invalid email or passcode.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await axios.delete('/api/admin/auth');
    setAuthenticated(false);
    setAdminEmail('');
    setLoginForm({ email: '', password: '' });
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProof(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await axios.post<{ success: boolean; url: string }>('/api/upload', fd);
      if (res.data.success) {
        setExpenseForm((prev) => ({ ...prev, proofImage: res.data.url }));
        showToast('success', 'Proof photo uploaded and attached.');
      }
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : undefined;
      showToast('error', msg || 'Image upload failed.');
    } finally {
      setUploadingProof(false);
    }
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingExpenseId) {
        await axios.patch('/api/expenses', {
          id: editingExpenseId,
          ...expenseForm,
          amount: Number(expenseForm.amount),
          peopleServed: Number(expenseForm.peopleServed),
        });
        showToast('success', 'Expense log updated.');
      } else {
        await axios.post('/api/expenses', {
          ...expenseForm,
          amount: Number(expenseForm.amount),
          peopleServed: Number(expenseForm.peopleServed),
        });
        showToast('success', 'Expense logged to transparency ledger.');
      }
      setEditingExpenseId(null);
      setExpenseForm({
        purpose: '',
        category: 'Meals',
        amount: '',
        peopleServed: '',
        location: '',
        proofImage: '',
        date: new Date().toISOString().slice(0, 10),
      });
      await loadDashboardData();
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : undefined;
      showToast('error', msg || 'Error saving expense.');
    }
  };

  const startEditExpense = (exp: ExpenseRecord) => {
    setEditingExpenseId(exp._id);
    setExpenseForm({
      purpose: exp.purpose,
      category: exp.category || 'Meals',
      amount: String(exp.amount),
      peopleServed: String(exp.peopleServed),
      location: exp.location,
      proofImage: exp.proofImage || '',
      date: exp.date.slice(0, 10),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddManualDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/donations', {
        name: manualDonation.name,
        amount: Number(manualDonation.amount),
        city: manualDonation.city,
        paymentMethod: manualDonation.paymentMethod,
        message: manualDonation.message,
        isAnonymous: false,
      });
      setManualDonation({
        name: '',
        amount: '',
        city: '',
        paymentMethod: 'Cash',
        message: '',
      });
      showToast('success', 'Offline/manual donation recorded.');
      await loadDashboardData();
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : undefined;
      showToast('error', msg || 'Failed to add donation.');
    }
  };

  const exportDonationsCsv = () => {
    const header = ['ReceiptID', 'DonorName', 'AmountINR', 'City', 'Method', 'Date'];
    const rows = donations.map((d) => [
      d._id,
      `"${d.name.replace(/"/g, '""')}"`,
      d.amount,
      `"${d.city.replace(/"/g, '""')}"`,
      d.paymentMethod || 'UPI',
      new Date(d.createdAt).toISOString(),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `social-worker-jankalyan-garhwa-donations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleVerifyFood = async (id: string, isVerified: boolean) => {
    try {
      await axios.patch('/api/food', { id, isVerified });
      showToast(
        'success',
        isVerified ? 'Food listing verified and published!' : 'Listing moved to pending.'
      );
      await loadDashboardData();
    } catch {
      showToast('error', 'Error updating listing verification.');
    }
  };

  const handleFoodStatusChange = async (id: string, status: FoodStatus) => {
    try {
      await axios.patch('/api/food', { id, status });
      showToast('success', `Listing marked as ${status}.`);
      await loadDashboardData();
    } catch {
      showToast('error', 'Failed to update food status.');
    }
  };

  const handleVolunteerStatus = async (id: string, status: VolunteerStatus) => {
    try {
      await axios.patch('/api/volunteers', { id, status });
      showToast('success', `Volunteer status updated to ${status}.`);
      await loadDashboardData();
    } catch {
      showToast('error', 'Failed to update volunteer.');
    }
  };

  const generateTempPasscode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#';
    let out = 'JK#';
    for (let i = 0; i < 8; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    setNewAdminForm((prev) => ({ ...prev, password: out }));
  };

  const handleCreateAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingAdmin(true);
    setAdminInviteBanner(null);
    try {
      const res = await axios.post<{
        success: boolean;
        admin: AdminUserRecord;
        emailResult: { sent: boolean; reason?: string; previewText: string };
      }>('/api/admin/users', newAdminForm);

      if (res.data.success) {
        setAdminInviteBanner({
          email: res.data.admin.email,
          sent: res.data.emailResult.sent,
          reason: res.data.emailResult.reason,
          previewText: res.data.emailResult.previewText,
        });
        showToast(
          'success',
          res.data.emailResult.sent
            ? `Admin created & access email sent to ${res.data.admin.email}!`
            : `Admin ${res.data.admin.email} created! Copy or send credentials below.`
        );
        setNewAdminForm({ name: '', email: '', password: '' });
        await loadDashboardData();
      }
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : undefined;
      showToast('error', msg || 'Failed to add admin user.');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleToggleAdminActive = async (admin: AdminUserRecord) => {
    try {
      await axios.patch('/api/admin/users', {
        id: admin._id,
        isActive: !admin.isActive,
      });
      showToast(
        'success',
        `${admin.email} ${admin.isActive ? 'disabled' : 'activated'}.`
      );
      await loadDashboardData();
    } catch (err) {
      const msg = axios.isAxiosError(err)
        ? (err.response?.data as { error?: string } | undefined)?.error
        : undefined;
      showToast('error', msg || 'Failed to update admin status.');
    }
  };

  const runConfirmedAction = async () => {
    if (!confirmModal) return;
    setConfirmBusy(true);
    try {
      await confirmModal.onConfirm();
      setConfirmModal(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  const filteredFood = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return foodListings.filter((item) => {
      if (foodFilter === 'pending' && item.isVerified) return false;
      if (foodFilter === 'verified' && !item.isVerified) return false;
      if (q) {
        const hay = `${item.donorName} ${item.description} ${item.location.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [foodListings, foodFilter, searchQuery]);

  const filteredVolunteers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return volunteers.filter((v) => {
      if (volFilter !== 'all' && v.status !== volFilter) return false;
      if (q) {
        const hay = `${v.name} ${v.city} ${v.phone} ${v.email || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [volunteers, volFilter, searchQuery]);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return donations;
    return donations.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        (d.paymentMethod || '').toLowerCase().includes(q)
    );
  }, [donations, searchQuery]);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return expenses;
    return expenses.filter(
      (e) =>
        e.purpose.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        (e.category || '').toLowerCase().includes(q)
    );
  }, [expenses, searchQuery]);

  if (!authChecked) {
    return (
      <div className={styles.loginShell}>
        <div className={styles.loginCard}>
          <p>Checking admin session...</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className={styles.loginShell}>
        <div className={styles.loginCard}>
          <div className={styles.loginTopRow}>
            <div className={styles.loginBadge}>
              <Lock size={16} /> Secure Admin Portal
            </div>
            <ThemeToggle variant="compact" />
          </div>
          <h1>Social Worker Jankalyan Foundation Garhwa</h1>
          <p className={styles.loginSub}>
            Admin Portal — sign in to verify surplus food listings, log distribution
            proofs, and manage volunteers &amp; donors.
          </p>

          {loginError && (
            <div className={styles.errorBanner} role="alert">
              <AlertCircle size={16} />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className={styles.loginForm}>
            <div className={styles.field}>
              <label htmlFor="admin-email">Admin Email</label>
              <input
                id="admin-email"
                type="email"
                required
                placeholder="anilarangi6@gmail.com"
                value={loginForm.email}
                onChange={(e) =>
                  setLoginForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="admin-pass">Passcode</label>
              <input
                id="admin-pass"
                type="password"
                required
                placeholder="Enter admin passcode"
                value={loginForm.password}
                onChange={(e) =>
                  setLoginForm((prev) => ({ ...prev, password: e.target.value }))
                }
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loginLoading}>
              {loginLoading ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          {demoHint?.defaultPasswordActive && (
            <div className={styles.demoBox}>
              <p>
                <strong>Local Demo Credentials:</strong> <code>{demoHint.email}</code> /{' '}
                <code>[Configured in .env]</code>
              </p>
              <button
                type="button"
                className={styles.quickFillBtn}
                onClick={() =>
                  setLoginForm({ email: demoHint.email, password: '' })
                }
              >
                Auto-fill Credentials
              </button>
            </div>
          )}

          <Link href="/" className={styles.backHomeLink}>
            <ArrowLeft size={15} /> Return to Public Website
          </Link>
        </div>
      </div>
    );
  }

  const pendingFoodCount = foodListings.filter((f) => !f.isVerified).length;
  const pendingVolCount = volunteers.filter((v) => v.status === 'Pending').length;

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSearchQuery('');
    setMobileNavOpen(false);
  };

  return (
    <div className={styles.adminLayout}>
      {/* Mobile Header */}
      <header className={styles.mobileHeader}>
        <button
          type="button"
          className={styles.hamburgerBtn}
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open admin menu"
        >
          <Menu size={20} />
        </button>
        <div className={styles.mobileTitleWrap}>
          <strong>Jankalyan Foundation Garhwa</strong>
          <span>{activeTab.toUpperCase()}</span>
        </div>
        <div className={styles.mobileRightActions}>
          <ThemeToggle variant="compact" />
          <Link href="/" className={styles.mobileSiteBtn} title="View Public Site">
            <ExternalLink size={17} />
          </Link>
        </div>
      </header>

      {/* Mobile Quick Tabs Bar */}
      <div className={styles.mobileQuickBar} role="tablist" aria-label="Quick Admin Tabs">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'expenses', label: 'Expenses' },
            { id: 'donations', label: 'Donors' },
            { id: 'food', label: `Food${pendingFoodCount > 0 ? ` (${pendingFoodCount})` : ''}` },
            { id: 'volunteers', label: `Volunteers${pendingVolCount > 0 ? ` (${pendingVolCount})` : ''}` },
            { id: 'admins', label: 'Admins' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => selectTab(tab.id)}
            className={`${styles.mobileQuickTab} ${
              activeTab === tab.id ? styles.mobileQuickTabActive : ''
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mobileNavOpen && (
        <div
          className={styles.mobileBackdrop}
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ''}`}
      >
        <div className={styles.sidebarTop}>
          <div className={styles.adminInfo}>
            <div className={styles.brandRow}>
              <div className={styles.brandIcon}>
                <Heart size={18} fill="var(--primary)" color="var(--primary)" />
              </div>
              <div>
                <h2>Social Worker Jankalyan Foundation Garhwa</h2>
                <p>{adminEmail}</p>
                <span className={styles.rolePill}>
                  {adminRole === 'super_admin' ? 'Super Admin' : 'Admin'}
                </span>
              </div>
            </div>
            <button
              type="button"
              className={styles.closeDrawerBtn}
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className={styles.sideNav} aria-label="Admin sections">
            <button
              type="button"
              className={activeTab === 'overview' ? styles.active : ''}
              onClick={() => selectTab('overview')}
            >
              <LayoutDashboard size={18} />
              <span>Overview</span>
            </button>
            <button
              type="button"
              className={activeTab === 'expenses' ? styles.active : ''}
              onClick={() => selectTab('expenses')}
            >
              <ShieldCheck size={18} />
              <span>Financial Logs</span>
            </button>
            <button
              type="button"
              className={activeTab === 'donations' ? styles.active : ''}
              onClick={() => selectTab('donations')}
            >
              <IndianRupee size={18} />
              <span>Donors ({donations.length})</span>
            </button>
            <button
              type="button"
              className={activeTab === 'food' ? styles.active : ''}
              onClick={() => selectTab('food')}
            >
              <Utensils size={18} />
              <span>Food Listings</span>
              {pendingFoodCount > 0 && (
                <span className={styles.navBadge}>{pendingFoodCount}</span>
              )}
            </button>
            <button
              type="button"
              className={activeTab === 'volunteers' ? styles.active : ''}
              onClick={() => selectTab('volunteers')}
            >
              <Users size={18} />
              <span>Volunteers</span>
              {pendingVolCount > 0 && (
                <span className={styles.navBadge}>{pendingVolCount}</span>
              )}
            </button>
            <button
              type="button"
              className={activeTab === 'admins' ? styles.active : ''}
              onClick={() => selectTab('admins')}
            >
              <KeyRound size={18} />
              <span>Admins ({adminUsers.length})</span>
            </button>
          </nav>
        </div>

        <div className={styles.sidebarFooter}>
          <div className={styles.sidebarThemeRow}>
            <span>Theme Mode</span>
            <ThemeToggle variant="compact" />
          </div>
          <Link href="/" className={styles.viewSiteBtn}>
            <ExternalLink size={15} /> View Public Website
          </Link>
          <button type="button" onClick={handleLogout} className={styles.logoutBtn}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <main className={styles.mainContent}>
        {toast && (
          <div
            className={`${styles.toast} ${
              toast.type === 'error' ? styles.toastError : styles.toastSuccess
            }`}
            role="status"
          >
            {toast.type === 'error' ? (
              <AlertCircle size={17} />
            ) : (
              <CheckCircle2 size={17} />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className={styles.tabContent}>
            <header className={styles.contentHeader}>
              <div>
                <h1>Dashboard Overview</h1>
                <p className={styles.subtext}>
                  Live operational snapshot across donations, drives, food pickups, and
                  volunteers.
                </p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={loadDashboardData}
                disabled={dataLoading}
              >
                {dataLoading ? 'Refreshing...' : 'Refresh Stats'}
              </button>
            </header>

            <div className={styles.kpiGrid}>
              <div className={styles.kpiCard}>
                <span>Total Raised</span>
                <strong>₹{(stats?.totalDonations || 0).toLocaleString('en-IN')}</strong>
                <small>{stats?.donorCount || 0} contributions</small>
              </div>
              <div className={styles.kpiCard}>
                <span>Total Spent</span>
                <strong>₹{(stats?.totalExpenses || 0).toLocaleString('en-IN')}</strong>
                <small>{expenses.length} logged drives</small>
              </div>
              <div className={styles.kpiCard}>
                <span>Trust Balance</span>
                <strong className={styles.pos}>
                  ₹{(stats?.balance || 0).toLocaleString('en-IN')}
                </strong>
                <small>Ready for upcoming drives</small>
              </div>
              <div className={styles.kpiCard}>
                <span>Meals Served</span>
                <strong>{(stats?.mealsServed || 0).toLocaleString('en-IN')}</strong>
                <small>Across {stats?.citiesCovered || 0} cities</small>
              </div>
              <div className={styles.kpiCard}>
                <span>Pending Food Reviews</span>
                <strong className={pendingFoodCount > 0 ? styles.warnText : ''}>
                  {pendingFoodCount}
                </strong>
                <small>{stats?.activeFoodListings || 0} live pickups</small>
              </div>
              <div className={styles.kpiCard}>
                <span>Volunteers</span>
                <strong>{stats?.activeVolunteers || 0} Active</strong>
                <small>{pendingVolCount} pending onboarding</small>
              </div>
            </div>

            <div className={styles.quickActionGrid}>
              <button
                type="button"
                className={styles.quickActionCard}
                onClick={() => selectTab('food')}
              >
                <Utensils size={22} color="var(--primary-hover)" />
                <div>
                  <h4>Review Surplus Food ({pendingFoodCount} pending)</h4>
                  <p>Verify donor numbers &amp; publish food pickups to citizens</p>
                </div>
              </button>
              <button
                type="button"
                className={styles.quickActionCard}
                onClick={() => selectTab('expenses')}
              >
                <Plus size={22} color="var(--accent)" />
                <div>
                  <h4>Log Meal Drive Expense</h4>
                  <p>Attach distribution photo proof &amp; people served count</p>
                </div>
              </button>
              <button
                type="button"
                className={styles.quickActionCard}
                onClick={() => selectTab('volunteers')}
              >
                <Users size={22} color="#2563eb" />
                <div>
                  <h4>Approve Volunteers ({pendingVolCount} pending)</h4>
                  <p>Activate local city volunteers for rapid pickup drives</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* EXPENSES TAB */}
        {activeTab === 'expenses' && (
          <div className={styles.tabContent}>
            <header className={styles.contentHeader}>
              <div>
                <h1>Financial Logs &amp; Proofs</h1>
                <p className={styles.subtext}>
                  Every logged expense immediately updates the public Transparency
                  Dashboard.
                </p>
              </div>
              <div className={styles.summaryStats}>
                <div className={styles.miniStat}>
                  <span>Available Balance</span>
                  <strong>₹{(stats?.balance || 0).toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </header>

            <form className={styles.cardForm} onSubmit={handleSaveExpense}>
              <div className={styles.formHeaderRow}>
                <h3>
                  <Plus size={18} />{' '}
                  {editingExpenseId ? 'Edit Expense Log' : 'Log New Distribution Expense'}
                </h3>
                {editingExpenseId && (
                  <button
                    type="button"
                    className={styles.cancelEditBtn}
                    onClick={() => {
                      setEditingExpenseId(null);
                      setExpenseForm({
                        purpose: '',
                        category: 'Meals',
                        amount: '',
                        peopleServed: '',
                        location: '',
                        proofImage: '',
                        date: new Date().toISOString().slice(0, 10),
                      });
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className={styles.formGrid}>
                <input
                  type="text"
                  placeholder="Purpose (e.g. 200 Meal Thalis near Hospital)"
                  required
                  value={expenseForm.purpose}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, purpose: e.target.value })
                  }
                />
                <select
                  value={expenseForm.category}
                  onChange={(e) =>
                    setExpenseForm({
                      ...expenseForm,
                      category: e.target.value as ExpenseCategory,
                    })
                  }
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  placeholder="Amount (₹)"
                  required
                  value={expenseForm.amount}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, amount: e.target.value })
                  }
                />
                <input
                  type="number"
                  min={0}
                  placeholder="People Served"
                  required
                  value={expenseForm.peopleServed}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, peopleServed: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Location / City"
                  required
                  value={expenseForm.location}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, location: e.target.value })
                  }
                />
                <input
                  type="date"
                  value={expenseForm.date}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, date: e.target.value })
                  }
                />
              </div>

              <div className={styles.proofRow}>
                <input
                  type="text"
                  placeholder="Proof Image URL (optional or upload below)"
                  value={expenseForm.proofImage}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, proofImage: e.target.value })
                  }
                />
                <label className={styles.uploadLabel}>
                  <ImagePlus size={16} />
                  <span>{uploadingProof ? 'Uploading...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleProofUpload}
                    hidden
                  />
                </label>
              </div>

              {expenseForm.proofImage && (
                <div className={styles.previewWrap}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={expenseForm.proofImage}
                    alt="Proof preview"
                    className={styles.previewThumb}
                  />
                  <span>Attached proof ready</span>
                </div>
              )}

              <button type="submit" className="btn-primary">
                {editingExpenseId ? 'Save Expense Changes' : 'Publish Expense Log'}
              </button>
            </form>

            <div className={styles.toolbar}>
              <div className={styles.searchBox}>
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search expenses by purpose, category, or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Purpose &amp; Category</th>
                    <th>Amount</th>
                    <th>Served</th>
                    <th>Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className={styles.emptyCell}>
                        No expense logs match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map((exp) => (
                      <tr key={exp._id}>
                        <td data-label="Date">{new Date(exp.date).toLocaleDateString('en-IN')}</td>
                        <td data-label="Purpose">
                          <div className={styles.primaryCell}>{exp.purpose}</div>
                          <span className={styles.subBadge}>
                            {exp.category || 'Meals'}
                          </span>
                        </td>
                        <td data-label="Amount" className={styles.neg}>
                          -₹{exp.amount.toLocaleString('en-IN')}
                        </td>
                        <td data-label="Served">{exp.peopleServed}</td>
                        <td data-label="Location">{exp.location}</td>
                        <td data-label="Actions">
                          <div className={styles.actions}>
                            <button
                              type="button"
                              onClick={() => startEditExpense(exp)}
                              className={styles.iconBtn}
                              title="Edit Expense"
                            >
                              <Edit3 size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmModal({
                                  title: 'Delete Expense Log',
                                  message: `Delete "${exp.purpose}" (₹${exp.amount})?`,
                                  onConfirm: async () => {
                                    await axios.delete(`/api/expenses?id=${exp._id}`);
                                    showToast('success', 'Expense log deleted.');
                                    await loadDashboardData();
                                  },
                                })
                              }
                              className={styles.deleteBtn}
                              title="Delete Expense"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DONATIONS TAB */}
        {activeTab === 'donations' && (
          <div className={styles.tabContent}>
            <header className={styles.contentHeader}>
              <div>
                <h1>Donors Management</h1>
                <p className={styles.subtext}>
                  Track online contributions, add offline/cash receipts, or export CSV.
                </p>
              </div>
              <button
                type="button"
                onClick={exportDonationsCsv}
                className="btn-secondary"
              >
                <Download size={16} /> Export CSV
              </button>
            </header>

            <form className={styles.cardForm} onSubmit={handleAddManualDonation}>
              <h3>
                <Plus size={18} /> Record Offline / Direct Donation
              </h3>
              <div className={styles.formGrid}>
                <input
                  type="text"
                  placeholder="Donor Name"
                  required
                  value={manualDonation.name}
                  onChange={(e) =>
                    setManualDonation({ ...manualDonation, name: e.target.value })
                  }
                />
                <input
                  type="number"
                  min={10}
                  placeholder="Amount (₹)"
                  required
                  value={manualDonation.amount}
                  onChange={(e) =>
                    setManualDonation({ ...manualDonation, amount: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="City"
                  required
                  value={manualDonation.city}
                  onChange={(e) =>
                    setManualDonation({ ...manualDonation, city: e.target.value })
                  }
                />
                <select
                  value={manualDonation.paymentMethod}
                  onChange={(e) =>
                    setManualDonation({
                      ...manualDonation,
                      paymentMethod: e.target.value as PaymentMethod,
                    })
                  }
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="NetBanking">NetBanking</option>
                  <option value="Card">Card</option>
                </select>
              </div>
              <button type="submit" className="btn-primary">
                Record Donation
              </button>
            </form>

            <div className={styles.toolbar}>
              <div className={styles.searchBox}>
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search donors by name, city, or payment mode..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Donor</th>
                    <th>Amount</th>
                    <th>City</th>
                    <th>Mode</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDonations.length === 0 ? (
                    <tr>
                      <td colSpan={6} className={styles.emptyCell}>
                        No donations match your search.
                      </td>
                    </tr>
                  ) : (
                    filteredDonations.map((don) => (
                      <tr key={don._id}>
                        <td data-label="Donor">
                          <div className={styles.primaryCell}>{don.name}</div>
                          {don.message && (
                            <small className={styles.mutedNote}>{don.message}</small>
                          )}
                        </td>
                        <td data-label="Amount" className={styles.pos}>
                          ₹{don.amount.toLocaleString('en-IN')}
                        </td>
                        <td data-label="City">{don.city}</td>
                        <td data-label="Mode">
                          <span className={styles.subBadge}>
                            {don.paymentMethod || 'UPI'}
                          </span>
                        </td>
                        <td data-label="Date">{new Date(don.createdAt).toLocaleDateString('en-IN')}</td>
                        <td data-label="Actions">
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmModal({
                                title: 'Remove Donation Record',
                                message: `Remove ₹${don.amount} entry from ${don.name}?`,
                                onConfirm: async () => {
                                  await axios.delete(`/api/donations?id=${don._id}`);
                                  showToast('success', 'Donation entry removed.');
                                  await loadDashboardData();
                                },
                              })
                            }
                            className={styles.deleteBtn}
                            title="Delete Donation"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* FOOD LISTINGS TAB */}
        {activeTab === 'food' && (
          <div className={styles.tabContent}>
            <header className={styles.contentHeader}>
              <div>
                <h1>Surplus Food Verification</h1>
                <p className={styles.subtext}>
                  Verify caller authenticity, update pickup status, or remove expired
                  posts.
                </p>
              </div>
            </header>

            <div className={styles.toolbar}>
              <div className={styles.filterPills}>
                {(
                  [
                    { id: 'all', label: `All (${foodListings.length})` },
                    { id: 'pending', label: `Pending (${pendingFoodCount})` },
                    {
                      id: 'verified',
                      label: `Verified (${foodListings.length - pendingFoodCount})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFoodFilter(tab.id)}
                    className={`${styles.filterPill} ${
                      foodFilter === tab.id ? styles.pillActive : ''
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className={styles.searchBox}>
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search donor, dish, or address..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Donor &amp; Contact</th>
                    <th>Food Details</th>
                    <th>Qty</th>
                    <th>Location</th>
                    <th>Verification</th>
                    <th>Pickup Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFood.length === 0 ? (
                    <tr>
                      <td colSpan={7} className={styles.emptyCell}>
                        No food listings found.
                      </td>
                    </tr>
                  ) : (
                    filteredFood.map((item) => (
                      <tr key={item._id}>
                        <td data-label="Donor">
                          <div className={styles.primaryCell}>{item.donorName}</div>
                          <a
                            href={`tel:${item.contactNumber.replace(/\s+/g, '')}`}
                            className={styles.phoneLink}
                          >
                            <Phone size={12} /> {item.contactNumber}
                          </a>
                        </td>
                        <td data-label="Food">
                          <span
                            className={
                              item.foodType === 'Veg'
                                ? styles.tagSuccess
                                : styles.tagWarning
                            }
                          >
                            {item.foodType}
                          </span>
                          <div className={styles.foodDesc}>{item.description}</div>
                        </td>
                        <td data-label="Qty">{item.quantity}</td>
                        <td data-label="Location">
                          <div className={styles.addressCell}>{item.location.address}</div>
                          {item.claimedBy && (
                            <small className={styles.mutedNote}>
                              Claimed by: {item.claimedBy} ({item.claimedContact})
                            </small>
                          )}
                        </td>
                        <td data-label="Verified">
                          <span
                            className={
                              item.isVerified ? styles.tagSuccess : styles.tagPending
                            }
                          >
                            {item.isVerified ? 'Verified' : 'Pending'}
                          </span>
                        </td>
                        <td data-label="Status">
                          <select
                            className={styles.statusSelect}
                            value={item.status}
                            onChange={(e) =>
                              handleFoodStatusChange(
                                item._id,
                                e.target.value as FoodStatus
                              )
                            }
                            aria-label={`Status for ${item.donorName}`}
                          >
                            <option value="Available">Available</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </td>
                        <td data-label="Actions">
                          <div className={styles.actions}>
                            {!item.isVerified ? (
                              <button
                                type="button"
                                onClick={() => handleVerifyFood(item._id, true)}
                                className={styles.verifyBtn}
                              >
                                Verify
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleVerifyFood(item._id, false)}
                                className={styles.secondarySmallBtn}
                              >
                                Unverify
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmModal({
                                  title: 'Delete Food Listing',
                                  message: `Delete listing from "${item.donorName}"?`,
                                  onConfirm: async () => {
                                    await axios.delete(`/api/food?id=${item._id}`);
                                    showToast('success', 'Food listing deleted.');
                                    await loadDashboardData();
                                  },
                                })
                              }
                              className={styles.deleteBtn}
                              title="Delete Listing"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VOLUNTEERS TAB */}
        {activeTab === 'volunteers' && (
          <div className={styles.tabContent}>
            <header className={styles.contentHeader}>
              <div>
                <h1>Volunteers Directory</h1>
                <p className={styles.subtext}>
                  Approve new applicants, manage active city leads, and coordinate drives.
                </p>
              </div>
            </header>

            <div className={styles.toolbar}>
              <div className={styles.filterPills}>
                {(['all', 'Pending', 'Active', 'Paused'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setVolFilter(st)}
                    className={`${styles.filterPill} ${
                      volFilter === st ? styles.pillActive : ''
                    }`}
                  >
                    {st === 'all' ? `All (${volunteers.length})` : st}
                  </button>
                ))}
              </div>

              <div className={styles.searchBox}>
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search volunteers by name, city, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Volunteer</th>
                    <th>Contact</th>
                    <th>City</th>
                    <th>Interest &amp; Availability</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVolunteers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className={styles.emptyCell}>
                        No volunteer records match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredVolunteers.map((vol) => (
                      <tr key={vol._id}>
                        <td data-label="Volunteer">
                          <div className={styles.primaryCell}>{vol.name}</div>
                          <small className={styles.mutedNote}>
                            Joined {new Date(vol.createdAt).toLocaleDateString('en-IN')}
                          </small>
                        </td>
                        <td data-label="Contact">
                          <a
                            href={`tel:${vol.phone.replace(/\s+/g, '')}`}
                            className={styles.phoneLink}
                          >
                            <Phone size={12} /> {vol.phone}
                          </a>
                          {vol.email && (
                            <div className={styles.mutedNote}>{vol.email}</div>
                          )}
                        </td>
                        <td data-label="City">{vol.city}</td>
                        <td data-label="Interest">
                          <span className={styles.subBadge}>{vol.interests}</span>
                          {vol.availability && (
                            <div className={styles.mutedNote}>{vol.availability}</div>
                          )}
                        </td>
                        <td data-label="Status">
                          <span
                            className={
                              vol.status === 'Active'
                                ? styles.tagSuccess
                                : vol.status === 'Pending'
                                ? styles.tagPending
                                : styles.tagWarning
                            }
                          >
                            {vol.status}
                          </span>
                        </td>
                        <td data-label="Actions">
                          <div className={styles.actions}>
                            {vol.status !== 'Active' ? (
                              <button
                                type="button"
                                onClick={() => handleVolunteerStatus(vol._id, 'Active')}
                                className={styles.verifyBtn}
                              >
                                Approve
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleVolunteerStatus(vol._id, 'Paused')}
                                className={styles.secondarySmallBtn}
                              >
                                Pause
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmModal({
                                  title: 'Remove Volunteer',
                                  message: `Remove ${vol.name} from volunteer directory?`,
                                  onConfirm: async () => {
                                    await axios.delete(`/api/volunteers?id=${vol._id}`);
                                    showToast('success', 'Volunteer removed.');
                                    await loadDashboardData();
                                  },
                                })
                              }
                              className={styles.deleteBtn}
                              title="Remove Volunteer"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ADMINS & ACCESS TAB */}
        {activeTab === 'admins' && (
          <div className={styles.tabContent}>
            <header className={styles.contentHeader}>
              <div>
                <h1>Admins &amp; Access Control</h1>
                <p className={styles.subtext}>
                  Grant admin access to team members by email &amp; passcode — sends an
                  automatic &ldquo;You Got Admin Access&rdquo; notification email.
                </p>
              </div>
            </header>

            <form className={styles.cardForm} onSubmit={handleCreateAdminUser}>
              <h3>
                <UserPlus size={18} /> Grant Admin Access to New Member
              </h3>
              <div className={styles.formGrid}>
                <input
                  type="text"
                  placeholder="Admin Full Name"
                  required
                  value={newAdminForm.name}
                  onChange={(e) =>
                    setNewAdminForm({ ...newAdminForm, name: e.target.value })
                  }
                />
                <input
                  type="email"
                  placeholder="Admin Email Address"
                  required
                  value={newAdminForm.email}
                  onChange={(e) =>
                    setNewAdminForm({ ...newAdminForm, email: e.target.value })
                  }
                />
                <div className={styles.passRow}>
                  <input
                    type="text"
                    placeholder="Passcode (min 6 chars)"
                    minLength={6}
                    required
                    value={newAdminForm.password}
                    onChange={(e) =>
                      setNewAdminForm({ ...newAdminForm, password: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    onClick={generateTempPasscode}
                    className={styles.secondarySmallBtn}
                  >
                    Generate
                  </button>
                </div>
              </div>
              <button type="submit" className="btn-primary" disabled={creatingAdmin}>
                <Mail size={16} />{' '}
                {creatingAdmin
                  ? 'Creating Admin & Sending Email...'
                  : 'Add Admin & Send Access Email'}
              </button>
            </form>

            {adminInviteBanner && (
              <div
                className={
                  adminInviteBanner.sent
                    ? styles.inviteSuccessBox
                    : styles.inviteWarnBox
                }
              >
                <div className={styles.inviteHeader}>
                  <strong>
                    {adminInviteBanner.sent
                      ? `Email Sent to ${adminInviteBanner.email}`
                      : `Admin Created for ${adminInviteBanner.email} (Email Fallback)`}
                  </strong>
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.secondarySmallBtn}
                      onClick={() => {
                        navigator.clipboard.writeText(adminInviteBanner.previewText);
                        showToast('success', 'Access message copied to clipboard.');
                      }}
                    >
                      <Copy size={14} /> Copy Message
                    </button>
                    <a
                      className={styles.verifyBtn}
                      href={`mailto:${encodeURIComponent(
                        adminInviteBanner.email
                      )}?subject=${encodeURIComponent(
                        'You Got Admin Access — Social Worker Jankalyan Foundation Garhwa'
                      )}&body=${encodeURIComponent(adminInviteBanner.previewText)}`}
                    >
                      <Mail size={14} /> Send via Mail App
                    </a>
                  </div>
                </div>
                {!adminInviteBanner.sent && adminInviteBanner.reason && (
                  <p className={styles.inviteReason}>{adminInviteBanner.reason}</p>
                )}
                <pre className={styles.invitePreview}>
                  {adminInviteBanner.previewText}
                </pre>
              </div>
            )}

            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Admin</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Added By</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map((adm) => {
                    const isSelf =
                      adm.email.toLowerCase() === adminEmail.toLowerCase();
                    return (
                      <tr key={adm._id}>
                        <td data-label="Admin">
                          <div className={styles.primaryCell}>{adm.name}</div>
                          <div className={styles.mutedNote}>{adm.email}</div>
                        </td>
                        <td data-label="Role">
                          <span
                            className={
                              adm.role === 'super_admin'
                                ? styles.tagSuccess
                                : styles.subBadge
                            }
                          >
                            {adm.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                          </span>
                        </td>
                        <td data-label="Status">
                          <span
                            className={
                              adm.isActive ? styles.tagSuccess : styles.tagWarning
                            }
                          >
                            {adm.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td data-label="Added By">{adm.addedBy || 'system'}</td>
                        <td data-label="Created">{new Date(adm.createdAt).toLocaleDateString('en-IN')}</td>
                        <td data-label="Actions">
                          <div className={styles.actions}>
                            {!isSelf && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleToggleAdminActive(adm)}
                                  className={styles.secondarySmallBtn}
                                >
                                  {adm.isActive ? 'Disable' : 'Activate'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmModal({
                                      title: 'Remove Admin Access',
                                      message: `Revoke and remove admin access for ${adm.email}?`,
                                      onConfirm: async () => {
                                        await axios.delete(
                                          `/api/admin/users?id=${adm._id}`
                                        );
                                        showToast('success', 'Admin access removed.');
                                        await loadDashboardData();
                                      },
                                    })
                                  }
                                  className={styles.deleteBtn}
                                  title="Delete Admin"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </>
                            )}
                            {isSelf && (
                              <span className={styles.subBadge}>Current Session</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Confirmation Modal */}
      {confirmModal && (
        <div
          className={styles.modalBackdrop}
          onClick={() => !confirmBusy && setConfirmModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <h3>{confirmModal.title}</h3>
            <p>{confirmModal.message}</p>
            <div className={styles.modalActions}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmModal(null)}
                disabled={confirmBusy}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.dangerBtn}
                onClick={runConfirmedAction}
                disabled={confirmBusy}
              >
                {confirmBusy ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
