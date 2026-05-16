// Mock data for LMS system

export interface Course {
  id: string;
  name: string;
  code: string;
  description: string;
  lecturerId: string;
  lecturerName: string;
  semester: string;
  studentCount: number;
  thumbnail?: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  courseName: string;
  title: string;
  description: string;
  dueDate: Date;
  totalPoints: number;
  status: 'upcoming' | 'active' | 'overdue' | 'completed';
  submitted?: boolean;
  submittedAt?: Date;
  grade?: number;
  actualTimeSpent?: number; // Thời gian thực hiện thực tế (phút)
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  submittedAt: Date;
  file?: string;
  fileUrl?: string;
  grade?: number;
  feedback?: string;
  status: 'on-time' | 'late' | 'graded';
  actualTimeSpent?: number; // Thời gian thực hiện thực tế (phút)
}

export interface Document {
  id: string;
  courseId: string;
  title: string;
  type: 'pdf' | 'doc' | 'ppt' | 'video' | 'other';
  size: string;
  uploadedAt: Date;
  category: string;
  usedInSubmission?: boolean; // Đánh dấu tài liệu đã được dùng cho bài nộp
}

export interface ForumPost {
  id: string;
  courseId: string;
  authorId: string;
  authorName: string;
  authorRole: 'student' | 'lecturer';
  title: string;
  content: string;
  createdAt: Date;
  replies: ForumReply[];
  views: number;
}

export interface ForumReply {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'student' | 'lecturer';
  content: string;
  createdAt: Date;
  replies?: ForumReply[];
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'assignment' | 'grade' | 'announcement' | 'forum' | 'system';
  createdAt: Date;
  read: boolean;
  link?: string;
}

// Quan hệ sinh viên - khóa học (lớp)
export interface StudentCourseEnrollment {
  studentId: string;
  courseId: string;
  enrolledAt: Date;
}

// Interface cho giảng viên
export interface Lecturer {
  id: string;
  name: string;
  email: string;
  department: string;
}

// Interface cho người dùng (tất cả vai trò)
export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  role: 'student' | 'lecturer' | 'admin';
  department?: string; // Cho lecturer và student
  enrollmentYear?: string; // Cho student (Niên khóa)
  accountStatus: 'active' | 'locked';
  joinedAt: Date;
  lastActiveAt?: Date;
}

// Mock lecturers
export const mockLecturers: Lecturer[] = [
  { id: '2', name: 'Trần Thị B', email: 'lecturer1@edu.vn', department: 'Khoa Công nghệ Thông tin' },
  { id: 'L002', name: 'Nguyễn Văn C', email: 'lecturer2@edu.vn', department: 'Khoa Công nghệ Thông tin' },
  { id: 'L003', name: 'Lê Thị D', email: 'lecturer3@edu.vn', department: 'Khoa Toán - Tin' },
  { id: 'L004', name: 'Phạm Minh E', email: 'lecturer4@edu.vn', department: 'Khoa Công nghệ Thông tin' },
];

// Mock student-course enrollments
export const mockEnrollments: StudentCourseEnrollment[] = [
  { studentId: '1', courseId: 'c1', enrolledAt: new Date('2026-01-15') },
  { studentId: '1', courseId: 'c2', enrolledAt: new Date('2026-01-15') },
  { studentId: '1', courseId: 'c3', enrolledAt: new Date('2026-01-15') },
  { studentId: '4', courseId: 'c1', enrolledAt: new Date('2026-01-16') },
];

// Mock courses
export const mockCourses: Course[] = [
  {
    id: 'c1',
    name: 'Cơ sở dữ liệu',
    code: 'CS201',
    description: 'Học về thiết kế và quản lý cơ sở dữ liệu',
    lecturerId: '2',
    lecturerName: 'Trần Thị B',
    semester: 'HK2 2025-2026',
    studentCount: 45,
  },
  {
    id: 'c2',
    name: 'Lập trình Web',
    code: 'CS301',
    description: 'Phát triển ứng dụng web với React và Node.js',
    lecturerId: '2',
    lecturerName: 'Trần Thị B',
    semester: 'HK2 2025-2026',
    studentCount: 38,
  },
  {
    id: 'c3',
    name: 'Trí tuệ nhân tạo',
    code: 'CS401',
    description: 'Các thuật toán AI và Machine Learning',
    lecturerId: '2',
    lecturerName: 'Trần Thị B',
    semester: 'HK2 2025-2026',
    studentCount: 52,
  },
];

// Mock assignments
export const mockAssignments: Assignment[] = [
  {
    id: 'a1',
    courseId: 'c1',
    courseName: 'Cơ sở dữ liệu',
    title: 'Thiết kế database cho hệ thống LMS',
    description: 'Thiết kế ERD và tạo các bảng cho hệ thống quản lý học tập',
    dueDate: new Date('2026-05-20'),
    totalPoints: 100,
    status: 'active',
    submitted: true,
    submittedAt: new Date('2026-05-12 14:30'),
    actualTimeSpent: 120,
  },
  {
    id: 'a2',
    courseId: 'c2',
    courseName: 'Lập trình Web',
    title: 'Xây dựng React Components',
    description: 'Tạo các components cho ứng dụng todo list',
    dueDate: new Date('2026-05-10'),
    totalPoints: 100,
    status: 'completed',
    submitted: true,
    submittedAt: new Date('2026-05-09 10:30'),
    grade: 85,
    actualTimeSpent: 180,
  },
  {
    id: 'a3',
    courseId: 'c3',
    courseName: 'Trí tuệ nhân tạo',
    title: 'Implement Linear Regression',
    description: 'Cài đặt thuật toán hồi quy tuyến tính từ đầu',
    dueDate: new Date('2026-05-25'),
    totalPoints: 100,
    status: 'upcoming',
    submitted: false,
  },
  {
    id: 'a4',
    courseId: 'c1',
    courseName: 'Cơ sở dữ liệu',
    title: 'Tối ưu hóa truy vấn SQL',
    description: 'Phân tích và tối ưu các câu truy vấn phức tạp',
    dueDate: new Date('2026-05-08'),
    totalPoints: 100,
    status: 'completed',
    submitted: true,
    submittedAt: new Date('2026-05-07 16:00'),
    grade: 92,
    actualTimeSpent: 150,
  },
];

// Mock submissions
export const mockSubmissions: Submission[] = [
  {
    id: 's1',
    assignmentId: 'a1',
    studentId: '1',
    studentName: 'Nguyễn Văn A',
    submittedAt: new Date('2026-05-12 14:30'),
    file: 'database_design.pdf',
    fileUrl: '/uploads/database_design.pdf',
    status: 'on-time',
    actualTimeSpent: 120,
  },
  {
    id: 's2',
    assignmentId: 'a1',
    studentId: '4',
    studentName: 'Phạm Văn D',
    submittedAt: new Date('2026-05-13 09:15'),
    file: 'my_database.sql',
    fileUrl: '/uploads/my_database.sql',
    grade: 92,
    feedback: 'Thiết kế tốt, có normalization đầy đủ. Indexes được đặt hợp lý.',
    status: 'graded',
    actualTimeSpent: 150,
  },
  {
    id: 's3',
    assignmentId: 'a2',
    studentId: '1',
    studentName: 'Nguyễn Văn A',
    submittedAt: new Date('2026-05-09 10:30'),
    file: 'react_components.zip',
    fileUrl: '/uploads/react_components.zip',
    grade: 85,
    feedback: 'Components được viết tốt, tuy nhiên cần cải thiện state management.',
    status: 'graded',
    actualTimeSpent: 180,
  },
  {
    id: 's4',
    assignmentId: 'a4',
    studentId: '1',
    studentName: 'Nguyễn Văn A',
    submittedAt: new Date('2026-05-07 16:00'),
    file: 'sql_optimization.pdf',
    fileUrl: '/uploads/sql_optimization.pdf',
    grade: 92,
    feedback: 'Phân tích chi tiết, đề xuất tối ưu hợp lý với explain plan rõ ràng.',
    status: 'graded',
    actualTimeSpent: 150,
  },
  {
    id: 's5',
    assignmentId: 'a2',
    studentId: '4',
    studentName: 'Phạm Văn D',
    submittedAt: new Date('2026-05-10 08:45'),
    file: 'components_v2.zip',
    fileUrl: '/uploads/components_v2.zip',
    grade: 78,
    feedback: 'Code cần refactor, nhiều duplicate logic.',
    status: 'graded',
    actualTimeSpent: 200,
  },
];

// Mock documents
export const mockDocuments: Document[] = [
  {
    id: 'd1',
    courseId: 'c1',
    title: 'Bài giảng Database Design',
    type: 'pdf',
    size: '2.5 MB',
    uploadedAt: new Date('2026-05-01'),
    category: 'Lectures',
    usedInSubmission: false,
  },
  {
    id: 'd2',
    courseId: 'c1',
    title: 'SQL Tutorial',
    type: 'video',
    size: '150 MB',
    uploadedAt: new Date('2026-05-03'),
    category: 'Videos',
    usedInSubmission: false,
  },
];

// Mock forum posts
export const mockForumPosts: ForumPost[] = [
  {
    id: 'f1',
    courseId: 'c1',
    authorId: '1',
    authorName: 'Nguyễn Văn A',
    authorRole: 'student',
    title: 'Câu hỏi về Normalization',
    content: 'Cho em hỏi khi nào thì cần normalize đến 3NF ạ?',
    createdAt: new Date('2026-05-10'),
    views: 45,
    replies: [
      {
        id: 'fr1',
        authorId: '2',
        authorName: 'Trần Thị B',
        authorRole: 'lecturer',
        content: 'Khi bảng có functional dependencies phức tạp và có nguy cơ update anomalies.',
        createdAt: new Date('2026-05-10'),
        replies: [
          {
            id: 'fr2',
            authorId: '1',
            authorName: 'Nguyễn Văn A',
            authorRole: 'student',
            content: 'Cảm ơn thầy, em hiểu rồi ạ!',
            createdAt: new Date('2026-05-11'),
          },
        ],
      },
    ],
  },
];

// Mock notifications
export const mockNotifications: Notification[] = [
  {
    id: 'n1',
    userId: '1',
    title: 'Bài tập mới',
    message: 'Giảng viên đã tạo bài tập mới trong khóa học Cơ sở dữ liệu',
    type: 'assignment',
    createdAt: new Date('2026-05-13 10:00'),
    read: false,
  },
  {
    id: 'n2',
    userId: '1',
    title: 'Điểm đã được cập nhật',
    message: 'Bạn đã nhận được 85/100 cho bài tập React Components',
    type: 'grade',
    createdAt: new Date('2026-05-12 15:30'),
    read: false,
  },
  {
    id: 'n3',
    userId: '1',
    title: 'Thông báo từ hệ thống',
    message: 'Hệ thống sẽ bảo trì vào 2h sáng ngày 15/05',
    type: 'system',
    createdAt: new Date('2026-05-11 09:00'),
    read: true,
  },
  {
    id: 'n4',
    userId: '1',
    title: 'Phản hồi mới trong diễn đàn',
    message: 'Giảng viên đã trả lời câu hỏi của bạn về Normalization',
    type: 'forum',
    createdAt: new Date('2026-05-10 14:20'),
    read: true,
  },
];

// Mock users (all roles)
export const mockUsers: User[] = [
  {
    id: '1',
    username: 'nhu2212466',
    email: 'nhu@student.edu.vn',
    name: 'Nguyễn Văn A',
    role: 'student',
    department: 'Khoa Công nghệ Thông tin',
    enrollmentYear: '2022',
    accountStatus: 'active',
    joinedAt: new Date('2022-09-01'),
    lastActiveAt: new Date('2026-05-14'),
  },
  {
    id: '4',
    username: 'son2212937',
    email: 'son@student.edu.vn',
    name: 'Phạm Văn D',
    role: 'student',
    department: 'Khoa Công nghệ Thông tin',
    enrollmentYear: '2022',
    accountStatus: 'active',
    joinedAt: new Date('2022-09-01'),
    lastActiveAt: new Date('2026-05-13'),
  },
  {
    id: '5',
    username: 'linh2212888',
    email: 'linh@student.edu.vn',
    name: 'Trần Thị E',
    role: 'student',
    department: 'Khoa Toán - Tin',
    enrollmentYear: '2023',
    accountStatus: 'active',
    joinedAt: new Date('2023-09-01'),
    lastActiveAt: new Date('2026-05-12'),
  },
  {
    id: '2',
    username: 'gvnam',
    email: 'lecturer1@edu.vn',
    name: 'Trần Thị B',
    role: 'lecturer',
    department: 'Khoa Công nghệ Thông tin',
    accountStatus: 'active',
    joinedAt: new Date('2020-01-15'),
    lastActiveAt: new Date('2026-05-14'),
  },
  {
    id: 'L002',
    username: 'gvlinh',
    email: 'lecturer2@edu.vn',
    name: 'Nguyễn Văn C',
    role: 'lecturer',
    department: 'Khoa Công nghệ Thông tin',
    accountStatus: 'active',
    joinedAt: new Date('2019-06-01'),
    lastActiveAt: new Date('2026-05-13'),
  },
  {
    id: 'L003',
    username: 'gvhoa',
    email: 'lecturer3@edu.vn',
    name: 'Lê Thị D',
    role: 'lecturer',
    department: 'Khoa Toán - Tin',
    accountStatus: 'active',
    joinedAt: new Date('2021-02-10'),
    lastActiveAt: new Date('2026-05-14'),
  },
  {
    id: '3',
    username: 'adminbk',
    email: 'admin@edu.vn',
    name: 'Admin BK',
    role: 'admin',
    accountStatus: 'active',
    joinedAt: new Date('2018-01-01'),
    lastActiveAt: new Date('2026-05-15'),
  },
];
