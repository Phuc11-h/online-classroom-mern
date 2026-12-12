import { useEffect, useState } from 'react';
import api from '../api/api';

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catName, setCatName] = useState('');
  const [notice, setNotice] = useState('');

  const loadAdminData = async () => {
    try {
      const [uRes, cRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/categories'),
      ]);
      setUsers(uRes.data.users || []);
      setCategories(cRes.data.categories || []);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Không tải được dữ liệu quản trị');
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      const res = await api.post('/admin/categories', { name: catName.trim() });
      setCategories(res.data.categories || []);
      setCatName('');
      setNotice('Đã thêm danh mục');
    } catch (err) {
      setNotice(err.response?.data?.message || 'Thêm danh mục thất bại');
    }
  };

  const handleToggleUser = async (userId) => {
    try {
      const res = await api.patch(`/admin/users/${userId}/status`);
      setNotice(res.data.message || 'Đã cập nhật trạng thái tài khoản');
      loadAdminData();
    } catch (err) {
      setNotice(err.response?.data?.message || 'Cập nhật trạng thái thất bại');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Bảng quản trị hệ thống</h1>
        <p className="text-sm text-slate-500 mt-1">Quản lý danh mục khóa học và trạng thái tài khoản</p>
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-800">{notice}</div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Danh mục khóa học</h2>
        <form onSubmit={handleAddCategory} className="flex gap-2 max-w-md">
          <input
            type="text"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Tên danh mục mới..."
            className="flex-1 px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 cursor-pointer"
          >
            Thêm
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <span key={c} className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
              {c}
            </span>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Danh sách người dùng ({users.length})</h2>
        <div className="divide-y divide-slate-100 text-sm">
          {users.map((u) => (
            <div key={u._id} className="py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-slate-900">{u.name}</span>{' '}
                <span className="text-slate-500">({u.email})</span>{' '}
                <span className="text-xs uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">{u.role}</span>
              </div>
              <button
                type="button"
                onClick={() => handleToggleUser(u._id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  u.isActive
                    ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                {u.isActive ? 'Khóa tài khoản' : 'Mở khóa'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
