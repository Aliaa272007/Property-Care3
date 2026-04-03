import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowRight } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-gray-300">404</h1>
          <h2 className="text-3xl font-bold text-gray-900 mt-4 mb-2">
            الصفحة غير موجودة
          </h2>
          <p className="text-gray-600">
            عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.
          </p>
        </div>

        <div className="space-y-4">
          <Link
            to="/dashboard"
            className="btn-primary w-full flex items-center justify-center"
          >
            <Home className="w-4 h-4 ml-2" />
            العودة للرئيسية
          </Link>
          
          <Link
            to="/tickets"
            className="btn-outline-primary w-full flex items-center justify-center"
          >
            <ArrowRight className="w-4 h-4 ml-2" />
            عرض التذاكر
          </Link>
        </div>

        <div className="mt-8">
          <p className="text-sm text-gray-500">
            إذا كنت تعتقد أن هذا خطأ، يرجى التواصل مع فريق الدعم.
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
