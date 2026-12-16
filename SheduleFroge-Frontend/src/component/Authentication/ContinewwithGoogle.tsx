import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { API_BASE_URL } from '../../api/config';

export const Continewwithgoogle = () => {

 
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const googleLogin = useGoogleLogin({
  flow: 'auth-code',
  onSuccess: async (codeResponse) => {
  setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ code: codeResponse.code }),
      });

      const data = await response.json();
      console.log("data",data)
     const authToken = data.Token || data.token;
      if (authToken) {
        localStorage.setItem('authToken', authToken);
      }
      if (response.ok) {
        console.log('Login Success:', data);
        navigate('/user/dashborad');
      } else {
        console.error('Backend Error:', data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Network Error:', error);
    } finally {
      setLoading(false);
    }
  },
  onError: (error) => {
    console.log("Login", error);
  },
});
 
  return (
      <>
          <button onClick={()=> googleLogin()} type="button" className="w-full flex items-center justify-center gap-3 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-lg transition duration-200">
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-5 h-5"
            />
            Continue with Google
          </button> 
       </>
  );
};