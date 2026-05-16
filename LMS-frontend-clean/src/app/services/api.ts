const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Lỗi khi gọi API ${url}`);
  }

  return data as T;
}

function unwrapData<T>(response: T | { success?: boolean; data?: T }): T {
  if (
    response &&
    typeof response === "object" &&
    "data" in response &&
    (response as { data?: T }).data !== undefined
  ) {
    return (response as { data: T }).data;
  }

  return response as T;
}

function uniqueBy<T>(items: T[], getKey: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = getKey(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export type UserRole = "Student" | "Lecturer" | "Admin";

export type LoginResponse = {
  success: boolean;
  message?: string;
  user?: {
    MaSoTaiKhoan: string;
    TenDangNhap: string;
    Email: string;
    HoVaTen: string;
    VaiTro: UserRole;
    TrangThaiTaiKhoan?: "Active" | "Locked" | string;
  };
};

export type StudentByFaculty = {
  MaSoTaiKhoan: string;
  HoVaTen: string;
  Email: string;
  KhoaChuyenNganh: string;
  NienKhoa: string;
};

export type CourseSubmissionStatistic = {
  MaKhoaHoc: string;
  TenKhoaHoc: string;
  SoLuongBaiNop: number;
  DiemTrungBinh: number | null;
  SoBaiTreHan: number;
};

export type BaiTap = {
  MaBaiTap: string;
  TenBaiTap: string;
  NoiDungDeBai?: string | null;
  ThoiHanLamBai: string;
  ThoiGianGioiHan?: number | null;
  DiemToiDa: number;
  MaSoLop: string;
  MaKhoaHoc?: string;
  TenKhoaHoc?: string;
  HocKyTrienKhai?: string;
  TenGiangVien?: string;
};

export type BaiNop = {
  MaBaiNop: string;
  MaBaiTap: string;
  MaSoTaiKhoanSV: string;
  MaTaiLieu: string;
  DiemSo: number | null;
  ThoiGianThucHienThucTe: number;
  ThoiGianNopBai: string;
  TrangThai: "DungHan" | "TreHan" | string;
};

export type BaiNopDisplay = BaiNop & {
  TenBaiTap?: string;
  HoTenSinhVien?: string;
  HoVaTen?: string;
  Email?: string;
  TenTaiLieu?: string;
};

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: "assignment" | "grade" | "announcement" | "forum" | "system";
  createdAt: string;
  read: boolean;
  sourceType?: string;
  sourceId?: string;
};

export type TeachingClass = {
  MaSoTaiKhoanGV: string;
  TenGiangVien: string;
  MaSoLop: string;
  MaKhoaHoc: string;
  TenKhoaHoc: string;
  HocKyTrienKhai: string;
};

export type BaiNopView = BaiNopDisplay;

export type StudentInAssignment = {
  MaSoTaiKhoanSV: string;
  HoVaTen: string;
  Email?: string;
  KhoaChuyenNganh?: string;
  NienKhoa?: string;
};

export type SubmissionDemoData = {
  assignments: BaiTap[];
  selectedAssignment: BaiTap | null;
  students: StudentInAssignment[];
  submissions: BaiNopDisplay[];
};

export type StudentScore = {
  MaSoTaiKhoanSV?: string;
  TongDiem?: number | null;
  DiemTrungBinh?: number | null;
};

export type CourseSummary = {
  id: string;
  code: string;
  name: string;
  semester: string;
  description: string;
  lecturerName: string;
  studentCount: number;
  assignmentCount: number;
};

export type DashboardSummary = {
  totalAssignments: number;
  totalSubmissions: number;
  totalGraded: number;
  totalLate: number;
  averageGrade: number;
  totalCourses: number;
  totalStudents: number;
};

export type ForumPostItem = {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorRole: "Student" | "Lecturer" | "Admin";
  createdAt: string;
  views: number;
  replyCount: number;
};

export type DisplayUser = {
  id: string;
  username: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string;
  enrollmentYear?: string;
  accountStatus: "Active" | "Locked" | string;
  joinedAt: string;
};

export type ApiMessage = {
  success: boolean;
  message?: string;
  error?: string;
};

export type StudentClass = {
  MaSoTaiKhoanSV: string;
  MaSoLop: string;
  NgayThamGia: string;
  MaKhoaHoc: string;
  TenKhoaHoc: string;
  HocKyTrienKhai: string;
};

export type CreateBaiTapPayload = {
  MaBaiTap: string;
  TenBaiTap: string;
  NoiDungDeBai: string | null;
  ThoiHanLamBai: string;
  ThoiGianGioiHan: number | null;
  DiemToiDa: number;
  MaSoLop: string;
};


function num(value: unknown, fallback = 0): number {
  const result = Number(value);
  return Number.isFinite(result) ? result : fallback;
}

function getCourseId(assignment: BaiTap): string {
  return assignment.MaKhoaHoc || assignment.MaSoLop || "UNKNOWN";
}

function getCourseName(assignment: BaiTap): string {
  return assignment.TenKhoaHoc || assignment.MaKhoaHoc || assignment.MaSoLop || "Chưa xác định";
}

async function getAllStudentsFromKnownFaculties(): Promise<StudentByFaculty[]> {
  const faculties = [
    "Khoa hoc may tinh",
    "Ky thuat may tinh",
    "Cong nghe phan mem",
    "He thong thong tin",
  ];

  const results = await Promise.allSettled(
    faculties.map((faculty) => api.getStudentsByFaculty(faculty))
  );

  const students = results.flatMap((result) =>
    result.status === "fulfilled" ? result.value : []
  );

  return uniqueBy(students, (student) => student.MaSoTaiKhoan);
}

export const api = {
  login: (username: string, password: string) =>
    request<LoginResponse>("/api/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  getStudentsByFaculty: (khoa: string) =>
    request<StudentByFaculty[]>(`/api/list?khoa=${encodeURIComponent(khoa)}`),

  getSubmissionStatistics: (tenKhoaHoc = "", minBaiNop = 1) =>
    request<CourseSubmissionStatistic[]>(
      `/api/statistics?tenKhoaHoc=${encodeURIComponent(tenKhoaHoc)}&minBaiNop=${minBaiNop}`
    ),

  getStudentScore: async (maSoTaiKhoanSV: string) => {
    const response = await request<StudentScore | { success: boolean; data: StudentScore }>(
      `/api/student-score?maSoTaiKhoanSV=${encodeURIComponent(maSoTaiKhoanSV)}`
    );
    return unwrapData(response);
  },

  getBaiTap: async () => {
    const response = await request<BaiTap[] | { success: boolean; data: BaiTap[] }>("/api/baitap");
    return unwrapData(response) || [];
  },

  getBaiTapList: async () => api.getBaiTap(),

  createBaiTap: (payload: BaiTap) =>
    request<ApiMessage>("/api/baitap", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getBaiNop: async (maBaiTap?: string) => {
    const url = maBaiTap
      ? `/api/bainop?maBaiTap=${encodeURIComponent(maBaiTap)}`
      : "/api/bainop";
    const response = await request<BaiNopDisplay[] | { success: boolean; data: BaiNopDisplay[] }>(url);
    return unwrapData(response) || [];
  },

  getBaiNopList: async (maBaiTap?: string) => api.getBaiNop(maBaiTap),

  createBaiNop: (payload: BaiNop) =>
    request<ApiMessage>("/api/bainop", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateBaiNop: (maBaiNop: string, payload: Omit<BaiNop, "MaBaiNop" | "MaBaiTap" | "MaSoTaiKhoanSV">) =>
    request<ApiMessage>(`/api/bainop/${encodeURIComponent(maBaiNop)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteBaiNop: (maBaiNop: string) =>
    request<ApiMessage>(`/api/bainop/${encodeURIComponent(maBaiNop)}`, {
      method: "DELETE",
    }),

  getSubmissionDemoData: async (maBaiTap?: string) => {
    const url = maBaiTap
      ? `/api/submission-demo-data?maBaiTap=${encodeURIComponent(maBaiTap)}`
      : "/api/submission-demo-data";
    const response = await request<SubmissionDemoData | { success: boolean; data: SubmissionDemoData }>(url);
    const data = unwrapData(response);
    return {
      assignments: data?.assignments || [],
      selectedAssignment: data?.selectedAssignment || null,
      students: data?.students || [],
      submissions: data?.submissions || [],
    };
  },

  getCourses: async (): Promise<CourseSummary[]> => {
    const assignments = await api.getBaiTap();
    const grouped = new Map<string, BaiTap[]>();
  
    assignments.forEach((assignment) => {
      const courseId = getCourseId(assignment);
      grouped.set(courseId, [...(grouped.get(courseId) || []), assignment]);
    });
  
    return Array.from(grouped.entries()).map(([courseId, items]) => {
      const firstItem = items[0];
  
      return {
        id: courseId,
        code: courseId,
        name: getCourseName(firstItem),
        semester: firstItem.HocKyTrienKhai || "Chưa có học kỳ",
        description: `Khóa học có ${items.length} bài tập trong cơ sở dữ liệu.`,
        lecturerName: firstItem.TenGiangVien || "Chưa phân công",
        studentCount: 0,
        assignmentCount: items.length,
      };
    });
  },
  
  getCourseDetail: async (courseId: string) => {
    const [assignments, submissions] = await Promise.all([
      api.getBaiTap(),
      api.getBaiNop(),
    ]);
  
    const courseAssignments = assignments.filter(
      (assignment) =>
        getCourseId(assignment) === courseId || assignment.MaKhoaHoc === courseId
    );
  
    const firstItem = courseAssignments[0];
  
    const course = firstItem
      ? {
          id: getCourseId(firstItem),
          code: getCourseId(firstItem),
          name: getCourseName(firstItem),
          semester: firstItem.HocKyTrienKhai || "Chưa có học kỳ",
          description: `Khóa học có ${courseAssignments.length} bài tập trong cơ sở dữ liệu.`,
          lecturerName: firstItem.TenGiangVien || "Chưa phân công",
          studentCount: 0,
          assignmentCount: courseAssignments.length,
        }
      : null;
  
    return {
      course,
      assignments: courseAssignments,
      submissions: submissions.filter((submission) =>
        courseAssignments.some(
          (assignment) => assignment.MaBaiTap === submission.MaBaiTap
        )
      ),
    };
  },

  getTeachingClasses: async (maSoTaiKhoanGV: string): Promise<TeachingClass[]> => {
    const json = await request<{ success: boolean; data: TeachingClass[] }>(
      `/api/lecturer-classes?maSoTaiKhoanGV=${encodeURIComponent(maSoTaiKhoanGV)}`
    );
  
    return json.data || [];
  },

  getUsers: async (): Promise<DisplayUser[]> => {
    try {
      const response = await request<DisplayUser[] | { success: boolean; data: DisplayUser[] }>("/api/users");
      return unwrapData(response) || [];
    } catch {
      const students = await getAllStudentsFromKnownFaculties();
      return students.map((student) => ({
        id: student.MaSoTaiKhoan,
        username: student.MaSoTaiKhoan,
        email: student.Email,
        name: student.HoVaTen,
        role: "Student" as const,
        department: student.KhoaChuyenNganh,
        enrollmentYear: student.NienKhoa,
        accountStatus: "Active",
        joinedAt: new Date().toISOString(),
      }));
    }
  },

  getDashboardSummary: async (): Promise<DashboardSummary> => {
    const [assignments, submissions, students] = await Promise.all([
      api.getBaiTap().catch(() => []),
      api.getBaiNop().catch(() => []),
      getAllStudentsFromKnownFaculties().catch(() => []),
    ]);

    const graded = submissions.filter((item) => item.DiemSo !== null && item.DiemSo !== undefined);
    const averageGrade = graded.length
      ? graded.reduce((sum, item) => sum + num(item.DiemSo), 0) / graded.length
      : 0;

    return {
      totalAssignments: assignments.length,
      totalSubmissions: submissions.length,
      totalGraded: graded.length,
      totalLate: submissions.filter((item) => item.TrangThai === "TreHan").length,
      averageGrade,
      totalCourses: uniqueBy(assignments, getCourseId).length,
      totalStudents: students.length,
    };
  },

  getForumPosts: async (): Promise<ForumPostItem[]> => {
    const assignments = await api.getBaiTap().catch(() => []);
    return assignments.slice(0, 8).map((assignment, index) => ({
      id: `forum-${assignment.MaBaiTap}`,
      title: `Thảo luận về ${assignment.TenBaiTap}`,
      content: assignment.NoiDungDeBai || "Chưa có nội dung thảo luận chi tiết.",
      authorName: "Dữ liệu sinh từ bài tập trong CSDL",
      authorRole: index % 2 === 0 ? "Lecturer" : "Student",
      createdAt: assignment.ThoiHanLamBai,
      views: 0,
      replyCount: 0,
    }));
  },

  getNotifications: async (maSoTaiKhoan?: string): Promise<NotificationItem[]> => {
    if (!maSoTaiKhoan) return [];
  
    const json = await request<{ success: boolean; data: NotificationItem[] }>(
      `/api/notifications?maSoTaiKhoan=${encodeURIComponent(maSoTaiKhoan)}`
    );
  
    return json.data || [];
  },
  
  markNotificationRead: async (
    maSoThongBao: string,
    maSoTaiKhoan: string
  ): Promise<ApiMessage> => {
    return request<ApiMessage>(`/api/notifications/${maSoThongBao}/read`, {
      method: "PUT",
      body: JSON.stringify({ maSoTaiKhoan }),
    });
  },

  async getMyClasses(maSoTaiKhoanSV: string): Promise<StudentClass[]> {
    const res = await fetch(
      `${API_BASE_URL}/api/my-classes?maSoTaiKhoanSV=${encodeURIComponent(maSoTaiKhoanSV)}`
    );
  
    const json = await res.json();
  
    if (!res.ok || json.success === false) {
      throw new Error(json.message || json.error || "Không thể tải danh sách lớp của sinh viên");
    }
  
    return json.data || [];
  },
};



// Named exports for pages that import functions directly instead of using api.*
export const login = api.login;
export const getStudentsByFaculty = api.getStudentsByFaculty;
export const getSubmissionStatistics = api.getSubmissionStatistics;
export const getStudentScore = api.getStudentScore;
export const getBaiTap = api.getBaiTap;
export const getBaiTapList = api.getBaiTapList;
export const createBaiTap = api.createBaiTap;
export const getBaiNop = api.getBaiNop;
export const getBaiNopList = api.getBaiNopList;
export const createBaiNop = api.createBaiNop;
export const updateBaiNop = api.updateBaiNop;
export const deleteBaiNop = api.deleteBaiNop;
export const getSubmissionDemoData = api.getSubmissionDemoData;
export const getCourses = api.getCourses;
export const getCourseDetail = api.getCourseDetail;
export const getUsers = api.getUsers;
export const getDashboardSummary = api.getDashboardSummary;
export const getForumPosts = api.getForumPosts;
export const getNotifications = api.getNotifications;


export async function getUser(id: string): Promise<DisplayUser | null> {
  const users = await api.getUsers();
  return users.find((user) => user.id === id || user.username === id) || null;
}
