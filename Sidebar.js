import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Home,
  FileText,
  Users,
  BarChart3,
  Settings,
  LogOut,
  PlusCircle,
  Wrench
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    {
      name: 'لوحة التحكم',
      path: '/dashboard',
      icon: Home,
      roles: ['admin', 'resident', 'technician'],
    },
    {
      name: 'التذاكر',
      path: '/tickets',
      icon: FileText,
      roles: ['admin', 'resident', 'technician'],
    },
    {
      name: 'إنشاء تذكرة',
      path: '/tickets/new',
      icon: PlusCircle,
      roles: ['admin', 'resident'],
    },
    {
      name: 'الفنيون',
      path: '/technicians',
      icon: Wrench,
      roles: ['admin'],
    },
    {
      name: 'التقارير',
      path: '/reports',
      icon: BarChart3,
      roles: ['admin'],
    },
  ];

  const filteredMenuItems = menuItems.filter(item =>
    item.roles.includes(user?.role)
  );

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="w-64 bg-white shadow-lg">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gradient">
          Property Care
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          نظام إدارة الصيانة
        </p>
      </div>

      <nav className="mt-6">
        <div className="px-3">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                <Icon className="w-5 h-5 ml-3" />
                {item.name}
              </NavLink>
            );
          })}
        </div>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-200">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 mb-2 ${
                isActive
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <Settings className="w-5 h-5 ml-3" />
            الملف الشخصي
          </NavLink>
          
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2.5 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 hover:text-red-700 transition-colors duration-200"
          >
            <LogOut className="w-5 h-5 ml-3" />
            تسجيل الخروج
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
