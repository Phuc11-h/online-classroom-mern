import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, CheckCircle2 } from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchData = async (keyword = '') => {
    setLoading(true);
    try {
      const params = keyword.trim() ? { search: keyword.trim() } : {};
      const res = await api.get('/courses', { params });
      setCourses(res.data.courses || []);

      if (user?.role === 'student') {
        const enrollRes = await api.get('/enrollments/my-courses');
        const ids = (enrollRes.data.enrollments || [])
          .map((e) => e.courseId?._id)
          .filter(Boolean);
        setEnrolledIds(ids);
      } else {
        setEnrolledIds([]);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Không tải được danh sách khóa học');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleEnroll = async (courseId) => {
    setMessage('');
    try {
      await api.post(`/enrollments/${courseId}`);
      setEnrolledIds((prev) => [...prev, courseId]);
      setMessage('Ghi danh khóa học thành công');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Không thể ghi danh khóa học');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Danh sách khóa học</h1>
          <p className="text-sm text-slate-500 mt-1">Khám phá lớp học, tài liệu và bài tập trực tuyến</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchData(search);
          }}
          className="flex items-center gap-2 w-full md:w-96"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên hoặc mô tả khóa học..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
          >
            Tìm
          </button>
        </form>
      </div>

      {message && (
        <div className="mb-5 p-3 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-800">
          {message}
        </div>
      )}

      {loading ? (
        <div className="text-slate-500 text-sm py-10 text-center">Đang tải khóa học...</div>
      ) : courses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          Chưa có khóa học nào phù hợp.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((course) => {
            const isEnrolled = enrolledIds.includes(course._id);
            return (
              <div
                key={course._id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                      {course.category || 'General'}
                    </span>
                    <span className="text-xs text-slate-500">
                      {course.materials?.length || 0} tài liệu
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{course.title}</h2>
                  <p className="text-sm text-slate-600 mt-1.5 line-clamp-3">{course.description}</p>
                  <p className="text-xs text-slate-400 mt-3">
                    Giảng viên: {course.teacherId?.name || 'Giảng viên'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    to={`/courses/${course._id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Chi tiết</span>
                  </Link>

                  {user?.role === 'student' && (
                    isEnrolled ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Đã ghi danh</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handleEnroll(course._id)}
                        className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 cursor-pointer"
                      >
                        Ghi danh
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
