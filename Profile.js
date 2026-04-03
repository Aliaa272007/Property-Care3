import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from 'react-query';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { User, Phone, Mail, Building2, Eye, EyeOff, Key } from 'lucide-react';

const Profile = () => {
  const { user, updateUser, changePassword } = useAuth();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      property: {
        building: user?.property?.building || '',
        apartment: user?.property?.apartment || '',
        floor: user?.property?.floor || '',
      },
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
  } = useForm();

  // Update profile mutation
  const updateProfileMutation = useMutation(
    async (profileData) => {
      const response = await updateUser(profileData);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('تم تحديث الملف الشخصي بنجاح');
      },
    }
  );

  // Change password mutation
  const changePasswordMutation = useMutation(
    async (passwordData) => {
      await changePassword(passwordData);
    },
    {
      onSuccess: () => {
        toast.success('تم تغيير كلمة المرور بنجاح');
        setShowPasswordForm(false);
        resetPasswordForm();
      },
    }
  );

  const onProfileSubmit = (data) => {
    updateProfileMutation.mutate(data);
  };

  const onPasswordSubmit = (data) => {
    changePasswordMutation.mutate(data);
  };

  const getRoleDisplayName = (role) => {
    const roleNames = {
      admin: 'مدير',
      resident: 'ساكن',
      technician: 'فني',
    };
    return roleNames[role] || role;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">الملف الشخصي</h1>
        <p className="mt-1 text-sm text-gray-600">
          إدارة معلومات حسابك الشخصي
        </p>
      </div>

      {/* Profile Information */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">معلومات الحساب</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                الاسم الكامل
              </label>
              <div className="relative">
                <input
                  id="name"
                  type="text"
                  className="input pr-10"
                  {...registerProfile('name', {
                    required: 'الاسم مطلوب',
                    minLength: {
                      value: 3,
                      message: 'الاسم يجب أن يكون 3 أحرف على الأقل',
                    },
                  })}
                />
                <User className="absolute inset-y-0 left-0 pl-3 h-5 w-5 text-gray-400" />
              </div>
              {profileErrors.name && (
                <p className="mt-1 text-sm text-red-600">{profileErrors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  className="input pr-10"
                  {...registerProfile('email', {
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'بريد إلكتروني غير صحيح',
                    },
                  })}
                />
                <Mail className="absolute inset-y-0 left-0 pl-3 h-5 w-5 text-gray-400" />
              </div>
              {profileErrors.email && (
                <p className="mt-1 text-sm text-red-600">{profileErrors.email.message}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                رقم الهاتف
              </label>
              <div className="relative">
                <input
                  id="phone"
                  type="tel"
                  className="input pr-10"
                  {...registerProfile('phone', {
                    required: 'رقم الهاتف مطلوب',
                    pattern: {
                      value: /^01[0-2,5]{1}[0-9]{8}$/,
                      message: 'رقم هاتف مصري غير صحيح',
                    },
                  })}
                  disabled
                />
                <Phone className="absolute inset-y-0 left-0 pl-3 h-5 w-5 text-gray-400" />
              </div>
              {profileErrors.phone && (
                <p className="mt-1 text-sm text-red-600">{profileErrors.phone.message}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">لا يمكن تغيير رقم الهاتف</p>
            </div>

            {/* Property Information (for residents) */}
            {user?.role === 'resident' && (
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-900">معلومات السكن</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="building" className="block text-sm font-medium text-gray-700 mb-1">
                      المبنى
                    </label>
                    <div className="relative">
                      <input
                        id="building"
                        type="text"
                        className="input pr-10"
                        {...registerProfile('property.building')}
                      />
                      <Building2 className="absolute inset-y-0 left-0 pl-3 h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="floor" className="block text-sm font-medium text-gray-700 mb-1">
                      الطابق
                    </label>
                    <input
                      id="floor"
                      type="text"
                      className="input"
                      {...registerProfile('property.floor')}
                    />
                  </div>
                  <div>
                    <label htmlFor="apartment" className="block text-sm font-medium text-gray-700 mb-1">
                      الشقة
                    </label>
                    <input
                      id="apartment"
                      type="text"
                      className="input"
                      {...registerProfile('property.apartment')}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={updateProfileMutation.isLoading}
                className="btn-primary"
              >
                {updateProfileMutation.isLoading ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                    جاري التحديث...
                  </div>
                ) : (
                  'تحديث المعلومات'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Password Change */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">تغيير كلمة المرور</h3>
            <button
              type="button"
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="text-primary-600 hover:text-primary-500 text-sm"
            >
              {showPasswordForm ? 'إلغاء' : 'تغيير'}
            </button>
          </div>
        </div>
        {showPasswordForm && (
          <div className="card-body">
            <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
              {/* Current Password */}
              <div>
                <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  كلمة المرور الحالية
                </label>
                <div className="relative">
                  <input
                    id="currentPassword"
                    type={showCurrentPassword ? 'text' : 'password'}
                    className="input pr-10"
                    {...registerPassword('currentPassword', {
                      required: 'كلمة المرور الحالية مطلوبة',
                    })}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 left-0 pl-3 flex items-center"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
                {passwordErrors.currentPassword && (
                  <p className="mt-1 text-sm text-red-600">{passwordErrors.currentPassword.message}</p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <input
                    id="newPassword"
                    type={showNewPassword ? 'text' : 'password'}
                    className="input pr-10"
                    {...registerPassword('newPassword', {
                      required: 'كلمة المرور الجديدة مطلوبة',
                      minLength: {
                        value: 6,
                        message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
                      },
                    })}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 left-0 pl-3 flex items-center"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
                {passwordErrors.newPassword && (
                  <p className="mt-1 text-sm text-red-600">{passwordErrors.newPassword.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={changePasswordMutation.isLoading}
                  className="btn-primary"
                >
                  {changePasswordMutation.isLoading ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                      جاري التغيير...
                    </div>
                  ) : (
                    'تغيير كلمة المرور'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Account Info */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">معلومات الحساب</h3>
        </div>
        <div className="card-body">
          <dl className="grid grid-cols-1 gap-4">
            <div className="flex justify-between">
              <dt className="text-sm font-medium text-gray-500">نوع المستخدم:</dt>
              <dd className="text-sm text-gray-900">{getRoleDisplayName(user?.role)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm font-medium text-gray-500">حالة الحساب:</dt>
              <dd className="text-sm text-gray-900">
                <span className="badge badge-success">نشط</span>
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm font-medium text-gray-500">تاريخ الإنشاء:</dt>
              <dd className="text-sm text-gray-900">
                {new Date(user?.createdAt).toLocaleDateString('ar-EG')}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-sm font-medium text-gray-500">آخر تسجيل دخول:</dt>
              <dd className="text-sm text-gray-900">
                {user?.lastLogin ? new Date(user.lastLogin).toLocaleString('ar-EG') : 'لم يسجل دخول بعد'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};

export default Profile;
