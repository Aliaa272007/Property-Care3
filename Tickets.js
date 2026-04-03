import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import api from '../../services/api';
import {
  Search,
  Filter,
  Plus,
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

const Tickets = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery(
    ['tickets', page, searchTerm, statusFilter, categoryFilter],
    async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });

      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter) params.append('status', statusFilter);
      if (categoryFilter) params.append('category', categoryFilter);

      const response = await api.get(`/tickets?${params}`);
      return response.data.data;
    },
    {
      keepPreviousData: true,
    }
  );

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

  const statusOptions = [
    { value: 'pending', label: 'قيد الانتظار', color: 'warning' },
    { value: 'assigned', label: 'تم التعيين', color: 'blue' },
    { value: 'in_progress', label: 'قيد التنفيذ', color: 'primary' },
    { value: 'completed', label: 'مكتمل', color: 'success' },
    { value: 'cancelled', label: 'ملغي', color: 'danger' },
  ];

  const getCategoryInfo = (category) => {
    return categories.find(cat => cat.value === category) || { label: category, icon: '📋' };
  };

  const getStatusInfo = (status) => {
    return statusOptions.find(opt => opt.value === status) || { label: status, color: 'gray' };
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل التذاكر...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600">فشل تحميل التذاكر</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">التذاكر</h1>
          <p className="mt-1 text-sm text-gray-600">
            إدارة و متابعة طلبات الصيانة
          </p>
        </div>
        <Link
          to="/tickets/new"
          className="btn-primary flex items-center"
        >
          <Plus className="w-4 h-4 ml-2" />
          تذكرة جديدة
        </Link>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="البحث عن تذكرة..."
                className="input pr-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Status Filter */}
            <select
              className="input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">جميع الحالات</option>
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Category Filter */}
            <select
              className="input"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">جميع الفئات</option>
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>

            {/* Clear Filters */}
            <button
              className="btn-outline-primary"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
                setCategoryFilter('');
              }}
            >
              مسح الفلاتر
            </button>
          </div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="card">
        <div className="card-body">
          {data?.tickets?.length > 0 ? (
            <div className="space-y-4">
              {data.tickets.map((ticket) => {
                const categoryInfo = getCategoryInfo(ticket.category);
                const statusInfo = getStatusInfo(ticket.status);
                
                return (
                  <Link
                    key={ticket._id}
                    to={`/tickets/${ticket._id}`}
                    className="block hover:bg-gray-50 transition-colors duration-200"
                  >
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 space-x-reverse">
                          <div className="text-2xl">
                            {categoryInfo.icon}
                          </div>
                          <div>
                            <div className="flex items-center space-x-2 space-x-reverse">
                              <h3 className="font-medium text-gray-900">
                                {ticket.title}
                              </h3>
                              <span className="text-sm text-gray-500">
                                #{ticket.ticketNumber}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              {ticket.description.substring(0, 100)}
                              {ticket.description.length > 100 && '...'}
                            </p>
                            <div className="flex items-center space-x-4 space-x-reverse mt-2">
                              <span className="text-sm text-gray-500">
                                بواسطة: {ticket.userId?.name}
                              </span>
                              <span className="text-sm text-gray-500">
                                {formatDate(ticket.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <span className={`status-badge status-${statusInfo.color}`}>
                            {statusInfo.label}
                          </span>
                          {ticket.technicianId && (
                            <span className="text-sm text-gray-500">
                              فني: {ticket.technicianId?.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">لا توجد تذاكر</p>
              <Link
                to="/tickets/new"
                className="btn-primary mt-4"
              >
                إنشاء تذكرة جديدة
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Pagination */}
      {data?.pagination && data.pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            عرض {data.pagination.current} من {data.pagination.pages} صفحة
          </div>
          <div className="flex space-x-2 space-x-reverse">
            <button
              className="btn-outline-primary"
              disabled={data.pagination.current === 1}
              onClick={() => setPage(page - 1)}
            >
              السابق
            </button>
            <button
              className="btn-outline-primary"
              disabled={data.pagination.current === data.pagination.pages}
              onClick={() => setPage(page + 1)}
            >
              التالي
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tickets;
