import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../api/config';

export const Authentication = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const navigate = useNavigate();

  // Sign Up & Login input states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [Email_Username, SetEmail_Username] = useState('');
  const [Password, SetPassword] = useState('');

  // API status states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const url = `${API_BASE_URL}/auth/${isSignUp ? 'register' : 'login'}`;

    const payload = isSignUp
      ? {
          first_name: firstName,
          last_name: lastName,
          auth_username: authUsername,
          email: email,
          mobile: mobile,
          password: Password,
        }
      : {
          email_name: Email_Username,
          password: Password,
        };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      // Backend se Token (capital T) ya token (small t) dono handle karen
      const authToken = data.Token || data.token;
      if (authToken) {
        localStorage.setItem('authToken', authToken);
      }

      // Role ke hisaab se dashboard par redirect karen
      const userRole = data.data?.role;
      if (userRole === 'master') {
        navigate('/master/dashborad');
      } else {
        navigate('/user/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F6FA] px-4 py-8">
      <div className="flex flex-col bg-white rounded-2xl w-full max-w-[480px] min-h-[590px] shadow-xl p-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#6C4CF1]">ScheduleForge</h1>
          <p className="text-gray-500 mt-2">
            {isSignUp
              ? 'Create your account to get started.'
              : 'Welcome back! Please login to your account.'}
          </p>
        </div>

        {/* Error Message Display */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm text-center border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isSignUp ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="first_name" className="text-sm font-semibold text-gray-700">
                    First Name
                  </label>
                  <input
                    id="first_name"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="last_name" className="text-sm font-semibold text-gray-700">
                    Last Name
                  </label>
                  <input
                    id="last_name"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="auth_username" className="text-sm font-semibold text-gray-700">
                  Username
                </label>
                <input
                  id="auth_username"
                  type="text"
                  required
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  placeholder="Choose a unique username"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="signup_email" className="text-sm font-semibold text-gray-700">
                  Email
                </label>
                <input
                  id="signup_email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="mobile" className="text-sm font-semibold text-gray-700">
                  Mobile Number
                </label>
                <input
                  id="mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="Enter your mobile number"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
                />
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-semibold text-gray-700">
                Email / Username
              </label>
              <input
                id="email"
                type="text"
                required
                value={Email_Username}
                onChange={(e) => SetEmail_Username(e.target.value)}
                placeholder="Enter your email or username"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-semibold text-gray-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={Password}
              onChange={(e) => SetPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
            />
          </div>

          {!isSignUp && (
            <div className="flex justify-end">
              <button
                type="button"
                className="text-sm text-[#6C4CF1] font-medium hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#6C4CF1] hover:bg-[#5938D9] disabled:bg-[#6C4CF1]/60 text-white font-semibold py-3 rounded-lg transition duration-200"
          >
            {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Login'}
          </button>

          <button
            type="button"
            className="w-full flex items-center justify-center gap-3 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-lg transition duration-200"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-5 h-5"
            />
            Continue with Google
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="text-[#6C4CF1] font-semibold hover:underline"
          >
            {isSignUp ? 'Login' : 'Sign Up'}
          </button>
        </p>

        <p className="text-center text-sm text-gray-400 mt-auto pt-8">
          © 2026 ScheduleForge. All rights reserved.
        </p>
      </div>
    </div>
  );
};