import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSign } from '../context/AuthContext';
import { customerAPI } from '../config/axiosCustomer';

const Login = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const [showPassword, setShowPassword] = useState(false);
  const { isAuth } = useSign();

  const onSubmit = async (data) => {
    try {
      const response = await customerAPI.post('login/', data);
      if (response.data.status_code === 6001) {
        const access = response.data.access;
        const refresh = response.data.refresh;

        // ✅ store tokens via context
        isAuth(access, refresh);

        toast.success("Login successful!");
        navigate("/"); // redirect to homepage
      } else {
        toast.error(response.data.message || 'Login failed');
      }
    } catch (error) {
      toast.error('Something went wrong');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 to-purple-200">
      {/* Animated Card */}
      <div className="bg-white shadow-xl rounded-3xl p-10 w-full max-w-md animate-slideUpFade">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 animate-fadeIn">
            Login
          </h1>
          <p className="text-sm text-gray-500">Welcome back! Please login.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          {/* Email */}
          <input
            type="email"
            placeholder="Email"
            className="w-full outline-none border border-gray-300 rounded-xl py-3 px-5 focus:ring-2 focus:ring-pink-400 transition"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Enter a valid email',
              },
            })}
          />
          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              className="w-full outline-none border border-gray-300 rounded-xl py-3 px-5 focus:ring-2 focus:ring-pink-400 transition"
              {...register('password', {
                required: 'Password is required',
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 px-5 bg-pink-500 text-white text-sm font-semibold rounded-xl hover:bg-pink-600 transition transform hover:scale-[1.02]"
          >
            LOGIN
          </button>
        </form>

        <p className="text-sm mt-6 text-center">
          Don’t have an account?{' '}
          <Link to="/register" className="text-pink-500 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
