import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, Palette, Tag, LogOut, Globe, Menu, Bell, Search,
  Check, X, Trash2, Pencil, Inbox, DollarSign, Hourglass, CircleCheckBig, Crown,
  GraduationCap, Plus, LoaderCircle, TriangleAlert, ImagePlus, Percent,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  toUiService, toApiServicePayload, toApiUpdatePayload, toApiDiscountPayload,
  CLEAR_DISCOUNT_PAYLOAD, registerDynamicCategories,
} from '../data/services';
import {
  adminGetAllBookings, adminUpdateBookingStatus, adminDeleteBooking,
  adminGetAllServices, adminCreateService, adminUpdateService, adminDeleteService,
  getCategories, adminCreateCategory, getLocations, adminCreateLocation, adminUploadImage,
} from '../api/client';
import { isDiscountActive } from '../components/ServiceCard';

// Backend Booking doc → flat shape the tables below render
const toUiBooking = (doc) => {
  const d = new Date(doc.bookingDate);
  return {
    id: doc._id,
    shortId: doc._id.slice(-6).toUpperCase(),
    customerName: doc.customerDetails?.fullName || 'Unknown',
    phone: doc.customerDetails?.phoneNumber || '—',
    service: doc.serviceProduct?.title || 'Service removed',
    date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    time: d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    status: doc.status,
    price: doc.totalPrice,
    location: doc.location,
  };
};

// ── Stat Card ───────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, sub, color, iconColor }) => (
  <div className={`bg-white rounded-2xl p-6 border border-gray-100 shadow-sm`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
      <Icon className={`w-6 h-6 ${iconColor}`} strokeWidth={1.75} />
    </div>
    <div className="text-2xl font-['Cormorant_Garamond'] font-bold text-[#2C2C2C]">{value}</div>
    <div className="text-sm font-medium text-[#2C2C2C] mt-0.5">{label}</div>
    {sub && <div className="text-xs text-[#2C2C2C]/40 mt-1">{sub}</div>}
  </div>
);

// ── Status Badge ─────────────────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const styles = {
    Pending:   'bg-amber-50  text-amber-600  border-amber-200',
    Confirmed: 'bg-blue-50   text-blue-600   border-blue-200',
    Completed: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    Cancelled: 'bg-red-50    text-red-600    border-red-200',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full border text-xs font-semibold ${styles[status] || 'bg-gray-50 text-gray-500'}`}>
      {status}
    </span>
  );
};

const EMPTY_NEW_SERVICE = {
  title: '', somali: '', desc: '', cat: '', price: '', location: '', img: '',
};

const EMPTY_EDIT_SERVICE = {
  title: '', somali: '', desc: '', cat: '', price: '',
  duration: '', location: '', img: '',
};

// expiryMode: 'datetime' (pick an exact date/time) or 'minutes' (expire N minutes from now)
const EMPTY_DISCOUNT_FORM = { price: '', expiryMode: 'datetime', expiryDatetime: '', expiryMinutes: '' };

// ── Main Admin Dashboard ─────────────────────────────────────────────────────
const AdminDashboard = () => {
  const { logout, user, token } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [bookings, setBookings] = useState([]);
  const [serviceList, setServiceList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [categoryList, setCategoryList] = useState([]);
  const [locationList, setLocationList] = useState([]);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', group: 'beauty' });
  const [savingCategory, setSavingCategory] = useState(false);
  const [showAddLocation, setShowAddLocation] = useState(false);
  const [newLocationName, setNewLocationName] = useState('');
  const [savingLocation, setSavingLocation] = useState(false);

  const [searchBooking, setSearchBooking] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddService, setShowAddService] = useState(false);
  const [newService, setNewService] = useState(EMPTY_NEW_SERVICE);
  const [savingService, setSavingService] = useState(false);
  const [formError, setFormError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_EDIT_SERVICE);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editFormError, setEditFormError] = useState('');
  const [editUploadingImage, setEditUploadingImage] = useState(false);

  const [discountServiceId, setDiscountServiceId] = useState(null);
  const [discountForm, setDiscountForm] = useState(EMPTY_DISCOUNT_FORM);
  const [savingDiscount, setSavingDiscount] = useState(false);
  const [discountFormError, setDiscountFormError] = useState('');

  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  // ── Load real bookings + services from the backend ──────────────────────
  const loadData = () => {
    setLoading(true);
    setLoadError('');
    Promise.all([adminGetAllBookings(token), adminGetAllServices(token)])
      .then(([bookingDocs, serviceDocs]) => {
        setBookings(bookingDocs.map(toUiBooking));
        setServiceList(serviceDocs.map(toUiService));
      })
      .catch(err => setLoadError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (token) loadData(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [token]);

  // ── Load categories + locations (public) so the Add/Edit Service dropdowns
  // reflect whatever the admin has created, without needing a page refresh ──
  const loadTaxonomies = () => {
    Promise.all([getCategories(), getLocations()])
      .then(([cats, locs]) => {
        setCategoryList(cats);
        setLocationList(locs);
        registerDynamicCategories(cats);
      })
      .catch(() => {});
  };
  useEffect(() => { loadTaxonomies(); }, []);

  // Default the Add Service selects to the first available option once loaded
  useEffect(() => {
    if (categoryList.length && !newService.cat) setNewService(s => ({ ...s, cat: categoryList[0].name }));
  }, [categoryList]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (locationList.length && !newService.location) setNewService(s => ({ ...s, location: locationList[0].name }));
  }, [locationList]); // eslint-disable-line react-hooks/exhaustive-deps

  // Booking stats
  const stats = {
    total:     bookings.length,
    pending:   bookings.filter(b => b.status === 'Pending').length,
    confirmed: bookings.filter(b => b.status === 'Confirmed').length,
    revenue:   bookings.filter(b => b.status !== 'Cancelled').reduce((s, b) => s + b.price, 0),
  };

  // ── Booking actions (persist to backend, then sync local state) ─────────
  const updateStatus = async (id, status) => {
    try {
      await adminUpdateBookingStatus(id, status, token);
      setBookings(bs => bs.map(b => b.id === id ? { ...b, status } : b));
      showToast(`Booking marked as ${status}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const removeBooking = async (id) => {
    try {
      await adminDeleteBooking(id, token);
      setBookings(bs => bs.filter(b => b.id !== id));
      showToast('Booking removed', 'error');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // ── Service actions ──────────────────────────────────────────────────────
  const removeService = async (id) => {
    try {
      await adminDeleteService(id, token);
      setServiceList(ss => ss.filter(s => s.id !== id));
      showToast('Service removed', 'error');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const addService = async () => {
    if (!newService.title.trim() || !newService.price || !newService.cat || !newService.location) {
      setFormError('Title, price, category and location are required.');
      return;
    }

    setSavingService(true);
    setFormError('');
    try {
      const created = await adminCreateService(toApiServicePayload(newService), token);
      setServiceList(ss => [toUiService(created), ...ss]);
      setShowAddService(false);
      setNewService({ ...EMPTY_NEW_SERVICE, cat: categoryList[0]?.name || '', location: locationList[0]?.name || '' });
      showToast('Service added successfully!');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSavingService(false);
    }
  };

  // ── Category / Location quick-add ────────────────────────────────────────
  const addCategory = async () => {
    if (!newCategory.name.trim()) return;
    setSavingCategory(true);
    try {
      const created = await adminCreateCategory(newCategory, token);
      setCategoryList(cs => [...cs, created].sort((a, b) => a.name.localeCompare(b.name)));
      registerDynamicCategories([created]);
      setNewCategory({ name: '', group: 'beauty' });
      setShowAddCategory(false);
      showToast('Category added');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingCategory(false);
    }
  };

  const addLocation = async () => {
    if (!newLocationName.trim()) return;
    setSavingLocation(true);
    try {
      const created = await adminCreateLocation({ name: newLocationName }, token);
      setLocationList(ls => [...ls, created].sort((a, b) => a.name.localeCompare(b.name)));
      setNewLocationName('');
      setShowAddLocation(false);
      showToast('Location added');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingLocation(false);
    }
  };

  // ── Image upload (used by both Add Service and Edit Service forms) ──────
  const handleImageUpload = async (file, onDone) => {
    if (!file) return;
    try {
      const url = await adminUploadImage(file, token);
      onDone(url);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // ── Edit Service (title, price, category, location, duration, image) ───
  const openEditService = (s) => {
    setEditingId(s.id);
    setEditFormError('');
    setEditForm({
      title: s.title, somali: s.somali, desc: s.desc, cat: s.cat, price: s.price,
      duration: s.duration ?? '',
      location: s.location, img: s.img,
    });
  };

  const closeEditService = () => { setEditingId(null); setEditFormError(''); };

  const saveEditService = async () => {
    if (!editForm.title.trim() || !editForm.price) {
      setEditFormError('Title and price are required.');
      return;
    }

    setSavingEdit(true);
    setEditFormError('');
    try {
      const updated = await adminUpdateService(editingId, toApiUpdatePayload(editForm), token);
      setServiceList(ss => ss.map(s => s.id === editingId ? toUiService(updated) : s));
      closeEditService();
      showToast('Service updated successfully!');
    } catch (err) {
      setEditFormError(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  // ── Discount (separate flow from the general Edit Service form) ────────
  const discountService = serviceList.find(s => s.id === discountServiceId) || null;

  const openDiscountModal = (s) => {
    setDiscountServiceId(s.id);
    setDiscountFormError('');
    setDiscountForm({
      price: s.discountPrice ?? '',
      expiryMode: 'datetime',
      expiryDatetime: s.expiry ? new Date(s.expiry).toISOString().slice(0, 16) : '',
      expiryMinutes: '',
    });
  };

  const closeDiscountModal = () => { setDiscountServiceId(null); setDiscountFormError(''); };

  const saveDiscount = async () => {
    if (!discountForm.price) {
      setDiscountFormError('Enter a discount price.');
      return;
    }
    if (discountService && Number(discountForm.price) >= Number(discountService.price)) {
      setDiscountFormError('Discount price must be lower than the regular price.');
      return;
    }

    let expiryDate;
    if (discountForm.expiryMode === 'minutes') {
      if (!discountForm.expiryMinutes || Number(discountForm.expiryMinutes) <= 0) {
        setDiscountFormError('Enter how many minutes until the discount expires.');
        return;
      }
      expiryDate = new Date(Date.now() + Number(discountForm.expiryMinutes) * 60000).toISOString();
    } else {
      if (!discountForm.expiryDatetime) {
        setDiscountFormError('Pick an expiry date & time.');
        return;
      }
      expiryDate = new Date(discountForm.expiryDatetime).toISOString();
    }

    setSavingDiscount(true);
    setDiscountFormError('');
    try {
      const updated = await adminUpdateService(
        discountServiceId,
        toApiDiscountPayload({ price: discountForm.price, expiryDate }),
        token
      );
      setServiceList(ss => ss.map(s => s.id === discountServiceId ? toUiService(updated) : s));
      closeDiscountModal();
      showToast('Discount saved');
    } catch (err) {
      setDiscountFormError(err.message);
    } finally {
      setSavingDiscount(false);
    }
  };

  const removeDiscount = async () => {
    setSavingDiscount(true);
    setDiscountFormError('');
    try {
      const updated = await adminUpdateService(discountServiceId, CLEAR_DISCOUNT_PAYLOAD, token);
      setServiceList(ss => ss.map(s => s.id === discountServiceId ? toUiService(updated) : s));
      closeDiscountModal();
      showToast('Discount removed', 'error');
    } catch (err) {
      setDiscountFormError(err.message);
    } finally {
      setSavingDiscount(false);
    }
  };

  // Filtered bookings
  const filteredBookings = bookings.filter(b => {
    const q = searchBooking.toLowerCase();
    const matchSearch = b.customerName.toLowerCase().includes(q) ||
                        b.service.toLowerCase().includes(q) ||
                        b.shortId.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // ── Sidebar ───────────────────────────────────────────────────────────────
  const navItems = [
    { id: 'overview',  label: 'Overview',  icon: LayoutDashboard },
    { id: 'bookings',  label: 'Bookings',  icon: Calendar },
    { id: 'services',  label: 'Services',  icon: Palette },
    { id: 'discounts', label: 'Discounts', icon: Tag },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex font-['Inter',sans-serif]">

      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }} animate={{ width: 260, opacity: 1 }} exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="h-screen sticky top-0 bg-white border-r border-gray-100 flex flex-col overflow-hidden shrink-0"
          >
            {/* Logo */}
            <div className="px-6 py-7 border-b border-gray-100">
              <div className="font-['Cormorant_Garamond'] text-2xl font-bold text-[#2C2C2C] whitespace-nowrap">
                Nuur <span className="text-[#D4A373]">Admin</span>
              </div>
              <div className="text-xs text-[#2C2C2C]/40 mt-1">Beauty Salon Dashboard</div>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-6 space-y-1">
              {navItems.map(item => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer border-none text-left whitespace-nowrap
                      ${activeTab === item.id
                        ? 'bg-[#D4A373] text-white shadow-lg shadow-[#D4A373]/20'
                        : 'text-[#2C2C2C]/50 hover:text-[#2C2C2C] hover:bg-gray-50'
                      }`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2} />
                    <span>{item.label}</span>
                    {item.id === 'bookings' && stats.pending > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{stats.pending}</span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* User + Logout */}
            <div className="px-3 py-5 border-t border-gray-100">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 mb-2">
                <div className="w-8 h-8 rounded-full bg-[#D4A373] flex items-center justify-center text-white font-bold text-sm">
                  {user?.username?.[0]?.toUpperCase() || 'A'}
                </div>
                <div>
                  <div className="text-sm font-medium text-[#2C2C2C]">{user?.username}</div>
                  <div className="text-xs text-[#2C2C2C]/40">Administrator</div>
                </div>
              </div>
              <button onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs text-[#2C2C2C]/40 hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer border-none">
                <LogOut className="w-3.5 h-3.5" strokeWidth={2} /> Sign Out
              </button>
              <a href="/" className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs text-[#2C2C2C]/40 hover:text-[#D4A373] transition-all">
                <Globe className="w-3.5 h-3.5" strokeWidth={2} /> View Customer Site
              </a>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-hidden flex flex-col">

        {/* Topbar */}
        <header className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(s => !s)}
              className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer border-none">
              <Menu className="w-5 h-5 text-[#2C2C2C]/70" strokeWidth={2} />
            </button>
            <div>
              <h1 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#2C2C2C] capitalize">{activeTab}</h1>
              <p className="text-xs text-[#2C2C2C]/40">
                {new Date().toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-dot" /> System Online
            </span>
            <button onClick={() => setActiveTab('bookings')}
              className="relative p-2 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer border-none">
              <Bell className="w-5 h-5 text-[#2C2C2C]/70" strokeWidth={2} />
              {stats.pending > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">{stats.pending}</span>
              )}
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-8">

          {/* Loading / error states for the whole dashboard */}
          {loading && (
            <div className="flex justify-center py-24">
              <LoaderCircle className="w-8 h-8 text-[#D4A373] animate-spin" strokeWidth={2} />
            </div>
          )}
          {!loading && loadError && (
            <div className="flex flex-col items-center gap-3 text-center py-24 text-[#2C2C2C]/60">
              <TriangleAlert className="w-10 h-10 text-red-400" strokeWidth={1.5} />
              <p className="text-sm max-w-sm">Couldn't load dashboard data — {loadError}</p>
              <button onClick={loadData}
                className="px-5 py-2 rounded-xl bg-[#2C2C2C] text-white text-sm font-medium border-none cursor-pointer hover:bg-[#D4A373] transition-all">
                Retry
              </button>
            </div>
          )}

          {!loading && !loadError && (
          <AnimatePresence mode="wait">

            {/* ── OVERVIEW ── */}
            {activeTab === 'overview' && (
              <motion.div key="overview" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                  <StatCard icon={Calendar} iconColor="text-blue-600" label="Total Bookings" value={stats.total} sub="All time" color="bg-blue-50" />
                  <StatCard icon={Hourglass} iconColor="text-amber-600" label="Pending" value={stats.pending} sub="Needs action" color="bg-amber-50" />
                  <StatCard icon={CircleCheckBig} iconColor="text-emerald-600" label="Confirmed" value={stats.confirmed} sub="This month" color="bg-emerald-50" />
                  <StatCard icon={DollarSign} iconColor="text-rose-600" label="Revenue" value={`$${stats.revenue}`} sub="Excl. cancelled" color="bg-rose-50" />
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                    <h3 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#2C2C2C] mb-5">Recent Bookings</h3>
                    <div className="space-y-3">
                      {bookings.length === 0 && <p className="text-sm text-[#2C2C2C]/40">No bookings yet.</p>}
                      {bookings.slice(0, 4).map(b => (
                        <div key={b.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                          <div>
                            <div className="text-sm font-medium text-[#2C2C2C]">{b.customerName}</div>
                            <div className="text-xs text-[#2C2C2C]/40">{b.service} · {b.date}</div>
                          </div>
                          <StatusBadge status={b.status} />
                        </div>
                      ))}
                    </div>
                    <button onClick={() => setActiveTab('bookings')}
                      className="mt-4 text-xs text-[#D4A373] hover:underline cursor-pointer bg-transparent border-none font-medium">
                      View all bookings →
                    </button>
                  </div>

                  <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                    <h3 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#2C2C2C] mb-5">Active Discounts</h3>
                    <div className="space-y-3">
                      {serviceList.filter(s => isDiscountActive(s)).length === 0 && (
                        <p className="text-sm text-[#2C2C2C]/40">No active discounts.</p>
                      )}
                      {serviceList.filter(s => isDiscountActive(s)).map(s => (
                        <div key={s.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                          <div>
                            <div className="text-sm font-medium text-[#2C2C2C]">{s.title}</div>
                            <div className="text-xs text-[#2C2C2C]/40">
                              <span className="line-through">${s.price}</span> → <span className="text-emerald-600 font-semibold">${s.discountPrice}</span>
                            </div>
                          </div>
                          <span className="text-xs bg-red-50 text-red-500 border border-red-100 px-2 py-1 rounded-full">Active</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => setActiveTab('discounts')}
                      className="mt-4 text-xs text-[#D4A373] hover:underline cursor-pointer bg-transparent border-none font-medium">
                      Manage discounts →
                    </button>
                  </div>
                </div>

                {/* Service Breakdown */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <h3 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#2C2C2C] mb-5">Services Overview</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: 'Beauty Services', count: serviceList.filter(s => s.group === 'beauty').length, icon: Palette, color: 'bg-pink-50 text-pink-600' },
                      { label: 'Bridal Rentals',  count: serviceList.filter(s => s.group === 'rental').length, icon: Crown, color: 'bg-amber-50 text-amber-600' },
                      { label: 'Graduation Gowns',count: serviceList.filter(s => s.group === 'graduation').length, icon: GraduationCap, color: 'bg-blue-50 text-blue-600' },
                    ].map(g => (
                      <div key={g.label} className={`rounded-xl p-5 ${g.color.split(' ')[0]}`}>
                        <g.icon className={`w-6 h-6 mb-2 ${g.color.split(' ')[1]}`} strokeWidth={1.75} />
                        <div className={`text-2xl font-['Cormorant_Garamond'] font-bold ${g.color.split(' ')[1]}`}>{g.count}</div>
                        <div className={`text-xs font-medium mt-0.5 ${g.color.split(' ')[1]}`}>{g.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── BOOKINGS ── */}
            {activeTab === 'bookings' && (
              <motion.div key="bookings" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {/* Filters */}
                <div className="flex flex-wrap gap-3 mb-6">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2C2C2C]/30" strokeWidth={2} />
                    <input
                      type="text" placeholder="Search by name, service, or ID..."
                      value={searchBooking} onChange={e => setSearchBooking(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors"
                    />
                  </div>
                  {['all', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map(s => (
                    <button key={s} onClick={() => setStatusFilter(s)}
                      className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all cursor-pointer ${
                        statusFilter === s ? 'bg-[#2C2C2C] text-white border-[#2C2C2C]' : 'bg-white text-[#2C2C2C] border-gray-200 hover:border-[#2C2C2C]'
                      }`}>
                      {s === 'all' ? 'All' : s}
                    </button>
                  ))}
                </div>

                {/* Table */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50">
                          {['ID', 'Customer', 'Service', 'Date & Time', 'Location', 'Price', 'Status', 'Actions'].map(h => (
                            <th key={h} className="px-5 py-4 text-left text-xs font-semibold text-[#2C2C2C]/50 uppercase tracking-wider whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredBookings.map(b => (
                          <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                            <td className="px-5 py-4 text-xs font-mono text-[#D4A373] font-semibold">{b.shortId}</td>
                            <td className="px-5 py-4">
                              <div className="font-medium text-[#2C2C2C]">{b.customerName}</div>
                              <div className="text-xs text-[#2C2C2C]/40">{b.phone}</div>
                            </td>
                            <td className="px-5 py-4 text-[#2C2C2C]/80 whitespace-nowrap">{b.service}</td>
                            <td className="px-5 py-4 text-[#2C2C2C]/70 whitespace-nowrap">
                              <div>{b.date}</div><div className="text-xs text-[#2C2C2C]/40">{b.time}</div>
                            </td>
                            <td className="px-5 py-4 text-[#2C2C2C]/60 whitespace-nowrap">{b.location}</td>
                            <td className="px-5 py-4 font-semibold text-[#2C2C2C]">${b.price}</td>
                            <td className="px-5 py-4"><StatusBadge status={b.status} /></td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-1">
                                {b.status === 'Pending' && (
                                  <>
                                    <button onClick={() => updateStatus(b.id, 'Confirmed')}
                                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-medium hover:bg-emerald-100 transition-colors cursor-pointer border-none">
                                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} /> Accept
                                    </button>
                                    <button onClick={() => updateStatus(b.id, 'Cancelled')}
                                      className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors cursor-pointer border-none">
                                      <X className="w-3.5 h-3.5" strokeWidth={2.5} />
                                    </button>
                                  </>
                                )}
                                {b.status === 'Confirmed' && (
                                  <button onClick={() => updateStatus(b.id, 'Completed')}
                                    className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-medium hover:bg-blue-100 transition-colors cursor-pointer border-none">
                                    Mark Done
                                  </button>
                                )}
                                <button onClick={() => removeBooking(b.id)}
                                  className="p-1.5 rounded-lg bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer border-none">
                                  <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {filteredBookings.length === 0 && (
                      <div className="text-center py-16 text-[#2C2C2C]/30">
                        <Inbox className="w-10 h-10 mx-auto mb-3" strokeWidth={1.5} />
                        <p>No bookings found</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── SERVICES ── */}
            {activeTab === 'services' && (
              <motion.div key="services" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {/* Header */}
                <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                  <div className="text-sm text-[#2C2C2C]/50">{serviceList.length} total services & rentals</div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setShowAddCategory(s => !s)}
                      className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-gray-200 text-[#2C2C2C] rounded-xl text-sm font-medium cursor-pointer hover:border-[#D4A373] transition-all">
                      <Plus className="w-3.5 h-3.5" strokeWidth={2.5} /> New Category
                    </button>
                    <button onClick={() => setShowAddLocation(s => !s)}
                      className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-gray-200 text-[#2C2C2C] rounded-xl text-sm font-medium cursor-pointer hover:border-[#D4A373] transition-all">
                      <Plus className="w-3.5 h-3.5" strokeWidth={2.5} /> New Location
                    </button>
                    <button onClick={() => { setShowAddService(true); setFormError(''); }}
                      className="flex items-center gap-2 px-5 py-2.5 bg-[#2C2C2C] text-white rounded-xl text-sm font-medium border-none cursor-pointer hover:bg-[#D4A373] transition-all">
                      <Plus className="w-4 h-4" strokeWidth={2.5} /> Add Service
                    </button>
                  </div>
                </div>

                {/* Quick-add Category */}
                <AnimatePresence>
                  {showAddCategory && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4 overflow-hidden flex flex-wrap items-end gap-3">
                      <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Category Name</label>
                        <input type="text" value={newCategory.name}
                          onChange={e => setNewCategory(c => ({ ...c, name: e.target.value }))}
                          placeholder="e.g. Eyebrow Threading"
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Group</label>
                        <select value={newCategory.group} onChange={e => setNewCategory(c => ({ ...c, group: e.target.value }))}
                          className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors">
                          <option value="beauty">Beauty Service</option>
                          <option value="rental">Bridal Rental</option>
                          <option value="graduation">Graduation</option>
                        </select>
                      </div>
                      <button onClick={addCategory} disabled={savingCategory}
                        className="px-5 py-2.5 bg-[#2C2C2C] text-white rounded-xl text-sm font-medium border-none cursor-pointer hover:bg-emerald-600 transition-all disabled:opacity-60">
                        {savingCategory ? 'Saving…' : 'Save'}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Quick-add Location */}
                <AnimatePresence>
                  {showAddLocation && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-4 overflow-hidden flex flex-wrap items-end gap-3">
                      <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Location Name</label>
                        <input type="text" value={newLocationName}
                          onChange={e => setNewLocationName(e.target.value)}
                          placeholder="e.g. Airport Road Branch"
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors" />
                      </div>
                      <button onClick={addLocation} disabled={savingLocation}
                        className="px-5 py-2.5 bg-[#2C2C2C] text-white rounded-xl text-sm font-medium border-none cursor-pointer hover:bg-emerald-600 transition-all disabled:opacity-60">
                        {savingLocation ? 'Saving…' : 'Save'}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Add Service Form */}
                <AnimatePresence>
                  {showAddService && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      className="bg-white rounded-2xl border border-[#D4A373]/30 shadow-sm p-6 mb-6 overflow-hidden">
                      <h3 className="font-['Cormorant_Garamond'] text-xl font-semibold mb-5">Add New Service</h3>
                      <div className="grid grid-cols-2 gap-4">
                        {[
                          { label: 'Title (English)', key: 'title', type: 'text' },
                          { label: 'Somali Name', key: 'somali', type: 'text' },
                          { label: 'Price ($)', key: 'price', type: 'number' },
                        ].map(f => (
                          <div key={f.key}>
                            <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">{f.label}</label>
                            <input type={f.type} value={newService[f.key]}
                              onChange={e => setNewService(s => ({...s, [f.key]: e.target.value}))}
                              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors"
                            />
                          </div>
                        ))}
                        <div>
                          <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Category</label>
                          <select value={newService.cat} onChange={e => setNewService(s => ({...s, cat: e.target.value}))}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors">
                            {categoryList.map(c => (
                              <option key={c._id} value={c.name}>{c.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Location</label>
                          <select value={newService.location} onChange={e => setNewService(s => ({...s, location: e.target.value}))}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors">
                            {locationList.map(l => (
                              <option key={l._id} value={l.name}>{l.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="col-span-2">
                          <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Description</label>
                          <textarea rows={2} value={newService.desc}
                            onChange={e => setNewService(s => ({...s, desc: e.target.value}))}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors resize-none"
                          />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Image</label>
                          <div className="flex items-center gap-3">
                            {newService.img && (
                              <img src={newService.img} alt="Preview" className="w-14 h-14 rounded-xl object-cover border border-gray-200" />
                            )}
                            <label className="flex items-center gap-2 px-4 py-2.5 border border-dashed border-gray-300 rounded-xl text-sm text-[#2C2C2C]/60 cursor-pointer hover:border-[#D4A373] transition-colors">
                              {uploadingImage
                                ? <><LoaderCircle className="w-4 h-4 animate-spin" strokeWidth={2} /> Uploading…</>
                                : <><ImagePlus className="w-4 h-4" strokeWidth={2} /> {newService.img ? 'Change image' : 'Upload image'}</>}
                              <input type="file" accept="image/*" className="hidden" disabled={uploadingImage}
                                onChange={e => {
                                  const file = e.target.files?.[0];
                                  e.target.value = '';
                                  if (!file) return;
                                  setUploadingImage(true);
                                  handleImageUpload(file, (url) => setNewService(s => ({ ...s, img: url }))).finally(() => setUploadingImage(false));
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      {formError && (
                        <div className="flex items-center gap-2 mt-4 bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-red-500 text-sm">
                          <TriangleAlert className="w-4 h-4 shrink-0" strokeWidth={2} /> {formError}
                        </div>
                      )}

                      <div className="flex gap-3 mt-5">
                        <button onClick={addService} disabled={savingService || uploadingImage}
                          className="flex items-center gap-2 px-6 py-2.5 bg-[#2C2C2C] text-white rounded-xl text-sm font-medium border-none cursor-pointer hover:bg-emerald-600 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                          {savingService
                            ? <><LoaderCircle className="w-4 h-4 animate-spin" strokeWidth={2} /> Saving…</>
                            : <><Check className="w-4 h-4" strokeWidth={2.5} /> Save Service</>}
                        </button>
                        <button onClick={() => { setShowAddService(false); setFormError(''); }}
                          className="px-6 py-2.5 bg-gray-100 text-[#2C2C2C] rounded-xl text-sm font-medium border-none cursor-pointer hover:bg-gray-200 transition-all">
                          Cancel
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Services table */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50">
                          {['Image', 'Service', 'Category', 'Location', 'Price', 'Discount', 'Group', 'Actions'].map(h => (
                            <th key={h} className="px-5 py-4 text-left text-xs font-semibold text-[#2C2C2C]/50 uppercase tracking-wider whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {serviceList.map(s => (
                          <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                            <td className="px-5 py-3">
                              <img src={s.img} alt={s.title} className="w-12 h-12 rounded-xl object-cover" />
                            </td>
                            <td className="px-5 py-3">
                              <div className="font-medium text-[#2C2C2C]">{s.title}</div>
                              <div className="text-xs text-[#2C2C2C]/40">{s.somali}</div>
                            </td>
                            <td className="px-5 py-3 text-[#2C2C2C]/70 whitespace-nowrap text-xs">{s.cat}</td>
                            <td className="px-5 py-3 text-[#2C2C2C]/60 whitespace-nowrap">{s.location}</td>
                            <td className="px-5 py-3 font-semibold text-[#2C2C2C]">${s.price}</td>
                            <td className="px-5 py-3">
                              {s.discountPrice ? (
                                <span className="text-emerald-600 font-semibold">${s.discountPrice}</span>
                              ) : (
                                <span className="text-gray-300">—</span>
                              )}
                            </td>
                            <td className="px-5 py-3">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                                s.group === 'beauty' ? 'bg-pink-50 text-pink-600' :
                                s.group === 'rental' ? 'bg-amber-50 text-amber-600' :
                                'bg-blue-50 text-blue-600'
                              }`}>{s.group}</span>
                            </td>
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-1">
                                <button onClick={() => openDiscountModal(s)} title={s.discountPrice ? 'Edit discount' : 'Set discount'}
                                  className="p-1.5 rounded-lg bg-gray-50 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600 transition-colors cursor-pointer border-none">
                                  <Percent className="w-3.5 h-3.5" strokeWidth={2} />
                                </button>
                                <button onClick={() => openEditService(s)} title="Edit service"
                                  className="p-1.5 rounded-lg bg-gray-50 text-gray-400 hover:bg-blue-50 hover:text-blue-500 transition-colors cursor-pointer border-none">
                                  <Pencil className="w-3.5 h-3.5" strokeWidth={2} />
                                </button>
                                <button onClick={() => removeService(s.id)} title="Delete service"
                                  className="p-1.5 rounded-lg bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer border-none">
                                  <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── DISCOUNTS ── */}
            {activeTab === 'discounts' && (
              <motion.div key="discounts" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {serviceList.map(s => {
                    const active = isDiscountActive(s);
                    return (
                      <div key={s.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
                        <img src={s.img} alt={s.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-[#2C2C2C] truncate">{s.title}</div>
                          <div className="text-xs text-[#2C2C2C]/40 mb-2">{s.cat}</div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold text-[#2C2C2C]">${s.price}</span>
                            {s.discountPrice && (
                              <>
                                <span className="text-xs text-[#2C2C2C]/30">→</span>
                                <span className={`text-sm font-semibold ${active ? 'text-emerald-600' : 'text-gray-400'}`}>
                                  ${s.discountPrice}
                                </span>
                                <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${active ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-100 text-gray-400'}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                                  {active ? 'Active' : 'Expired'}
                                </span>
                              </>
                            )}
                            {!s.discountPrice && <span className="text-xs text-gray-300">No discount</span>}
                          </div>
                          {s.expiry && (
                            <div className="text-[10px] text-[#2C2C2C]/30 mt-1">
                              Expires: {new Date(s.expiry).toLocaleString('en-GB')}
                            </div>
                          )}
                        </div>
                        <button onClick={() => openDiscountModal(s)}
                          className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-50 text-[#2C2C2C]/60 hover:bg-emerald-50 hover:text-emerald-600 transition-colors cursor-pointer border-none text-xs font-medium">
                          <Pencil className="w-3.5 h-3.5" strokeWidth={2} /> {s.discountPrice ? 'Edit Discount' : 'Set Discount'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
          )}
        </main>
      </div>

      {/* ── Toast ──────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
            className={`fixed bottom-6 right-6 z-[999] px-5 py-3 rounded-xl shadow-xl text-white text-sm font-medium flex items-center gap-2 ${
              toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'
            }`}
          >
            {toast.type === 'error' ? <X className="w-4 h-4 shrink-0" strokeWidth={2.5} /> : <Check className="w-4 h-4 shrink-0" strokeWidth={2.5} />} {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Edit Service Modal (title/details + discount/expiry/duration) ──── */}
      <AnimatePresence>
        {editingId && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#2C2C2C]/50 backdrop-blur-md" onClick={closeEditService} />
            <motion.div initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 24 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-[560px] bg-white rounded-2xl shadow-2xl overflow-hidden"
              style={{ maxHeight: '90vh', overflowY: 'auto' }}>
              <div className="sticky top-0 z-10 bg-white px-7 py-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#2C2C2C]">Edit Service</h2>
                <button onClick={closeEditService}
                  className="w-9 h-9 rounded-full border border-gray-200 bg-white flex items-center justify-center text-[#2C2C2C]/50 hover:bg-[#2C2C2C] hover:text-white hover:border-[#2C2C2C] transition-all cursor-pointer">
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>

              <div className="p-7">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Title (English)', key: 'title', type: 'text' },
                    { label: 'Somali Name', key: 'somali', type: 'text' },
                    { label: 'Price ($)', key: 'price', type: 'number' },
                    { label: 'Duration (mins)', key: 'duration', type: 'number' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">{f.label}</label>
                      <input type={f.type} value={editForm[f.key]}
                        onChange={e => setEditForm(s => ({ ...s, [f.key]: e.target.value }))}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors" />
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Category</label>
                    <select value={editForm.cat} onChange={e => setEditForm(s => ({ ...s, cat: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors">
                      {categoryList.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Location</label>
                    <select value={editForm.location} onChange={e => setEditForm(s => ({ ...s, location: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors">
                      {locationList.map(l => <option key={l._id} value={l.name}>{l.name}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Description</label>
                    <textarea rows={2} value={editForm.desc}
                      onChange={e => setEditForm(s => ({ ...s, desc: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors resize-none" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">Image</label>
                    <div className="flex items-center gap-3">
                      {editForm.img && <img src={editForm.img} alt="Preview" className="w-14 h-14 rounded-xl object-cover border border-gray-200" />}
                      <label className="flex items-center gap-2 px-4 py-2.5 border border-dashed border-gray-300 rounded-xl text-sm text-[#2C2C2C]/60 cursor-pointer hover:border-[#D4A373] transition-colors">
                        {editUploadingImage
                          ? <><LoaderCircle className="w-4 h-4 animate-spin" strokeWidth={2} /> Uploading…</>
                          : <><ImagePlus className="w-4 h-4" strokeWidth={2} /> Change image</>}
                        <input type="file" accept="image/*" className="hidden" disabled={editUploadingImage}
                          onChange={e => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            setEditUploadingImage(true);
                            handleImageUpload(file, (url) => setEditForm(s => ({ ...s, img: url }))).finally(() => setEditUploadingImage(false));
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {editFormError && (
                  <div className="flex items-center gap-2 mt-4 bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-red-500 text-sm">
                    <TriangleAlert className="w-4 h-4 shrink-0" strokeWidth={2} /> {editFormError}
                  </div>
                )}

                <div className="flex gap-3 mt-5">
                  <button onClick={saveEditService} disabled={savingEdit || editUploadingImage}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#2C2C2C] text-white rounded-xl text-sm font-medium border-none cursor-pointer hover:bg-emerald-600 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                    {savingEdit
                      ? <><LoaderCircle className="w-4 h-4 animate-spin" strokeWidth={2} /> Saving…</>
                      : <><Check className="w-4 h-4" strokeWidth={2.5} /> Save Changes</>}
                  </button>
                  <button onClick={closeEditService}
                    className="px-6 py-2.5 bg-gray-100 text-[#2C2C2C] rounded-xl text-sm font-medium border-none cursor-pointer hover:bg-gray-200 transition-all">
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Discount Modal (separate from Edit Service) ─────────────────── */}
      <AnimatePresence>
        {discountServiceId && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#2C2C2C]/50 backdrop-blur-md" onClick={closeDiscountModal} />
            <motion.div initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 24 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-[440px] bg-white rounded-2xl shadow-2xl overflow-hidden"
              style={{ maxHeight: '90vh', overflowY: 'auto' }}>
              <div className="sticky top-0 z-10 bg-white px-7 py-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-['Cormorant_Garamond'] text-xl font-semibold text-[#2C2C2C]">
                  <Percent className="w-4.5 h-4.5 text-[#D4A373]" strokeWidth={2} /> {discountService?.title}
                </h2>
                <button onClick={closeDiscountModal}
                  className="w-9 h-9 rounded-full border border-gray-200 bg-white flex items-center justify-center text-[#2C2C2C]/50 hover:bg-[#2C2C2C] hover:text-white hover:border-[#2C2C2C] transition-all cursor-pointer">
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>

              <div className="p-7">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-1.5">
                      Discount Price ($) — regular price is ${discountService?.price}
                    </label>
                    <input type="number" value={discountForm.price}
                      onChange={e => setDiscountForm(f => ({ ...f, price: e.target.value }))}
                      placeholder="e.g. 40"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors" />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#2C2C2C]/60 mb-2">Discount Expiry</label>
                    <div className="flex gap-2 mb-3">
                      {[
                        { key: 'datetime', label: 'Pick date & time' },
                        { key: 'minutes', label: 'Minutes from now' },
                      ].map(opt => (
                        <button key={opt.key} type="button"
                          onClick={() => setDiscountForm(f => ({ ...f, expiryMode: opt.key }))}
                          className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                            discountForm.expiryMode === opt.key
                              ? 'bg-[#2C2C2C] text-white border-[#2C2C2C]'
                              : 'bg-white text-[#2C2C2C]/60 border-gray-200 hover:border-[#D4A373]'
                          }`}>
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {discountForm.expiryMode === 'datetime' ? (
                      <input type="datetime-local" value={discountForm.expiryDatetime}
                        onChange={e => setDiscountForm(f => ({ ...f, expiryDatetime: e.target.value }))}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors" />
                    ) : (
                      <input type="number" min="1" value={discountForm.expiryMinutes}
                        onChange={e => setDiscountForm(f => ({ ...f, expiryMinutes: e.target.value }))}
                        placeholder="e.g. 60"
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors" />
                    )}
                  </div>
                </div>

                {discountFormError && (
                  <div className="flex items-center gap-2 mt-4 bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-red-500 text-sm">
                    <TriangleAlert className="w-4 h-4 shrink-0" strokeWidth={2} /> {discountFormError}
                  </div>
                )}

                <div className="flex gap-3 mt-5">
                  <button onClick={saveDiscount} disabled={savingDiscount}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#2C2C2C] text-white rounded-xl text-sm font-medium border-none cursor-pointer hover:bg-emerald-600 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                    {savingDiscount
                      ? <><LoaderCircle className="w-4 h-4 animate-spin" strokeWidth={2} /> Saving…</>
                      : <><Check className="w-4 h-4" strokeWidth={2.5} /> Save Discount</>}
                  </button>
                  {discountService?.discountPrice && (
                    <button onClick={removeDiscount} disabled={savingDiscount}
                      className="px-5 py-2.5 bg-red-50 text-red-500 rounded-xl text-sm font-medium border-none cursor-pointer hover:bg-red-100 transition-all disabled:opacity-60">
                      Remove
                    </button>
                  )}
                  <button onClick={closeDiscountModal}
                    className="px-6 py-2.5 bg-gray-100 text-[#2C2C2C] rounded-xl text-sm font-medium border-none cursor-pointer hover:bg-gray-200 transition-all">
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
