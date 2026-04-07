import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { customerAPI } from "../config/axiosCustomer";
import toast from "react-hot-toast";
import { Camera, User, Mail, Phone, Save } from "lucide-react";

const Profile = () => {
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();
  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Fetch user profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await customerAPI.get("profile/");
        const { first_name, last_name, email, phone_number, profile_image } = res.data.data;
        setValue("first_name", first_name || "");
        setValue("last_name", last_name || "");
        setValue("email", email || "");
        setValue("phone_number", phone_number || "");
        setPreview(profile_image || null);
      } catch (error) {
        toast.error("Failed to load profile data");
      } finally {
        setInitialLoading(false);
      }
    };
    fetchProfile();
  }, [setValue]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("first_name", data.first_name);
      formData.append("last_name", data.last_name);
      formData.append("email", data.email);
      formData.append("phone_number", data.phone_number);
      
      if (profileImage) {
        formData.append("profile_image", profileImage);
      }

      await customerAPI.patch("profile_update/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Profile updated successfully!");
      // Reload page to reflect potential topbar global updates
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center h-full pt-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header Cover */}
        <div className="h-32 bg-gradient-to-r from-blue-600 to-purple-600"></div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 sm:px-10 pb-10">
          {/* Avatar Area */}
          <div className="relative flex justify-between items-end -mt-16 mb-8">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full border-4 border-white bg-white overflow-hidden shadow-md flex items-center justify-center">
                {preview ? (
                  <img src={preview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={60} className="text-gray-300" />
                )}
              </div>
              <label 
                htmlFor="profile_image" 
                className="absolute inset-0 flex items-center justify-center bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
              >
                <Camera size={24} />
              </label>
              <input 
                type="file" 
                id="profile_image" 
                className="hidden" 
                accept="image/*"
                onChange={handleImageChange}
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="mb-4 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg flex items-center font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="animate-pulse">Saving...</span>
              ) : (
                <>
                  <Save size={18} className="mr-2" /> Save Changes
                </>
              )}
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Edit Profile</h2>
            <p className="text-gray-500 text-sm">Update your personal information and contact details.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* First Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-400">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  {...register("first_name", { required: "First name is required" })}
                  className={`pl-10 w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                    errors.first_name ? "border-red-500 focus:ring-red-500" : "border-gray-200"
                  }`}
                  placeholder="John"
                />
              </div>
              {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name.message}</p>}
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-400">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  {...register("last_name", { required: "Last name is required" })}
                  className={`pl-10 w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                    errors.last_name ? "border-red-500 focus:ring-red-500" : "border-gray-200"
                  }`}
                  placeholder="Doe"
                />
              </div>
              {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-400">
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  {...register("email", { 
                    required: "Email is required",
                    pattern: { value: /^\S+@\S+$/i, message: "Invalid email" }
                  })}
                  className={`pl-10 w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                    errors.email ? "border-red-500 focus:ring-red-500" : "border-gray-200"
                  }`}
                  placeholder="john.doe@example.com"
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-400">
                  <Phone size={18} />
                </span>
                <input
                  type="tel"
                  {...register("phone_number", { 
                    required: "Phone number is required",
                  })}
                  className={`pl-10 w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                    errors.phone_number ? "border-red-500 focus:ring-red-500" : "border-gray-200"
                  }`}
                  placeholder="+1 (555) 000-0000"
                />
              </div>
              {errors.phone_number && <p className="text-red-500 text-xs mt-1">{errors.phone_number.message}</p>}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
