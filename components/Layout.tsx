import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { Chatbot } from './AIComponents';
import { UserCircleIcon, LogoutIcon, ChevronDownIcon } from './Icons';
import { UserRole } from '../types';

const navLinks = [
    { to: '/', text: 'الرئيسية' },
    { to: '/doctors', text: 'الأطباء' },
    { to: '/articles', text: 'مقالات' },
    { to: '/contact', text: 'تواصل معنا' },
];

const Header: React.FC = () => {
    const { user, login, logout } = useAuth();
    const navigate = useNavigate();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const handleLogout = () => {
        logout();
        navigate('/');
    };
    
    const handleLogin = (role: UserRole) => {
        let user;
        switch (role) {
            case UserRole.PATIENT:
                user = { id: 'u1', name: 'أحمد محمود', email: 'ahmad@test.com', role, avatar: 'https://i.pravatar.cc/150?u=user1', status: 'Active' };
                login(user);
                navigate('/dashboard/patient');
                break;
            case UserRole.DOCTOR:
                user = { id: 'd1', name: 'د. علياء حسين', email: 'alia@test.com', role, avatar: 'https://i.pravatar.cc/150?u=d1', status: 'Active' };
                login(user);
                navigate('/dashboard/doctor');
                break;
            case UserRole.ADMIN:
                user = { id: 'a1', name: 'Admin User', email: 'admin@wedad.com', role, avatar: 'https://i.pravatar.cc/150?u=admin' };
                login(user);
                navigate('/dashboard/admin');
                break;
            default:
                return;
        }
        setIsDropdownOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [dropdownRef]);


    return (
        <header className="bg-white shadow-md sticky top-0 z-40" dir="rtl">
            <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                <Link to="/" className="text-3xl font-bold text-primary">
                    وداد<span className="text-secondary">.</span>
                </Link>
                <nav className="hidden md:flex items-center space-x-8 space-x-reverse">
                    {navLinks.map(link => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) =>
                                `text-gray-600 hover:text-primary transition-colors ${isActive ? 'font-bold text-primary' : ''}`
                            }
                        >
                            {link.text}
                        </NavLink>
                    ))}
                </nav>
                <div className="flex items-center space-x-4 space-x-reverse">
                    {user ? (
                        <>
                            <Link to="/dashboard" className="flex items-center space-x-2 space-x-reverse text-gray-700 hover:text-primary">
                                <UserCircleIcon className="w-6 h-6" />
                                <span>لوحة التحكم</span>
                            </Link>
                             <button onClick={handleLogout} className="flex items-center space-x-2 space-x-reverse text-gray-700 hover:text-primary">
                                <LogoutIcon className="w-6 h-6" />
                                <span>خروج</span>
                            </button>
                        </>
                    ) : (
                         <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="bg-primary text-white font-bold py-2 px-4 rounded-md hover:bg-primary-dark transition-colors flex items-center"
                            >
                                الدخول للداشبورد
                                <ChevronDownIcon className={`w-5 h-5 mr-2 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {isDropdownOpen && (
                                <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50 ring-1 ring-black ring-opacity-5">
                                    <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                                        <a
                                            href="#"
                                            onClick={(e) => { e.preventDefault(); handleLogin(UserRole.PATIENT); }}
                                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 text-right"
                                            role="menuitem"
                                        >
                                            الدخول كمريض
                                        </a>
                                        <a
                                            href="#"
                                            onClick={(e) => { e.preventDefault(); handleLogin(UserRole.DOCTOR); }}
                                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 text-right"
                                            role="menuitem"
                                        >
                                            الدخول كطبيب
                                        </a>
                                        <a
                                            href="#"
                                            onClick={(e) => { e.preventDefault(); handleLogin(UserRole.ADMIN); }}
                                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 text-right"
                                            role="menuitem"
                                        >
                                            الدخول كمسؤول
                                        </a>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-800 text-white" dir="rtl">
            <div className="container mx-auto px-6 py-8">
                <div className="grid md:grid-cols-3 gap-8">
                    <div>
                        <h3 className="text-xl font-bold mb-4">وداد</h3>
                        <p className="text-gray-400">منصة الرعاية الصحية المتكاملة التي تجمع بين أفضل الأطباء وأحدث تقنيات الذكاء الاصطناعي.</p>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold mb-4">روابط سريعة</h3>
                        <ul className="space-y-2">
                            <li><Link to="/" className="text-gray-400 hover:text-white">الرئيسية</Link></li>
                            <li><Link to="/doctors" className="text-gray-400 hover:text-white">الأطباء</Link></li>
                            <li><Link to="/articles" className="text-gray-400 hover:text-white">المقالات</Link></li>
                            <li><Link to="/contact" className="text-gray-400 hover:text-white">تواصل معنا</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold mb-4">تواصل معنا</h3>
                        <p className="text-gray-400">contact@wedad.com</p>
                    </div>
                </div>
                <div className="mt-8 border-t border-gray-700 pt-6 text-center text-gray-500">
                    <p>&copy; {new Date().getFullYear()} منصة وداد. جميع الحقوق محفوظة.</p>
                </div>
            </div>
        </footer>
    );
};


export const PublicLayout: React.FC = () => {
    return (
        <div className="flex flex-col min-h-screen" dir="rtl">
            <Header />
            <main className="flex-grow">
                <Outlet />
            </main>
            <Chatbot />
            <Footer />
        </div>
    );
};