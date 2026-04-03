import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery } from 'react-query';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Upload,
  X,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

const CreateTicket = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [uploadedImages, setUploadedImages] = useState([]);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const categories = [
    { value: 'electricity', label: 'كهرباء', icon: '⚡' },
    { value: 'plumbing', label: 'سباكة', icon: '🔧' },
    { value: 'hvac', label: 'تكييف', icon: '❄️' },
    { value: 'general', label: 'عام', icon: '🔨' },
    { value: 'carpentry', label: 'نجارة', icon: '🪵' },
    { value: 'painting', label: 'دهان', icon: '🎨' },
    { value: 'elevator', label: 'مصعد', icon: '🛗' },
    { value: 'security', label: 'أمان', icon: '🔒' },
  ];

  const priorities = [
    { value: 'low', label: 'منخفض', color: 'gray' },
    { value: 'medium', label: 'متوسط', color: 'warning' },
    { value: 'high', label: 'عالي', color: 'orange' },
    { value: 'urgent', label: 'عاجل', color: 'danger' },
  ];

  // Create ticket mutation
  const createTicketMutation = useMutation(
    async (ticketData) => {
      const response = await api.post('/tickets', ticketData);
      return response.data;
    },
    {
      onSuccess: (data) => {
        toast.success('تم إنشاء التذكرة بنجاح');
        navigate(`/tickets/${data.data.ticket._id}`);
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'فشل إنشاء التذكرة';
        toast.error(message);
      },
    }
  );

  const onSubmit = (data) => {
    const ticketData = {
      ...data,
      property: user?.property || {},
    };
    
    createTicketMutation.mutate(ticketData);
  };

  const handleImageUpload = (event) => {
    const files = Array.from(event.target.files);
    // TODO: Implement image upload logic
    console.log('Images to upload:', files);
  };

  const removeImage = (index) => {
    setUploadedImages(uploadedImages.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">إنشاء تذكرة جديدة</h1>
        <p className="mt-1 text-sm text-gray-600">
          إبلاغ عن مشكلة تحتاج إلى صيانة
        </p>
      </div>

      {/* Form */}
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                عنوان المشكلة *
              </label>
              <input
                id="title"
                type="text"
                className="input"
                placeholder="مثال: انقطاع التيار الكهربائي في الشقة"
                {...register('title', {
                  required: 'عنوان المشكلة مطلوب',
                  maxLength: {
                    value: 100,
                    message: 'العنوان لا يمكن أن يتجاوز 100 حرف',
                  },
                })}
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                وصف المشكلة *
              </label>
              <textarea
                id="description"
                rows={4}
                className="input"
                placeholder="صف المشكلة بالتفصيل..."
                {...register('description', {
                  required: 'وصف المشكلة مطلوب',
                  maxLength: {
                    value: 500,
                    message: 'الوصف لا يمكن أن يتجاوز 500 حرف',
                  },
                })}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            {/* Category and Priority */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                  نوع المشكلة *
                </label>
                <select
                  id="category"
                  className="input"
                  {...register('category', {
                    required: 'نوع المشكلة مطلوب',
                  })}
                >
                  <option value="">اختر نوع المشكلة</option>
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.icon} {category.label}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                  الأولوية
                </label>
                <select
                  id="priority"
                  className="input"
                  {...register('priority')}
                  defaultValue="medium"
                >
                  {priorities.map(priority => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Property Information (if not in user profile) */}
            {!user?.property && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="building" className="block text-sm font-medium text-gray-700 mb-1">
                    المبنى
                  </label>
                  <input
                    id="building"
                    type="text"
                    className="input"
                    placeholder="أ"
                    {...register('property.building')}
                  />
                </div>
                <div>
                  <label htmlFor="floor" className="block text-sm font-medium text-gray-700 mb-1">
                    الطابق
                  </label>
                  <input
                    id="floor"
                    type="text"
                    className="input"
                    placeholder="3"
                    {...register('property.floor')}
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
                    placeholder="15"
                    {...register('property.apartment')}
                  />
                </div>
              </div>
            )}

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                صور المشكلة (اختياري)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors duration-200">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer inline-flex items-center text-primary-600 hover:text-primary-500"
                >
                  <Upload className="w-5 h-5 ml-2" />
                  رفع الصور
                </label>
                <p className="text-sm text-gray-500 mt-2">
                  يمكنك رفع صور للمساعدة في توضيح المشكلة
                </p>
              </div>

              {/* Uploaded Images Preview */}
              {uploadedImages.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-4">
                  {uploadedImages.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image.preview}
                        alt={`Uploaded ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors duration-200"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 space-x-reverse">
              <button
                type="button"
                onClick={() => navigate('/tickets')}
                className="btn-outline-primary"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={createTicketMutation.isLoading}
                className="btn-primary"
              >
                {createTicketMutation.isLoading ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                    جاري الإنشاء...
                  </div>
                ) : (
                  'إنشاء التذكرة'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTicket;
