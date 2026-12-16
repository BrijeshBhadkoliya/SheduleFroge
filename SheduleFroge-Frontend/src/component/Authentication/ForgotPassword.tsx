import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../api/config';

export const ForGotPassWord = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [steap, setstep] = useState('email');
  const [otp, setOtp] = useState('');
  const [coreotp, setcoreOtp] = useState('');
  const [userData, setUserData] = useState<any>(null); // UserData store karne ke liye
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const SendOTP = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);

    const url = `${API_BASE_URL}/auth/sendotp`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Email not found or failed to send OTP');
        setLoading(false);
        return;
      }

      setcoreOtp(String(data.otp));
      setUserData(data.UserData); // UserData (id, role, email) save kiya
      setOtp('');
      setTimer(120);
      setstep('otp');
    } catch (error) {
      console.log('OTP fetching API issue:', error);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const VerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (String(coreotp) === String(otp)) {
      setstep('resetpassword');
    } else {
      setError('Invalid OTP. Please check and try again.');
    }
  };

  const ResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: userData?.id,
          email,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Failed to reset password');
        setLoading(false);
        return;
      }

      navigate('/');
    } catch (error) {
      console.log('Reset password error:', error);
      setError('Something went wrong while resetting password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6FA] px-4 py-8">
        <div className="flex flex-col bg-white rounded-2xl w-full max-w-[480px] max-h-[590px] shadow-xl p-10">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#6C4CF1]">ScheduleForge</h1>
            <p className="text-gray-500 mt-2">
              {steap == 'email'
                ? 'Enter your registered email to receive an OTP.'
                : steap == 'otp'
                ? `Enter the 6-digit OTP sent to ${email}`
                : 'Create a new password for your account.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm text-center border border-red-200">
              {error}
            </div>
          )}

          {steap == 'email' ? (
            <form onSubmit={SendOTP} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="reset_email" className="text-sm font-semibold text-gray-700">
                  Registered Email
                </label>
                <input
                  id="reset_email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email address"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#6C4CF1] hover:bg-[#5938D9] disabled:bg-[#6C4CF1]/60 text-white font-semibold py-3 rounded-lg transition duration-200 mt-2"
              >
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          ) : steap == 'otp' ? (
            <form onSubmit={VerifyOTP} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="otp" className="text-sm font-semibold text-gray-700">
                  Verification OTP
                </label>
                <input
                  id="otp"
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  required
                  placeholder="Enter 6-digit OTP"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 tracking-widest text-center font-semibold text-lg outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
                />
              </div>

              <div className="flex justify-end">
                {timer > 0 ? (
                  <span className="text-sm text-gray-500">
                    Resend OTP in <span className="text-[#6C4CF1] font-semibold">{formatTime(timer)}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => SendOTP()}
                    className="text-sm text-[#6C4CF1] font-medium hover:underline"
                  >
                    {loading ? 'Sending...' : 'Resend OTP'}
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#6C4CF1] hover:bg-[#5938D9] disabled:bg-[#6C4CF1]/60 text-white font-semibold py-3 rounded-lg transition duration-200 mt-1"
              >
                Verify OTP
              </button>
            </form>
          ) : steap == 'resetpassword' ? (
            <form onSubmit={ResetPassword} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="new_password" className="text-sm font-semibold text-gray-700">
                  New Password
                </label>
                <input
                  id="new_password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  placeholder="Enter new password"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="confirm_password" className="text-sm font-semibold text-gray-700">
                  Confirm New Password
                </label>
                <input
                  id="confirm_password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Confirm new password"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#6C4CF1] hover:bg-[#5938D9] disabled:bg-[#6C4CF1]/60 text-white font-semibold py-3 rounded-lg transition duration-200 mt-2"
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          ) : (
            ``
          )}

          <p className="text-center text-sm text-gray-600 mt-6">
            Remember your password?{' '}
            <button type="button" onClick={() => navigate('/login')} className="text-[#6C4CF1] font-semibold hover:underline">
              Back to Login
            </button>
          </p>

          <p className="text-center text-sm text-gray-400 mt-auto pt-8">
            © 2026 ScheduleForge. All rights reserved.
          </p>
        </div>
      </div>
    </>
  );
};