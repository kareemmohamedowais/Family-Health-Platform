import React from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { UserRole } from '../types';
import { HomeIcon, CalendarIcon, SparklesIcon, UsersIcon, DoctorIcon, SettingsIcon, LogoutIcon, ChartBarIcon, UserCircleIcon, ClockIcon, VideoCameraIcon, ArticleIcon, BellIcon } from './Icons';

const Sidebar: React.FC = () => {
    const { user } = useAuth();
    
    const patientLinks = [
        { to: '/dashboard/patient', text: 'لوحة التحكم', icon: <HomeIcon className="w-6 h-6" /> },
        { to: '/dashboard/patient/health-status', text: 'الحالة الصحية', icon: <ChartBarIcon className="w-6 h-6" /> },
        { to: '/dashboard/patient/appointments', text: 'مواعيدي', icon: <CalendarIcon className="w-6 h-6" /> },
        { to: '/dashboard/patient/profile', text: 'الملف الشخصي', icon: <UserCircleIcon className="w-6 h-6" /> },
        { to: '/dashboard/patient/ai-tools', text: 'أدوات الذكاء الاصطناعي', icon: <SparklesIcon className="w-6 h-6" /> },
    ];
    
    const doctorLinks = [
        { to: '/dashboard/doctor', text: 'لوحة التحكم', icon: <HomeIcon className="w-6 h-6" /> },
        { to: '/dashboard/doctor/appointments', text: 'المواعيد', icon: <CalendarIcon className="w-6 h-6" /> },
        { to: '/dashboard/doctor/availability', text: 'إدارة المواعيد', icon: <ClockIcon className="w-6 h-6" /> },
        { to: '/dashboard/doctor/meetings', text: 'الاستشارات المرئية', icon: <VideoCameraIcon className="w-6 h-6" /> },
    ];

    const adminLinks = [
        { to: '/dashboard/admin', text: 'لوحة التحكم', icon: <HomeIcon className="w-6 h-6" /> },
        { to: '/dashboard/admin/users', text: 'إدارة المستخدمين', icon: <UsersIcon className="w-6 h-6" /> },
        { to: '/dashboard/admin/doctors', text: 'إدارة الأطباء', icon: <DoctorIcon className="w-6 h-6" /> },
        { to: '/dashboard/admin/articles', text: 'إدارة المقالات', icon: <ArticleIcon className="w-6 h-6" /> },
        { to: '/dashboard/admin/appointments', text: 'كل الحجوزات', icon: <CalendarIcon className="w-6 h-6" /> },
        { to: '/dashboard/admin/notifications', text: 'الإشعارات', icon: <BellIcon className="w-6 h-6" /> },
    ];

    let navLinks = patientLinks;
    if (user?.role === UserRole.DOCTOR) navLinks = doctorLinks;
    if (user?.role === UserRole.ADMIN) navLinks = adminLinks;

    return (
        <aside className="w-64 bg-gray-800 text-white flex flex-col">
            <div className="h-16 flex items-center justify-center text-2xl font-bold border-b border-gray-700">
                <Link to="/" className="text-2xl font-bold text-white">
                   <span className="text-secondary">Wedad</span>
                </Link>
            </div>
            <nav className="flex-grow p-4">
                <ul>
                    {navLinks.map(link => (
                         <li key={link.to}>
                            <NavLink 
                                to={link.to} 
                                end={link.to.split('/').length <= 3}
                                className={({ isActive }) => `flex items-center space-x-3 space-x-reverse p-3 my-1 rounded-md transition-colors ${isActive ? 'bg-primary text-white' : 'hover:bg-gray-700'}`}
                            >
                                {link.icon}
                                <span>{link.text}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
            <div className="p-4 border-t border-gray-700">
                 <NavLink to={`/dashboard/${user?.role.toLowerCase()}/settings`}  className={({ isActive }) => `flex items-center space-x-3 space-x-reverse p-3 my-1 rounded-md transition-colors ${isActive ? 'bg-primary text-white' : 'hover:bg-gray-700'}`}>
                    <SettingsIcon className="w-6 h-6" />
                    <span>الإعدادات</span>
                </NavLink>
            </div>
        </aside>
    );
};


const Header: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };
    
    return (
        <header className="h-16 bg-white shadow-md flex justify-between items-center px-6">
            <div>
                {/* Could have breadcrumbs or page title here */}
            </div>
            <div className="flex items-center space-x-4 space-x-reverse">
                <div className="text-right">
                    <div className="font-bold">{user?.name}</div>
                    <div className="text-sm text-gray-500">{user?.role}</div>
                </div>
                <img src={user?.avatar} alt="User Avatar" className="w-10 h-10 rounded-full" />
                <button onClick={handleLogout} className="text-gray-600 hover:text-primary" title="تسجيل الخروج">
                    <LogoutIcon className="w-6 h-6" />
                </button>
            </div>
        </header>
    );
};


export const DashboardLayout: React.FC = () => {
    return (
        <div className="flex h-screen bg-gray-100" dir="rtl">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100">
                    <div className="container mx-auto px-6 py-8">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};