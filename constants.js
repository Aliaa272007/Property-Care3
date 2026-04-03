// Ticket categories
export const TICKET_CATEGORIES = [
  { value: 'electricity', label: 'كهرباء', icon: '⚡' },
  { value: 'plumbing', label: 'سباكة', icon: '🔧' },
  { value: 'hvac', label: 'تكييف', icon: '❄️' },
  { value: 'general', label: 'عام', icon: '🔨' },
  { value: 'carpentry', label: 'نجارة', icon: '🪵' },
  { value: 'painting', label: 'دهان', icon: '🎨' },
  { value: 'elevator', label: 'مصعد', icon: '🛗' },
  { value: 'security', label: 'أمان', icon: '🔒' },
];

// Ticket priorities
export const TICKET_PRIORITIES = [
  { value: 'low', label: 'منخفض', color: 'gray' },
  { value: 'medium', label: 'متوسط', color: 'warning' },
  { value: 'high', label: 'عالي', color: 'orange' },
  { value: 'urgent', label: 'عاجل', color: 'danger' },
];

// Ticket statuses
export const TICKET_STATUSES = [
  { value: 'pending', label: 'قيد الانتظار', color: 'warning' },
  { value: 'assigned', label: 'تم التعيين', color: 'blue' },
  { value: 'in_progress', label: 'قيد التنفيذ', color: 'primary' },
  { value: 'completed', label: 'مكتمل', color: 'success' },
  { value: 'cancelled', label: 'ملغي', color: 'danger' },
];

// User roles
export const USER_ROLES = [
  { value: 'admin', label: 'مدير' },
  { value: 'resident', label: 'ساكن' },
  { value: 'technician', label: 'فني' },
];

// Technician specializations
export const TECHNICIAN_SPECIALIZATIONS = [
  { value: 'electricity', label: 'كهرباء' },
  { value: 'plumbing', label: 'سباكة' },
  { value: 'hvac', label: 'تكييف' },
  { value: 'general', label: 'عام' },
  { value: 'carpentry', label: 'نجارة' },
  { value: 'painting', label: 'دهان' },
];

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
    PROFILE: '/auth/profile',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  TICKETS: {
    LIST: '/tickets',
    CREATE: '/tickets',
    DETAIL: (id) => `/tickets/${id}`,
    UPDATE_STATUS: (id) => `/tickets/${id}/status`,
    ASSIGN: (id) => `/tickets/${id}/assign`,
    ADD_NOTE: (id) => `/tickets/${id}/notes`,
    HISTORY: (id) => `/tickets/${id}/history`,
  },
  USERS: {
    LIST: '/users',
    TECHNICIANS: '/users/technicians',
    UPDATE_STATUS: (id) => `/users/${id}/status`,
  },
  TECHNICIANS: {
    LIST: '/technicians',
    CREATE: '/technicians',
    PERFORMANCE: '/technicians/performance',
    STATS: (id) => `/technicians/${id}/stats`,
  },
  REPORTS: {
    DASHBOARD: '/reports/dashboard',
    PERFORMANCE: '/reports/performance',
    EXPORT: '/reports/export',
  },
};

// Date formats
export const DATE_FORMATS = {
  DATE_TIME: 'yyyy/MM/dd HH:mm',
  DATE_ONLY: 'yyyy/MM/dd',
  TIME_ONLY: 'HH:mm',
  RELATIVE: 'relative',
};

// Validation patterns
export const VALIDATION_PATTERNS = {
  EGYPTIAN_PHONE: /^01[0-2,5]{1}[0-9]{8}$/,
  EMAIL: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
  PASSWORD_MIN_LENGTH: 6,
};

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'فشل الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت.',
  UNAUTHORIZED: 'غير مصرح لك بالوصول إلى هذه الصفحة.',
  FORBIDDEN: 'ليس لديك صلاحية للقيام بهذه العملية.',
  NOT_FOUND: 'الصفحة المطلوبة غير موجودة.',
  SERVER_ERROR: 'حدث خطأ في الخادم. يرجى المحاولة مرة أخرى لاحقاً.',
  VALIDATION_ERROR: 'بيانات غير صحيحة. يرجى التحقق من المدخلات.',
  GENERIC_ERROR: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
};

// Success messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'تم تسجيل الدخول بنجاح',
  REGISTER_SUCCESS: 'تم إنشاء الحساب بنجاح',
  LOGOUT_SUCCESS: 'تم تسجيل الخروج',
  PROFILE_UPDATED: 'تم تحديث الملف الشخصي بنجاح',
  PASSWORD_CHANGED: 'تم تغيير كلمة المرور بنجاح',
  TICKET_CREATED: 'تم إنشاء التذكرة بنجاح',
  TICKET_UPDATED: 'تم تحديث التذكرة بنجاح',
  TICKET_ASSIGNED: 'تم تعيين التذكرة بنجاح',
  NOTE_ADDED: 'تم إضافة الملاحظة بنجاح',
};
