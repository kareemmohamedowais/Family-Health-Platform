
import React from 'react';
import { useAuth } from '../App';
import { User, Doctor, Article, Appointment, UserRole } from '../types';
import { ChartBarIcon, CalendarIcon, UsersIcon, DoctorIcon, BellIcon, ArticleIcon, PlusIcon, TrashIcon, PencilSquareIcon } from '../components/Icons';

// --- MOCK DATA ---
const mockAppointments: Appointment[] = [
    { id: 'app1', patientName: 'أحمد محمود', doctorName: 'د. علياء حسين', date: '2024-08-10', time: '10:00 ص', status: 'Confirmed' },
    { id: 'app2', patientName: 'فاطمة علي', doctorName: 'د. محمد صالح', date: '2024-08-12', time: '02:00 م', status: 'Pending' },
    { id: 'app3', patientName: 'سارة خالد', doctorName: 'د. فاطمة الزهراء', date: '2024-08-11', time: '11:30 ص', status: 'Cancelled' },
];

const mockUsers: User[] = [
    { id: 'u1', name: 'أحمد محمود', email: 'ahmad@test.com', role: UserRole.PATIENT, avatar: 'https://i.pravatar.cc/150?u=user1', status: 'Active' },
    { id: 'u2', name: 'فاطمة علي', email: 'fatima@test.com', role: UserRole.PATIENT, avatar: 'https://i.pravatar.cc/150?u=user2', status: 'Inactive' },
    { id: 'u3', name: 'د. علياء حسين', email: 'alia@test.com', role: UserRole.DOCTOR, avatar: 'https://i.pravatar.cc/150?u=d1', status: 'Active' },
];

const mockDoctors: Doctor[] = [
    { id: 'd1', name: 'د. علياء حسين', specialty: 'طب الأطفال', avatar: 'https://i.pravatar.cc/150?u=d1', bio: 'خبيرة في صحة الأطفال', experience: 15, rating: 4.9, reviews: 120, availability: [], status: 'Active' },
    { id: 'd2', name: 'د. محمد صالح', specialty: 'أمراض القلب', avatar: 'https://i.pravatar.cc/150?u=d2', bio: 'متخصص في أمراض القلب', experience: 20, rating: 4.8, reviews: 250, availability: [], status: 'Inactive' },
];

const mockArticles: Article[] = [
    { id: 'art1', title: 'أهمية شرب الماء', excerpt: 'الماء ضروري للحياة...', content: '', imageUrl: '', author: 'د. ليلى أحمد', publishedDate: '2024-07-15' },
    { id: 'art2', title: 'التغذية السليمة', excerpt: 'النظام الغذائي المتوازن...', content: '', imageUrl: '', author: 'أ. سارة إبراهيم', publishedDate: '2024-07-12' },
];


const DashboardCard: React.FC<{ title: string; value: string; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
    <div className={`bg-white p-6 rounded-lg shadow-md flex items-center ${color}`}>
        <div className="p-3 rounded-full bg-opacity-20">
            {icon}
        </div>
        <div className="mr-4">
            <p className="text-lg font-semibold text-gray-700">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
    </div>
);

// --- PATIENT DASHBOARD ---
export const PatientDashboard: React.FC = () => {
    const { user } = useAuth();
    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">أهلاً بك، {user?.name}!</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <DashboardCard title="المواعيد القادمة" value="1" icon={<CalendarIcon className="w-8 h-8"/>} color="text-blue-500 bg-blue-100" />
                 <DashboardCard title="تقارير صحية" value="3" icon={<ChartBarIcon className="w-8 h-8"/>} color="text-green-500 bg-green-100" />
                 <DashboardCard title="رسائل غير مقروءة" value="2" icon={<BellIcon className="w-8 h-8"/>} color="text-yellow-500 bg-yellow-100" />
            </div>
            {/* Further components for patient dashboard can be added here */}
        </div>
    );
};
export const HealthStatusPage: React.FC = () => <div><h2 className="text-2xl font-bold">الحالة الصحية</h2><p>هنا تعرض بيانات الحالة الصحية للمريض.</p></div>;
export const PatientProfilePage: React.FC = () => <div><h2 className="text-2xl font-bold">الملف الشخصي</h2><p>هنا يمكن للمريض تعديل بياناته الشخصية.</p></div>;

// --- DOCTOR DASHBOARD ---
export const DoctorDashboard: React.FC = () => {
     const { user } = useAuth();
    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">أهلاً بك، {user?.name}!</h1>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <DashboardCard title="مواعيد اليوم" value="5" icon={<CalendarIcon className="w-8 h-8"/>} color="text-blue-500 bg-blue-100" />
                 <DashboardCard title="إجمالي المرضى" value="120" icon={<UsersIcon className="w-8 h-8"/>} color="text-purple-500 bg-purple-100" />
                 <DashboardCard title="تقييمك" value="4.9 ⭐" icon={<DoctorIcon className="w-8 h-8"/>} color="text-yellow-500 bg-yellow-100" />
            </div>
        </div>
    );
};
export const DoctorAvailabilityPage: React.FC = () => <div><h2 className="text-2xl font-bold">إدارة المواعيد المتاحة</h2><p>هنا يمكن للطبيب تحديد أوقات عمله.</p></div>;
export const DoctorMeetingsPage: React.FC = () => <div><h2 className="text-2xl font-bold">الاستشارات المرئية</h2><p>هنا تبدأ الاستشارات المرئية المجدولة.</p></div>;


// --- ADMIN DASHBOARD ---
export const AdminDashboard: React.FC = () => {
    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">لوحة تحكم المسؤول</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                 <DashboardCard title="إجمالي المستخدمين" value="132" icon={<UsersIcon className="w-8 h-8"/>} color="text-blue-500 bg-blue-100" />
                 <DashboardCard title="إجمالي الأطباء" value="25" icon={<DoctorIcon className="w-8 h-8"/>} color="text-green-500 bg-green-100" />
                 <DashboardCard title="الحجوزات اليوم" value="15" icon={<CalendarIcon className="w-8 h-8"/>} color="text-yellow-500 bg-yellow-100" />
                 <DashboardCard title="مقالات منشورة" value="42" icon={<ArticleIcon className="w-8 h-8"/>} color="text-purple-500 bg-purple-100" />
            </div>
        </div>
    );
};

const DataTable: React.FC<{ headers: string[]; children: React.ReactNode }> = ({ headers, children }) => (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full">
            <thead className="bg-gray-100">
                <tr>
                    {headers.map(h => <th key={h} className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>)}
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {children}
            </tbody>
        </table>
    </div>
);

export const UsersManagementPage: React.FC = () => (
    <div>
        <h2 className="text-2xl font-bold mb-4">إدارة المستخدمين</h2>
        <DataTable headers={['الاسم', 'البريد الإلكتروني', 'الدور', 'الحالة', 'إجراءات']}>
            {mockUsers.map(user => (
                <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap">{user.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{user.role}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {user.status}
                        </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-indigo-600 hover:text-indigo-900"><PencilSquareIcon className="w-5 h-5"/></button>
                        <button className="text-red-600 hover:text-red-900 mr-4"><TrashIcon className="w-5 h-5"/></button>
                    </td>
                </tr>
            ))}
        </DataTable>
    </div>
);

export const DoctorsManagementPage: React.FC = () => (
     <div>
        <h2 className="text-2xl font-bold mb-4">إدارة الأطباء</h2>
        <DataTable headers={['الاسم', 'التخصص', 'الحالة', 'إجراءات']}>
            {mockDoctors.map(doctor => (
                <tr key={doctor.id}>
                    <td className="px-6 py-4 whitespace-nowrap">{doctor.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{doctor.specialty}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${doctor.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {doctor.status}
                        </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-indigo-600 hover:text-indigo-900"><PencilSquareIcon className="w-5 h-5"/></button>
                        <button className="text-red-600 hover:text-red-900 mr-4"><TrashIcon className="w-5 h-5"/></button>
                    </td>
                </tr>
            ))}
        </DataTable>
    </div>
);

export const AdminArticlesManagementPage: React.FC = () => (
     <div>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">إدارة المقالات</h2>
            <button className="bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-primary-dark flex items-center">
                <PlusIcon className="w-5 h-5 ml-2" /> مقال جديد
            </button>
        </div>
        <DataTable headers={['العنوان', 'الكاتب', 'تاريخ النشر', 'إجراءات']}>
            {mockArticles.map(article => (
                <tr key={article.id}>
                    <td className="px-6 py-4 whitespace-nowrap">{article.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{article.author}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{article.publishedDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-indigo-600 hover:text-indigo-900"><PencilSquareIcon className="w-5 h-5"/></button>
                        <button className="text-red-600 hover:text-red-900 mr-4"><TrashIcon className="w-5 h-5"/></button>
                    </td>
                </tr>
            ))}
        </DataTable>
    </div>
);

export const AdminAppointmentsPage: React.FC = () => (
     <div>
        <h2 className="text-2xl font-bold mb-4">كل الحجوزات</h2>
        <DataTable headers={['اسم المريض', 'اسم الطبيب', 'التاريخ', 'الوقت', 'الحالة']}>
            {mockAppointments.map(app => (
                <tr key={app.id}>
                    <td className="px-6 py-4 whitespace-nowrap">{app.patientName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{app.doctorName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{app.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{app.time}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                         <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                             app.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                             app.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                             'bg-red-100 text-red-800'
                         }`}>
                            {app.status}
                        </span>
                    </td>
                </tr>
            ))}
        </DataTable>
    </div>
);

export const AdminNotificationsPage: React.FC = () => <div><h2 className="text-2xl font-bold">الإشعارات</h2><p>هنا يمكن للمسؤول إرسال إشعارات للمستخدمين.</p></div>;


// --- SHARED PAGES ---
export const AppointmentsPage: React.FC = () => {
    const { user } = useAuth();
    // In a real app, you'd filter appointments based on the user's role and ID.
    const userAppointments = user?.role === UserRole.PATIENT 
        ? mockAppointments.filter(a => a.patientName.includes('أحمد')) // Mock filter
        : user?.role === UserRole.DOCTOR
        ? mockAppointments.filter(a => a.doctorName?.includes('علياء')) // Mock filter
        : mockAppointments;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">
                {user?.role === UserRole.PATIENT ? 'مواعيدي' : 'المواعيد'}
            </h2>
             <DataTable headers={['اسم المريض', 'اسم الطبيب', 'التاريخ', 'الوقت', 'الحالة']}>
                {userAppointments.map(app => (
                    <tr key={app.id}>
                        <td className="px-6 py-4 whitespace-nowrap">{app.patientName}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{app.doctorName}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{app.date}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{app.time}</td>
                         <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                app.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                                app.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                            }`}>
                                {app.status}
                            </span>
                        </td>
                    </tr>
                ))}
            </DataTable>
        </div>
    );
};
export const SettingsPage: React.FC = () => <div><h2 className="text-2xl font-bold">الإعدادات</h2><p>هنا يمكن للمستخدم تعديل إعدادات الحساب.</p></div>;
