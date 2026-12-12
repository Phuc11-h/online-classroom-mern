import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, GraduationCap, LogOut, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-slate-900 text-lg">
          <GraduationCap className="w-6 h-6 text-blue-600" />
          <span>Online Classroom</span>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link to="/" className="text-slate-600 hover:text-blue-600 flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            <span>Khóa học</span>
          </Link>

          {user?.role === 'student' && (
            <Link to="/my-courses" className="text-slate-600 hover:text-blue-600">
              Lớp của tôi
            </Link>
          )}

          {(user?.role === 'teacher' || user?.role === 'admin') && (
            <Link to="/teacher" className="text-slate-600 hover:text-blue-600">
              Giảng dạy
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link to="/admin" className="text-slate-600 hover:text-blue-600 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Quản trị</span>
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden sm:flex items-center gap-1.5 text-sm text-slate-700 bg-slate-100 px-3 py-1.5 rounded-full">
                <User className="w-4 h-4 text-blue-600" />
                <span>{user.name}</span>
                <span className="text-xs uppercase text-blue-700 font-semibold">({user.role})</span>
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
