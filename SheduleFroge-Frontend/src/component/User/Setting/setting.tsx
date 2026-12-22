import { useState, useEffect } from 'react';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
import {
  User,
  AtSign,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Save,
  ShieldCheck,
  Loader2,
} from 'lucide-react';

const API_BASE = 'http://localhost:8080/settings';

export const UserSettings = () => {
  const userId = localStorage.getItem('userId') || '1';

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    auth_username: '',
    email: '',
    mobile: '',
    online_status: false,
    subscription_id: '',
    is_google_log: false,
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const getAuthHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  // GET API: Load user settings
  useEffect(() => {
    const fetchUserSettings = async () => {
      try {
        setLoading(true);
        setErrorMsg('');

        const res = await fetch(`${API_BASE}/${userId}`, {
          method: 'GET',
          headers: getAuthHeaders(),
        });

        const result = await res.json();

        if (!res.ok || !result.success) {
          throw new Error(result.message || 'User settings load nahi ho payi.');
        }

        const data = result.data;
        setFormData((prev) => ({
          ...prev,
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          auth_username: data.auth_username || '',
          email: data.email || '',
          mobile: data.mobile || '',
          online_status: Boolean(data.online_status),
          subscription_id: data.subscription_id || '',
          is_google_log: Boolean(data.is_google_log),
        }));
      } catch (err) {
        console.error('GetUserSettings Error:', err);
        setErrorMsg(err.message || 'Failed to load user settings.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserSettings();
  }, [userId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setErrorMsg('');
    setSavedMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedMsg('');

    const isChangingPassword =
      formData.currentPassword || formData.newPassword || formData.confirmPassword;

    if (isChangingPassword) {
      if (!formData.currentPassword || !formData.newPassword) {
        setErrorMsg('Current password aur New password dono bharna zaroori hai.');
        return;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        setErrorMsg('New Password aur Confirm Password match nahi kar rahe.');
        return;
      }
    }

    try {
      setSaving(true);

      // 1. Update Profile API (JSON)
      const profileRes = await fetch(`${API_BASE}/profile/${userId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          first_name: formData.first_name,
          last_name: formData.last_name,
          auth_username: formData.auth_username,
          email: formData.email,
          mobile: formData.mobile,
          online_status: formData.online_status,
        }),
      });

      const profileResult = await profileRes.json();

      if (!profileRes.ok || !profileResult.success) {
        throw new Error(profileResult.message || 'Profile update failed.');
      }

      // 2. Update Password API (only if filled)
      if (isChangingPassword) {
        const passRes = await fetch(`${API_BASE}/password/${userId}`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            current_password: formData.currentPassword,
            new_password: formData.newPassword,
          }),
        });

        const passResult = await passRes.json();

        if (!passRes.ok || !passResult.success) {
          throw new Error(passResult.message || 'Password update failed.');
        }

        setFormData((prev) => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        }));
      }

      setSavedMsg('Settings successfully update ho gayi hain!');
    } catch (err) {
      console.error('Save Settings Error:', err);
      setErrorMsg(err.message || 'Something went wrong while saving settings.');
    } finally {
      setSaving(false);
    }
  };

  const getInitials = () => {
    const first = formData.first_name?.[0] || '';
    const last = formData.last_name?.[0] || '';
    return (first + last).toUpperCase() || 'U';
  };

  return (
    <>
      <Header />
      <div className="mt-[80px] ml-[90px] mr-[20px] pb-8">
        <div className="w-full max-w-4xl mx-auto bg-white rounded-xl shadow-md border border-zinc-200 overflow-hidden">
          {/* Page Header */}
          <div className="px-6 py-5 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center text-lg font-bold shadow-sm">
                {getInitials()}
              </div>
              <div>
                <h1 className="text-xl font-bold text-zinc-900">User Settings</h1>
                <p className="text-sm text-zinc-500">
                  {formData.first_name} {formData.last_name}{' '}
                  {formData.auth_username && `(@${formData.auth_username})`}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full">
              <ShieldCheck size={15} />
              {formData.is_google_log ? 'Google Login' : 'Active Account'}
            </span>
          </div>

          {loading ? (
            <div className="p-16 flex flex-col items-center justify-center text-zinc-500 gap-2">
              <Loader2 size={28} className="animate-spin text-indigo-600" />
              <p className="text-sm">Loading user settings...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 space-y-8">
              {/* Alerts */}
              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}
              {savedMsg && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
                  {savedMsg}
                </div>
              )}

              {/* 1. Profile Information */}
              <div className="space-y-4 pb-6 border-b border-zinc-100">
                <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
                  Profile Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                      First Name
                    </label>
                    <div className="relative">
                      <User
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                      />
                      <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        placeholder="First name"
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2.5 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Last Name
                    </label>
                    <div className="relative">
                      <User
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                      />
                      <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        placeholder="Last name"
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2.5 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Username
                    </label>
                    <div className="relative">
                      <AtSign
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                      />
                      <input
                        type="text"
                        name="auth_username"
                        value={formData.auth_username}
                        onChange={handleChange}
                        placeholder="Username"
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2.5 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <Phone
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                      />
                      <input
                        type="text"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        placeholder="Enter mobile number"
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2.5 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                      />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2.5 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Online Status Toggle */}
                <div className="pt-2 flex items-center gap-3">
                  <input
                    id="online_status"
                    type="checkbox"
                    name="online_status"
                    checked={formData.online_status}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="online_status" className="text-sm text-zinc-700">
                    Online Status ({formData.online_status ? 'Online' : 'Offline'})
                  </label>
                </div>
              </div>

              {/* 2. Password Section */}
              <div className="space-y-4">
                <h2 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
                  Change Password
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Current Password
                    </label>
                    <div className="relative">
                      <Lock
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                      />
                      <input
                        type={showCurrentPass ? 'text' : 'password'}
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2.5 pl-9 pr-9 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPass(!showCurrentPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                      >
                        {showCurrentPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                      New Password
                    </label>
                    <div className="relative">
                      <Lock
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                      />
                      <input
                        type={showNewPass ? 'text' : 'password'}
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2.5 pl-9 pr-9 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass(!showNewPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                      >
                        {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                      />
                      <input
                        type={showNewPass ? 'text' : 'password'}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2.5 pl-9 pr-3 text-sm text-zinc-800 outline-none focus:border-indigo-500 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="pt-4 flex justify-end border-t border-zinc-100">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors shadow-sm"
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      <SideBar />
    </>
  );
};