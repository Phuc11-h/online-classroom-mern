import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, CheckCircle, Upload } from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [files, setFiles] = useState({});
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/courses/${id}`);
      setCourse(res.data.course);
      setAssignments(res.data.assignments || []);

      if (user?.role === 'student') {
        const enrollRes = await api.get('/enrollments/my-courses');
        const found = (enrollRes.data.enrollments || []).find((e) => e.courseId?._id === id);
        setEnrollment(found || null);
      }
    } catch (err) {
      setNotice(err.response?.data?.message || 'Không tải được chi tiết khóa học');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id, user]);

  const handleMarkDone = async (materialId) => {
    setNotice('');
    try {
      const res = await api.patch(`/enrollments/${id}/progress`, { materialId });
      setEnrollment((prev) => ({ ...(prev || {}), ...res.data.enrollment }));
      setNotice(`Đã cập nhật tiến độ: ${res.data.enrollment.progress}%`);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Cập nhật tiến độ thất bại');
    }
  };

  const handleSubmitAssignment = async (e, assignmentId) => {
    e.preventDefault();
    setNotice('');
    const formData = new FormData();
    formData.append('contentText', answers[assignmentId] || '');
    if (files[assignmentId]) {
      formData.append('file', files[assignmentId]);
    }
    try {
      await api.post(`/assignments/${assignmentId}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setNotice('Nộp bài tập thành công');
      loadDetail();
    } catch (err) {
      setNotice(err.response?.data?.message || 'Nộp bài thất bại');
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-8 text-sm text-slate-500">Đang tải...</div>;
  if (!course) return <div className="max-w-5xl mx-auto px-4 py-8 text-sm text-red-600">Không tìm thấy khóa học.</div>;

  const completedSet = new Set((enrollment?.completedMaterials || []).map(String));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
          {course.category || 'General'}
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">{course.title}</h1>
        <p className="text-slate-600 mt-2">{course.description}</p>
        <p className="text-xs text-slate-500 mt-3">Giảng viên: {course.teacherId?.name || 'Giảng viên'}</p>
        {user?.role === 'student' && enrollment && (
          <p className="text-sm font-semibold text-blue-700 mt-3">
            Tiến độ hiện tại: {enrollment.progress || 0}%
          </p>
        )}
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-800">{notice}</div>
      )}

      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Tài liệu học tập</h2>
        {course.materials?.length ? (
          <div className="space-y-3">
            {course.materials.map((m) => {
              const done = completedSet.has(String(m._id));
              return (
                <div
                  key={m._id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                    <div>
                      <div className="font-medium text-slate-900">{m.title}</div>
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-blue-600 hover:underline break-all"
                      >
                        {m.url}
                      </a>
                    </div>
                  </div>

                  {user?.role === 'student' && enrollment && (
                    <button
                      type="button"
                      onClick={() => handleMarkDone(m._id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        done
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>{done ? 'Đã hoàn thành' : 'Đánh dấu xong'}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Chưa có tài liệu nào trong khóa học này.</p>
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Bài tập</h2>
        {assignments.length ? (
          <div className="space-y-5">
            {assignments.map((a) => {
              const mySub = (a.submissions || []).find(
                (s) => String(s.studentId?._id || s.studentId) === String(user?._id)
              );
              return (
                <div key={a._id} className="p-4 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-slate-900">{a.title}</h3>
                    <span className="text-xs text-slate-500">
                      Hạn nộp: {new Date(a.dueDate).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">{a.description}</p>

                  {mySub && (
                    <div className="p-3 rounded-lg bg-slate-50 text-xs text-slate-700 space-y-1">
                      <div>
                        <strong>Bài đã nộp:</strong> {mySub.contentText || '(Chỉ đính kèm file)'}
                      </div>
                      <div>
                        <strong>Điểm:</strong> {mySub.grade !== null && mySub.grade !== undefined ? `${mySub.grade}/10` : 'Chưa chấm'}
                      </div>
                      {mySub.feedback && (
                        <div>
                          <strong>Nhận xét:</strong> {mySub.feedback}
                        </div>
                      )}
                    </div>
                  )}

                  {user?.role === 'student' && (
                    <form onSubmit={(e) => handleSubmitAssignment(e, a._id)} className="space-y-2.5 pt-2">
                      <textarea
                        rows={2}
                        value={answers[a._id] || ''}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, [a._id]: e.target.value }))}
                        placeholder="Nhập nội dung bài làm hoặc link..."
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <input
                          type="file"
                          onChange={(e) =>
                            setFiles((prev) => ({ ...prev, [a._id]: e.target.files?.[0] || null }))
                          }
                          className="text-xs text-slate-600"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{mySub ? 'Nộp lại bài' : 'Nộp bài'}</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-500">Chưa có bài tập nào cho khóa học này.</p>
        )}
      </section>
    </div>
  );
}
