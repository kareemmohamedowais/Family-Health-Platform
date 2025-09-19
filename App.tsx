import React, { createContext, useContext, useState, ReactNode } from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { User, UserRole } from './types';
import { PublicLayout } from './components/Layout';
import { DashboardLayout } from './components/DashboardLayout';
import { HomePage, ArticlesPage, ArticleDetailPage, DoctorsPage, ContactPage, LoginPage, RegisterPage, ChatPage } from './pages/PublicPages';
import { 
    PatientDashboard, 
    DoctorDashboard, 
    AdminDashboard, 
    AppointmentsPage, 
    SettingsPage,
    HealthStatusPage,
    PatientProfilePage,
    DoctorAvailabilityPage,
    DoctorMeetingsPage,
    UsersManagementPage,
    DoctorsManagementPage,
    AdminArticlesManagementPage,
    AdminAppointmentsPage,
    AdminNotificationsPage,
} from './pages/DashboardPages';
import { AIToolsPage } from './components/AIComponents';

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('wedad-user');
    if (storedUser) {
        try {
            return JSON.parse(storedUser);
        } catch (e) {
            return null;
        }
    }
    return null;
  });

  const login = (userData: User) => {
    localStorage.setItem('wedad-user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('wedad-user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};


const ProtectedRoute: React.FC<{ children: React.ReactElement, allowedRoles?: UserRole[] }> = ({ children, allowedRoles }) => {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />; // Or a generic "access denied" page
    }

    return children;
};

const DashboardIndex: React.FC = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;

    switch (user.role) {
        case UserRole.PATIENT:
            return <Navigate to="/dashboard/patient" replace />;
        case UserRole.DOCTOR:
            return <Navigate to="/dashboard/doctor" replace />;
        case UserRole.ADMIN:
            return <Navigate to="/dashboard/admin" replace />;
        default:
            return <Navigate to="/" replace />; // Fallback
    }
};


function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="articles" element={<ArticlesPage />} />
            <Route path="articles/:articleId" element={<ArticleDetailPage />} />
            <Route path="doctors" element={<DoctorsPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="chat" element={<ChatPage />} />
          </Route>

          {/* Dashboard Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
             <Route index element={<DashboardIndex />} />
             
             {/* Patient Routes */}
             <Route path="patient" element={<ProtectedRoute allowedRoles={[UserRole.PATIENT]}><Outlet/></ProtectedRoute>}>
                <Route index element={<PatientDashboard />} />
                <Route path="health-status" element={<HealthStatusPage />} />
                <Route path="appointments" element={<AppointmentsPage />} />
                <Route path="profile" element={<PatientProfilePage />} />
                <Route path="ai-tools" element={<AIToolsPage />} />
                <Route path="settings" element={<SettingsPage />} />
             </Route>
             
             {/* Doctor Routes */}
              <Route path="doctor" element={<ProtectedRoute allowedRoles={[UserRole.DOCTOR]}><Outlet/></ProtectedRoute>}>
                <Route index element={<DoctorDashboard />} />
                <Route path="appointments" element={<AppointmentsPage />} />
                <Route path="availability" element={<DoctorAvailabilityPage />} />
                <Route path="meetings" element={<DoctorMeetingsPage />} />
                <Route path="settings" element={<SettingsPage />} />
             </Route>

             {/* Admin Routes */}
             <Route path="admin" element={<ProtectedRoute allowedRoles={[UserRole.ADMIN]}><Outlet/></ProtectedRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<UsersManagementPage />} />
                <Route path="doctors" element={<DoctorsManagementPage />} />
                <Route path="articles" element={<AdminArticlesManagementPage />} />
                <Route path="appointments" element={<AdminAppointmentsPage />} />
                <Route path="notifications" element={<AdminNotificationsPage />} />
                <Route path="settings" element={<SettingsPage />} />
             </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}

export default App;