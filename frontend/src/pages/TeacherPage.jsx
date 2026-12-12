import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';

export default function TeacherPage() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);

  const [newCourse, setNewCourse] = useState({ title: '', description: '', category: 'Web Development' });
  const [newMaterial, setNewMaterial] = useState({ title: '', type: 'reading', url: '', file: null });
  const [newAssignment, setNewAssignment] = useState({ title: '', description: '', dueDate: '' });
  const [gradeInputs, setGradeInputs] = useState({});
  const [notice, setNotice] = useState('');

  const loadCourses = async () => {
    try {
      const res = await api.get('/courses/my-teaching');
      const list = res.data.courses || [];
      setCourses(list);
      if (list.length > 0 && !selectedCourseId) {
        setSelectedCourseId(list[0]._id);
      }
    } catch (err) {
      setNotice(err.response?.data?.message || 'Không tải được danh sách lớp giảng dạy');
    }
  };

  const loadCourseExtras = async (courseId) => {
    if (!courseId) return;
    try {
      const [detailRes, studentRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/courses/${courseId}/students`),
      ]);
      setAssignments(detailRes.data.assignments || []);
      setStudents(studentRes.data.enrollments || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      loadCourseExtras(selectedCourseId);
    }
  }, [selectedCourseId]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setNotice('');
    try {
      const res = await api.post('/courses', newCourse);
      setNewCourse({ title: '', description: '', category: 'Web Development' });
      setNotice('Đã tạo khóa học mới');
      await loadCourses();
      setSelectedCourseId(res.data.course._id);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Tạo khóa học thất bại');
    }
  };

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    setNotice('');
    const formData = new FormData();
    formData.append('title', newMaterial.title);
    formData.append('type', newMaterial.type);
    if (newMaterial.url) formData.append('url', newMaterial.url);
    if (newMaterial.file) formData.append('file', newMaterial.file);

    try {
      await api.post(`/courses/${selectedCourseId}/materials`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setNewMaterial({ title: '', type: 'reading', url: '', file: null });
      setNotice('Đã thêm tài liệu');
      loadCourseExtras(selectedCourseId);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Thêm tài liệu thất bại');
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    setNotice('');
    try {
      await api.post(`/assignments/course/${selectedCourseId}`, newAssignment);
      setNewAssignment({ title: '', description: '', dueDate: '' });
      setNotice('Đã giao bài tập mới');
      loadCourseExtras(selectedCourseId);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Giao bài tập thất bại');
    }
  };

  const handleGrade = async (assignmentId, submissionId) => {
    const key = `${assignmentId}_${submissionId}`;
    const payload = gradeInputs[key] || {};
    setNotice('');
    try {
      await api.patch(`/assignments/${assignmentId}/submissions/${submissionId}/grade`, {
        grade: payload.grade,
        feedback: payload.feedback || '',
      });
      setNotice('Đã lưu điểm bài nộp');
      loadCourseExtras(selectedCourseId);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Chấm điểm thất bại');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Khu vực giảng dạy</h1>
        <p className="text-sm text-slate-500 mt-1">Tạo khóa học, đăng tài liệu, giao bài tập và chấm điểm</p>
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-800">{notice}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleCreateCourse} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Tạo khóa học mới</h2>
          <input
            type="text"
            required
            value={newCourse.title}
            onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
            placeholder="Tên khóa học (VD: Lập trình Web MERN)"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="text"
            value={newCourse.category}
            onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
            placeholder="Danh mục"
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <textarea
            rows={3}
            required
            value={newCourse.description}
            onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
            placeholder="Mô tả nội dung khóa học..."
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 cursor-pointer"
          >
            Tạo khóa học
          </button>
        </form>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Khóa học đang quản lý</h2>
          {courses.length === 0 ? (
            <p className="text-sm text-slate-500">Bạn chưa tạo khóa học nào.</p>
          ) : (
            <div className="space-y-2">
              {courses.map((c) => (
                <div
                  key={c._id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                    c._id === selectedCourseId ? 'border-blue-500 bg-blue-50/40' : 'border-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCourseId(c._id)}
                    className="text-left font-medium text-slate-900 text-sm cursor-pointer"
                  >
                    {c.title}
                  </button>
                  <Link to={`/courses/${c._id}`} className="text-xs text-blue-600 hover:underline">
                    Xem trang lớp
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedCourseId && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleAddMaterial} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h2 className="text-lg font-bold text-slate-900">Thêm tài liệu vào lớp</h2>
              <input
                type="text"
                required
                value={newMaterial.title}
                onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
                placeholder="Tiêu đề tài liệu"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <select
                value={newMaterial.type}
                onChange={(e) => setNewMaterial({ ...newMaterial, type: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="reading">reading</option>
                <option value="pdf">pdf</option>
                <option value="video">video</option>
              </select>
              <input
                type="text"
                value={newMaterial.url}
                onChange={(e) => setNewMaterial({ ...newMaterial, url: e.target.value })}
                placeholder="Hoặc dán link tài liệu (nếu không tải file)"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="file"
                onChange={(e) => setNewMaterial({ ...newMaterial, file: e.target.files?.[0] || null })}
                className="text-xs text-slate-600"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
              >
                Lưu tài liệu
              </button>
            </form>

            <form onSubmit={handleCreateAssignment} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h2 className="text-lg font-bold text-slate-900">Giao bài tập mới</h2>
              <input
                type="text"
                required
                value={newAssignment.title}
                onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                placeholder="Tên bài tập"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <textarea
                rows={2}
                required
                value={newAssignment.description}
                onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
                placeholder="Yêu cầu bài tập..."
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="date"
                required
                value={newAssignment.dueDate}
                onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 cursor-pointer"
              >
                Giao bài tập
              </button>
            </form>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-3">
              Sinh viên đã ghi danh ({students.length})
            </h2>
            {students.length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có sinh viên ghi danh lớp này.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-sm">
                {students.map((s) => (
                  <div key={s._id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-medium text-slate-900">{s.studentId?.name}</span>{' '}
                      <span className="text-slate-500">({s.studentId?.email})</span>
                    </div>
                    <span className="text-xs font-semibold text-blue-700">Tiến độ: {s.progress || 0}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Bài nộp của sinh viên</h2>
            {assignments.length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có bài tập nào.</p>
            ) : (
              assignments.map((a) => (
                <div key={a._id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="font-bold text-slate-900">{a.title}</div>
                  {(a.submissions || []).length === 0 ? (
                    <p className="text-xs text-slate-500">Chưa có sinh viên nộp bài này.</p>
                  ) : (
                    (a.submissions || []).map((sub) => {
                      const key = `${a._id}_${sub._id}`;
                      const val = gradeInputs[key] || {
                        grade: sub.grade ?? '',
                        feedback: sub.feedback ?? '',
                      };
                      return (
                        <div key={sub._id} className="bg-slate-50 rounded-lg p-3 space-y-2 text-xs">
                          <div className="font-semibold text-slate-800">
                            {sub.studentId?.name} ({sub.studentId?.email})
                          </div>
                          <div className="text-slate-700">{sub.contentText || '(Không có nội dung chữ)'}</div>
                          {sub.fileUrl && (
                            <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline block">
                              Tệp đính kèm: {sub.fileUrl}
                            </a>
                          )}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="number"
                              min="0"
                              max="10"
                              step="0.5"
                              value={val.grade}
                              onChange={(e) =>
                                setGradeInputs((prev) => ({
                                  ...prev,
                                  [key]: { ...val, grade: e.target.value },
                                }))
                              }
                              placeholder="Điểm (0-10)"
                              className="w-28 px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                            />
                            <input
                              type="text"
                              value={val.feedback}
                              onChange={(e) =>
                                setGradeInputs((prev) => ({
                                  ...prev,
                                  [key]: { ...val, feedback: e.target.value },
                                }))
                              }
                              placeholder="Nhận xét"
                              className="flex-1 min-w-44 px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => handleGrade(a._id, sub._id)}
                              className="px-3 py-1.5 rounded bg-emerald-600 text-white font-semibold hover:bg-emerald-700 cursor-pointer"
                            >
                              Chấm điểm
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
