import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  FileText,
  Users,
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  Wrench,
  Home
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();

  const stats = {
    totalTickets: 45,
    pendingTickets: 12,
    inProgressTickets: 8,
    completedTickets: 25,
    totalTechnicians: 6,
    avgResolutionTime: 4.5,
    satisfactionRate: 92,
  };

  const recentTickets = [
    {
      id: 1,
      ticketNumber: 'TK2024001',
      title: 'مشكلة في التيار الكهربائي',
      category: 'electricity',
      status: 'pending',
      priority: 'high',
      createdAt: '2024-01-15T10:30:00Z',
      user: 'أحمد محمد',
    },
    {
      id: 2,
      ticketNumber: 'TK2024002',
      title: 'تسريب في المياه',
      category: 'plumbing',
      status: 'in_progress',
      priority: 'medium',
      createdAt: '2024-01-15T09:15:00Z',
      user: 'سارة أحمد',
    },
    {
      id: 3,
      ticketNumber: 'TK2024003',
      title: 'صيانة مكيف الهواء',
      category: 'hvac',
      status: 'completed',
      priority: 'low',
      createdAt: '2024-01-14T14:20:00Z',
      user: 'محمد علي',
    },
  ];

  const getCategoryIcon = (category) => {
    const icons = {
      electricity: '⚡',
      plumbing: '🔧',
      hvac: '❄️',
      general: '🔨',
      carpentry: '🪵',
      painting: '🎨',
      elevator: '🛗',
      security: '🔒',
    };
    return icons[category] || '📋';
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'status-pending',
      assigned: 'status-assigned',
      in_progress: 'status-in_progress',
      completed: 'status-completed',
      cancelled: 'status-cancelled',
    };
    return colors[status] || 'status-pending';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'priority-low',
      medium: 'priority-medium',
      high: 'priority-high',
      urgent: 'priority-urgent',
    };
    return colors[priority] || 'priority-medium';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const renderWelcomeMessage = () => {
    const roleMessages = {
      admin: 'مرحباً بك في لوحة التحكم',
      resident: 'مرحباً بك في حسابك',
      technician: 'مرحباً بك في لوحة المهام',
    };
    return roleMessages[user?.role] || 'مرحباً بك';
  };

  const renderStatsGrid = () => {
    if (user?.role === 'admin') {
      return (
        <>
          <StatCard
            icon={FileText}
            title="إجمالي التذاكر"
            value={stats.totalTickets}
            color="primary"
          />
          <StatCard
            icon={Clock}
            title="تذاكر معلقة"
            value={stats.pendingTickets}
            color="warning"
          />
          <StatCard
            icon={CheckCircle}
            title="تذاكر مكتملة"
            value={stats.completedTickets}
            color="success"
          />
          <StatCard
            icon={Users}
            title="إجمالي الفنيين"
            value={stats.totalTechnicians}
            color="primary"
          />
        </>
      );
    } else if (user?.role === 'technician') {
      return (
        <>
          <StatCard
            icon={Wrench}
            title="مهامي"
            value={stats.inProgressTickets}
            color="primary"
          />
          <StatCard
            icon={CheckCircle}
            title="مكتملة اليوم"
            value={stats.completedTickets}
            color="success"
          />
          <StatCard
            icon={Clock}
            title="متوسط وقت الإصلاح"
            value={`${stats.avgResolutionTime} ساعة`}
            color="warning"
          />
          <StatCard
            icon={TrendingUp}
            title="معدل الرضا"
            value={`${stats.satisfactionRate}%`}
            color="success"
          />
        </>
      );
    } else {
      return (
        <>
          <StatCard
            icon={FileText}
            title="تذاكري"
            value={stats.totalTickets}
            color="primary"
          />
          <StatCard
            icon={Clock}
            title="قيد الانتظار"
            value={stats.pendingTickets}
            color="warning"
          />
          <StatCard
            icon={CheckCircle}
            title="مكتملة"
            value={stats.completedTickets}
            color="success"
          />
          <StatCard
            icon={Home}
            title="معلومات السكن"
            value={`${user?.property?.building} - ${user?.property?.apartment}`}
            color="primary"
          />
        </>
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {renderWelcomeMessage()}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {new Date().toLocaleDateString('ar-EG', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {renderStatsGrid()}
      </div>

      {/* Recent Tickets */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">
            أحدث التذاكر
          </h3>
        </div>
        <div className="card-body">
          <div className="space-y-4">
            {recentTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
              >
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="text-2xl">
                    {getCategoryIcon(ticket.category)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {ticket.title}
                    </p>
                    <div className="flex items-center space-x-2 space-x-reverse mt-1">
                      <span className="text-sm text-gray-500">
                        {ticket.ticketNumber}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="text-sm text-gray-500">
                        {ticket.user}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <span className={`status-badge ${getStatusColor(ticket.status)}`}>
                    {ticket.status === 'pending' && 'قيد الانتظار'}
                    {ticket.status === 'in_progress' && 'قيد التنفيذ'}
                    {ticket.status === 'completed' && 'مكتمل'}
                  </span>
                  <span className={`priority-badge ${getPriorityColor(ticket.priority)}`}>
                    {ticket.priority === 'high' && 'عالي'}
                    {ticket.priority === 'medium' && 'متوسط'}
                    {ticket.priority === 'low' && 'منخفض'}
                  </span>
                  <span className="text-sm text-gray-500">
                    {formatDate(ticket.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, title, value, color }) => {
  const colorClasses = {
    primary: 'bg-primary-100 text-primary-600',
    success: 'bg-success-100 text-success-600',
    warning: 'bg-warning-100 text-warning-600',
    danger: 'bg-danger-100 text-danger-600',
  };

  return (
    <div className="card">
      <div className="card-body">
        <div className="flex items-center">
          <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="mr-4">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
