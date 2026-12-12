import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';

export default function MyCoursesPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/enrollments/my-courses');
        setEnrollments(res.data.enrollments || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Lớp học của tôi</h1>
      <p className="text-sm text-slate-500 mb-6">Theo dõi tiến độ học tập và vào làm bài tập</p>

      {loading ? (
        <div className="text-sm text-slate-500 py-8">Đang tải dữ liệu...</div>
      ) : enrollments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <p className="text-slate-600 mb-4">Bạn chưa ghi danh khóa học nào.</p>
          <Link
            to="/"
            className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            Xem danh sách khóa học
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {enrollments.map((item) => {
            const c = item.courseId;
            if (!c) return null;
            return (
              <div key={item._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
                <h2 className="text-lg font-bold text-slate-900">{c.title}</h2>
                <p className="text-xs text-slate-500 mt-1">Giảng viên: {c.teacherId?.name || 'Giảng viên'}</p>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                    <span>Tiến độ tài liệu</span>
                    <span>{item.progress || 0}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all"
                      style={{ width: `${item.progress || 0}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <Link
                    to={`/courses/${c._id}`}
                    className="inline-block px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
                  >
                    Vào lớp học
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
