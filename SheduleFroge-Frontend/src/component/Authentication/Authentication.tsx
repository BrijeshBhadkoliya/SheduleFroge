import { useState } from 'react'


export const  Authentication = () => {
const [isSignUp, setIsSignUp] = useState(false);
return (
    <>
<div className="min-h-screen flex items-center justify-center bg-[#F4F6FA] px-4">
      <div className="flex flex-col bg-white rounded-2xl w-full max-w-[480px] min-h-[590px] shadow-xl p-10">

        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-[#6C4CF1]">
            ScheduleForge
          </h1>
          <p className="text-gray-500 mt-2">
            {isSignUp ? "Create your account to get started." : "Welcome back! Please login to your account."}
          </p>
        </div>

        <form className="flex flex-col gap-5">
          {isSignUp && (
            <div className="flex flex-col gap-2">
              <label htmlFor="name" className="text-sm font-semibold text-gray-700">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
              />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-semibold text-gray-700">
              Email / Username
            </label>
            <input
              id="email"
              type="text"
              placeholder="Enter your email or username"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-semibold text-gray-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#6C4CF1] focus:ring-2 focus:ring-[#6C4CF1]/20 transition"
            />
          </div>

          {!isSignUp && (
            <div className="flex justify-end">
              <button type="button" className="text-sm text-[#6C4CF1] font-medium hover:underline">
                Forgot Password?
              </button>
            </div>
          )}

          <button type="submit" className="w-full bg-[#6C4CF1] hover:bg-[#5938D9] text-white font-semibold py-3 rounded-lg transition duration-200">
            {isSignUp ? "Sign Up" : "Login"}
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
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[#6C4CF1] font-semibold hover:underline"
          >
            {isSignUp ? "Login" : "Sign Up"}
          </button>
        </p>

        <p className="text-center text-sm text-gray-400 mt-auto pt-8">© 2026 ScheduleForge. All rights reserved.</p>

      </div>
    </div>
    </>
  );
}