# Online Classroom (MERN Stack)

Hệ thống lớp học trực tuyến xây dựng trên nền tảng MERN Stack (**MongoDB, Express.js, React, Node.js**) kết hợp **Vite** và **Tailwind CSS**, hỗ trợ xác thực **JWT**, phân quyền theo vai trò (**Student**, **Teacher**, **Admin**), ghi danh khóa học, quản lý tài liệu, nộp bài tập và chấm điểm.

## Cấu trúc dự án

- `backend/`: RESTful API viết bằng Node.js, Express và Mongoose kết nối MongoDB Atlas.
- `frontend/`: giao diện web xây dựng bằng React, Vite, React Router và Tailwind CSS.

## Khởi chạy dự án cục bộ


###1. Cài đặt và chạy Backend (cổng `5000`)

```bash
cd backend
npm install
npm run dev

###2. Cài đặt và chạy Frontend (cổng 5173)

cd frontend
npm install
npm run dev




###Sau khi cả hai tiến trình chạy xong, mở trình duyệt tại http://localhost:5173 để sử dụng.
