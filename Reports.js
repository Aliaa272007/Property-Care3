import React from 'react';
import { BarChart3, TrendingUp, Users, FileText, Download } from 'lucide-react';

const Reports = () => {
  const stats = {
    totalTickets: 156,
    completedTickets: 142,
    pendingTickets: 8,
    inProgressTickets: 6,
    avgResolutionTime: 3.2,
    satisfactionRate: 94,
    totalUsers: 45,
    totalTechnicians: 8,
  };

  const monthlyData = [
    { month: 'يناير', tickets: 45, completed: 42 },
    { month: 'فبراير', tickets: 52, completed: 48 },
    { month: 'مارس', tickets: 38, completed: 35 },
    { month: 'أبريل', tickets: 61, completed: 58 },
  ];

  const categoryData = [
    { category: 'كهرباء', count: 45, percentage: 28.8 },
    { category: 'سباكة', count: 38, percentage: 24.4 },
    { category: 'تكييف', count: 32, percentage: 20.5 },
    { category: 'عام', count: 28, percentage: 18.0 },
    { category: 'أخرى', count: 13, percentage: 8.3 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">التقارير والتحليلات</h1>
          <p className="mt-1 text-sm text-gray-600">
            عرض إحصائيات وتقارير أداء النظام
          </p>
        </div>
        <button className="btn-primary flex items-center">
          <Download className="w-4 h-4 ml-2" />
          تصدير التقرير
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-lg">
                <FileText className="w-6 h-6 text-primary-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">إجمالي التذاكر</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalTickets}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-success-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-success-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">معدل الإنجاز</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round((stats.completedTickets / stats.totalTickets) * 100)}%
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-warning-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-warning-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">متوسط وقت الإصلاح</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avgResolutionTime}h</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-gray-600">معدل الرضا</p>
                <p className="text-2xl font-bold text-gray-900">{stats.satisfactionRate}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trends */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">الاتجاهات الشهرية</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {monthlyData.map((data, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">{data.month}</span>
                  <div className="flex items-center space-x-4 space-x-reverse">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: `${(data.completed / data.tickets) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">
                        {data.completed}/{data.tickets}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Categories Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">توزيع الفئات</h3>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {categoryData.map((data, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">{data.category}</span>
                  <div className="flex items-center space-x-4 space-x-reverse">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-success-600 h-2 rounded-full"
                          style={{ width: `${data.percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">
                        {data.count} ({data.percentage}%)
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">مؤشرات الأداء</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600 mb-2">
                {stats.avgResolutionTime}h
              </div>
              <p className="text-sm text-gray-600">متوسط وقت الاستجابة</p>
              <p className="text-xs text-green-600 mt-1">↓ 15% من الشهر الماضي</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-success-600 mb-2">
                {stats.satisfactionRate}%
              </div>
              <p className="text-sm text-gray-600">معدل رضا العملاء</p>
              <p className="text-xs text-green-600 mt-1">↑ 3% من الشهر الماضي</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-warning-600 mb-2">
                {Math.round((stats.completedTickets / stats.totalTickets) * 100)}%
              </div>
              <p className="text-sm text-gray-600">معدل إنجاز التذاكر</p>
              <p className="text-xs text-green-600 mt-1">↑ 8% من الشهر الماضي</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
