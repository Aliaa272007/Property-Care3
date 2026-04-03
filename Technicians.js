import React from 'react';
import { Wrench, Star, Clock, CheckCircle } from 'lucide-react';

const Technicians = () => {
  const technicians = [
    {
      id: 1,
      name: 'أحمد محمد',
      specialization: 'electricity',
      phone: '01234567890',
      rating: 4.5,
      completedJobs: 25,
      avgResponseTime: '2 ساعة',
      status: 'available',
    },
    {
      id: 2,
      name: 'محمد علي',
      specialization: 'plumbing',
      phone: '01123456789',
      rating: 4.8,
      completedJobs: 32,
      avgResponseTime: '1.5 ساعة',
      status: 'busy',
    },
    {
      id: 3,
      name: 'عمر خالد',
      specialization: 'hvac',
      phone: '01098765432',
      rating: 4.2,
      completedJobs: 18,
      avgResponseTime: '3 ساعات',
      status: 'available',
    },
  ];

  const specializations = {
    electricity: 'كهرباء',
    plumbing: 'سباكة',
    hvac: 'تكييف',
    general: 'عام',
    carpentry: 'نجارة',
    painting: 'دهان',
  };

  const getStatusColor = (status) => {
    const colors = {
      available: 'bg-success-100 text-success-800',
      busy: 'bg-warning-100 text-warning-800',
      offline: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || colors.offline;
  };

  const getStatusText = (status) => {
    const texts = {
      available: 'متاح',
      busy: 'مشغول',
      offline: 'غير متصل',
    };
    return texts[status] || texts.offline;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">الفنيون</h1>
        <p className="mt-1 text-sm text-gray-600">
          إدارة و متابعة الفنيين وأدائهم
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-lg">
                <Wrench className="w-6 h-6 text-primary-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">إجمالي الفنيين</p>
                <p className="text-2xl font-bold text-gray-900">{technicians.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-success-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-success-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">متاحون الآن</p>
                <p className="text-2xl font-bold text-gray-900">
                  {technicians.filter(t => t.status === 'available').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-warning-100 rounded-lg">
                <Clock className="w-6 h-6 text-warning-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">مشغولون</p>
                <p className="text-2xl font-bold text-gray-900">
                  {technicians.filter(t => t.status === 'busy').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Star className="w-6 h-6 text-blue-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">متوسط التقييم</p>
                <p className="text-2xl font-bold text-gray-900">4.5</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technicians List */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">قائمة الفنيين</h3>
        </div>
        <div className="card-body">
          <div className="space-y-4">
            {technicians.map((technician) => (
              <div
                key={technician.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                    <Wrench className="w-6 h-6 text-gray-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{technician.name}</h4>
                    <div className="flex items-center space-x-4 space-x-reverse mt-1">
                      <span className="text-sm text-gray-500">
                        {specializations[technician.specialization]}
                      </span>
                      <span className="text-sm text-gray-500">{technician.phone}</span>
                      <span className={`badge ${getStatusColor(technician.status)}`}>
                        {getStatusText(technician.status)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-6 space-x-reverse">
                  <div className="text-center">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="mr-1 text-sm font-medium text-gray-900">
                        {technician.rating}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">تقييم</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-900">
                      {technician.completedJobs}
                    </p>
                    <p className="text-xs text-gray-500">مهمة مكتملة</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-900">
                      {technician.avgResponseTime}
                    </p>
                    <p className="text-xs text-gray-500">متوسط الاستجابة</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Technicians;
