import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSign } from '../context/AuthContext'; // ✅ import auth context hook
import { customerAPI } from '../config/axiosCustomer';

const SignUp = () => {
  const navigate = useNavigate();
  const { isAuth } = useSign(); // ✅ get isAuth function from context

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password', '');
  const confirmPassword = watch('confirm_password', '');
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data) => {
    try {
      const response = await customerAPI.post('register/', data);
      if (response?.data.status_code === 6000) {
        const access = response.data.access;
        const refresh = response.data.refresh;
        isAuth(access, refresh); // ✅ save both tokens
        toast.success(response.data.message);
        navigate('/'); // ✅ redirect to homepage/dashboard directly
      } else {
        toast.error(response.data.message || 'Register failed');
      }
    } catch (error) {
      toast.error('Something went wrong');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 to-purple-200">
      <div className="bg-white shadow-xl rounded-3xl p-10 w-full max-w-md animate-slideUpFade">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Sign Up</h1>
          <p className="text-sm text-gray-500">Create your account</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
          {/* First Name */}
          <input
            type="text"
            placeholder="First Name"
            className="w-full border border-gray-300 rounded-xl py-3 px-5"
            {...register('first_name', { required: 'First name is required' })}
          />
          {errors.first_name && <p className="text-sm text-red-500">{errors.first_name.message}</p>}

          {/* Last Name */}
          <input
            type="text"
            placeholder="Last Name"
            className="w-full border border-gray-300 rounded-xl py-3 px-5"
            {...register('last_name', { required: 'Last name is required' })}
          />
          {errors.last_name && <p className="text-sm text-red-500">{errors.last_name.message}</p>}

          {/* Email */}
          <input
            type="email"
            placeholder="Email"
            className="w-full border border-gray-300 rounded-xl py-3 px-5"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Enter a valid email',
              },
            })}
          />
          {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              className="w-full border border-gray-300 rounded-xl py-3 px-5"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'At least 8 characters' },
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
          {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}

          {/* Confirm Password */}
          <input
            type="password"
            placeholder="Confirm Password"
            className="w-full border border-gray-300 rounded-xl py-3 px-5"
            {...register('confirm_password', {
              required: 'Confirm your password',
              validate: (value) => value === password || 'Passwords do not match',
            })}
          />
          {errors.confirm_password && (
            <p className="text-sm text-red-500">{errors.confirm_password.message}</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 px-5 bg-pink-500 text-white text-sm font-semibold rounded-xl hover:bg-pink-600 transition"
          >
            SIGN UP
          </button>
        </form>

        <p className="text-sm mt-6 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-pink-500 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
