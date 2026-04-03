import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import api from '../../services/api';
import { ArrowRight, Clock, User, MessageSquare, CheckCircle } from 'lucide-react';

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery(
    ['ticket', id],
    async () => {
      const response = await api.get(`/tickets/${id}`);
      return response.data.data.ticket;
    }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل التذكرة...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">فشل تحميل التذكرة</p>
      </div>
    );
  }

  const ticket = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/tickets')}
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowRight className="w-4 h-4 ml-2" />
          العودة للتذاكر
        </button>
        <div className="flex space-x-2 space-x-reverse">
          <button className="btn-primary">
            تحديث الحالة
          </button>
        </div>
      </div>

      {/* Ticket Details */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {ticket.title}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                #{ticket.ticketNumber}
              </p>
            </div>
            <div className="flex space-x-2 space-x-reverse">
              <span className={`status-badge status-${ticket.status}`}>
                {ticket.status}
              </span>
              <span className={`priority-badge priority-${ticket.priority}`}>
                {ticket.priority}
              </span>
            </div>
          </div>
        </div>
        <div className="card-body">
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-900">وصف المشكلة</h3>
              <p className="text-gray-600 mt-1">{ticket.description}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium text-gray-900">معلومات التذكرة</h3>
                <dl className="mt-2 space-y-1">
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">النوع:</dt>
                    <dd className="text-sm text-gray-900">{ticket.category}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">الأولوية:</dt>
                    <dd className="text-sm text-gray-900">{ticket.priority}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">تاريخ الإنشاء:</dt>
                    <dd className="text-sm text-gray-900">
                      {new Date(ticket.createdAt).toLocaleDateString('ar-EG')}
                    </dd>
                  </div>
                </dl>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900">معلومات المستخدم</h3>
                <dl className="mt-2 space-y-1">
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">الاسم:</dt>
                    <dd className="text-sm text-gray-900">{ticket.userId?.name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">الهاتف:</dt>
                    <dd className="text-sm text-gray-900">{ticket.userId?.phone}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">السكن:</dt>
                    <dd className="text-sm text-gray-900">
                      {ticket.property?.building} - {ticket.property?.apartment}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notes Section */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">الملاحظات</h3>
        </div>
        <div className="card-body">
          <div className="space-y-4">
            {ticket.notes?.length > 0 ? (
              ticket.notes.map((note, index) => (
                <div key={index} className="flex space-x-3 space-x-reverse">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <span className="font-medium text-gray-900">
                        {note.addedBy?.name}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(note.addedAt).toLocaleString('ar-EG')}
                      </span>
                    </div>
                    <p className="text-gray-600 mt-1">{note.text}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">
                لا توجد ملاحظات
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
