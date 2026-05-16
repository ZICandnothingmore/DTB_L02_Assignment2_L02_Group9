import { supabase } from '../lib/supabase';
import { mockUsers, mockCourses, mockAssignments, mockSubmissions, mockDocuments } from '../data/mockData';

// Helper to check if Supabase is available
const isSupabaseAvailable = () => supabase !== null;

// =====================================================
// USER SERVICES
// =====================================================

export interface User {
  ma_so_tai_khoan: string;
  ten_dang_nhap: string;
  mat_khau: string;
  email: string;
  ho_va_ten: string;
  vai_tro: 'Student' | 'Lecturer' | 'Admin';
  ngay_tham_gia: string;
  thoi_gian_hoat_dong_gan_nhat?: string;
  trang_thai_tai_khoan: 'Active' | 'Locked';
}

export interface Student {
  ma_so_tai_khoan: string;
  nien_khoa: string;
  khoa_chuyen_nganh: string;
}

export interface Lecturer {
  ma_so_tai_khoan: string;
  khoa_chuyen_nganh: string;
}

export async function getUser(username: string, password: string) {
  if (!isSupabaseAvailable()) {
    // Fallback to mock data
    const user = mockUsers.find(u => u.username === username);
    if (user && password === 'pass123') {
      return {
        ma_so_tai_khoan: user.id,
        ten_dang_nhap: user.username,
        mat_khau: password,
        email: user.email,
        ho_va_ten: user.name,
        vai_tro: user.role === 'student' ? 'Student' : user.role === 'lecturer' ? 'Lecturer' : 'Admin',
        ngay_tham_gia: user.joinedAt.toISOString(),
        thoi_gian_hoat_dong_gan_nhat: user.lastActiveAt?.toISOString(),
        trang_thai_tai_khoan: user.accountStatus === 'active' ? 'Active' : 'Locked',
      } as User;
    }
    return null;
  }

  const { data, error } = await supabase
    .from('nguoi_dung')
    .select('*')
    .eq('ten_dang_nhap', username)
    .eq('mat_khau', password)
    .single();

  if (error) throw error;
  return data;
}

export async function getAllUsers() {
  if (!isSupabaseAvailable()) {
    // Fallback to mock data
    return mockUsers.map(u => ({
      ma_so_tai_khoan: u.id,
      ten_dang_nhap: u.username,
      mat_khau: 'pass123',
      email: u.email,
      ho_va_ten: u.name,
      vai_tro: u.role === 'student' ? 'Student' : u.role === 'lecturer' ? 'Lecturer' : 'Admin',
      ngay_tham_gia: u.joinedAt.toISOString(),
      thoi_gian_hoat_dong_gan_nhat: u.lastActiveAt?.toISOString(),
      trang_thai_tai_khoan: u.accountStatus === 'active' ? 'Active' : 'Locked',
    } as User));
  }

  const { data, error } = await supabase
    .from('nguoi_dung')
    .select('*')
    .order('ngay_tham_gia', { ascending: false });

  if (error) throw error;
  return data;
}

export async function createUser(user: Omit<User, 'ngay_tham_gia' | 'thoi_gian_hoat_dong_gan_nhat'>) {
  if (!isSupabaseAvailable()) {
    // Mock mode - just return the user with timestamp
    console.log('Mock: Creating user', user);
    return {
      ...user,
      ngay_tham_gia: new Date().toISOString(),
      thoi_gian_hoat_dong_gan_nhat: null,
    } as User;
  }

  const { data, error } = await supabase
    .from('nguoi_dung')
    .insert([user])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateUser(ma_so_tai_khoan: string, updates: Partial<User>) {
  if (!isSupabaseAvailable()) {
    // Mock mode - just return the updates
    console.log('Mock: Updating user', ma_so_tai_khoan, updates);
    return { ma_so_tai_khoan, ...updates } as User;
  }

  const { data, error } = await supabase
    .from('nguoi_dung')
    .update(updates)
    .eq('ma_so_tai_khoan', ma_so_tai_khoan)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteUser(ma_so_tai_khoan: string) {
  if (!isSupabaseAvailable()) {
    // Mock mode - just log
    console.log('Mock: Deleting user', ma_so_tai_khoan);
    return;
  }

  const { error } = await supabase
    .from('nguoi_dung')
    .delete()
    .eq('ma_so_tai_khoan', ma_so_tai_khoan);

  if (error) throw error;
}

// =====================================================
// COURSE SERVICES
// =====================================================

export interface Course {
  ma_khoa_hoc: string;
  ten_khoa_hoc: string;
  hoc_ky_trien_khai: string;
  mo_ta?: string;
}

export async function getAllCourses() {
  if (!isSupabaseAvailable()) {
    // Fallback to mock data
    return mockCourses.map(c => ({
      ma_khoa_hoc: c.id,
      ten_khoa_hoc: c.name,
      hoc_ky_trien_khai: c.semester,
      mo_ta: c.description,
      phu_trach_khoa_hoc: [{
        giang_vien: {
          nguoi_dung: {
            ho_va_ten: c.lecturerName,
          }
        }
      }]
    }));
  }

  const { data, error } = await supabase
    .from('khoa_hoc')
    .select(`
      *,
      phu_trach_khoa_hoc (
        giang_vien (
          nguoi_dung (ho_va_ten)
        )
      )
    `);

  if (error) throw error;
  return data;
}

export async function getCourseById(ma_khoa_hoc: string) {
  const { data, error } = await supabase
    .from('khoa_hoc')
    .select(`
      *,
      phu_trach_khoa_hoc (
        giang_vien (
          nguoi_dung (ho_va_ten)
        )
      )
    `)
    .eq('ma_khoa_hoc', ma_khoa_hoc)
    .single();

  if (error) throw error;
  return data;
}

export async function getCoursesForStudent(ma_so_tai_khoan: string) {
  if (!isSupabaseAvailable()) {
    // Fallback to mock data - for students, return all courses they're enrolled in
    return mockCourses.map(c => ({
      khoa_hoc: {
        ma_khoa_hoc: c.id,
        ten_khoa_hoc: c.name,
        hoc_ky_trien_khai: c.semester,
        mo_ta: c.description,
        phu_trach_khoa_hoc: [{
          giang_vien: {
            nguoi_dung: {
              ho_va_ten: c.lecturerName,
            }
          }
        }]
      }
    }));
  }

  const { data, error } = await supabase
    .from('tham_gia_khoa_hoc')
    .select(`
      khoa_hoc (
        *,
        phu_trach_khoa_hoc (
          giang_vien (
            nguoi_dung (ho_va_ten)
          )
        )
      )
    `)
    .eq('ma_so_tai_khoan', ma_so_tai_khoan);

  if (error) throw error;
  return data.map(item => item.khoa_hoc);
}

export async function getCoursesForLecturer(ma_so_tai_khoan: string) {
  if (!isSupabaseAvailable()) {
    // Fallback to mock data - for lecturers, return courses they teach
    const lecturerCourses = mockCourses.filter(c => c.lecturerId === ma_so_tai_khoan);
    return lecturerCourses.map(c => ({
      khoa_hoc: {
        ma_khoa_hoc: c.id,
        ten_khoa_hoc: c.name,
        hoc_ky_trien_khai: c.semester,
        mo_ta: c.description,
      }
    }));
  }

  const { data, error } = await supabase
    .from('phu_trach_khoa_hoc')
    .select(`
      khoa_hoc (*)
    `)
    .eq('ma_so_tai_khoan_gv', ma_so_tai_khoan);

  if (error) throw error;
  return data.map(item => item.khoa_hoc);
}

export async function createCourse(course: Course) {
  if (!isSupabaseAvailable()) {
    // Mock mode - just return the course
    console.log('Mock: Creating course', course);
    return course;
  }

  const { data, error } = await supabase
    .from('khoa_hoc')
    .insert([course])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function assignLecturerToCourse(ma_so_tai_khoan_gv: string, ma_khoa_hoc: string) {
  if (!isSupabaseAvailable()) {
    // Mock mode - just log
    console.log('Mock: Assigning lecturer', ma_so_tai_khoan_gv, 'to course', ma_khoa_hoc);
    return { ma_so_tai_khoan_gv, ma_khoa_hoc };
  }

  const { data, error } = await supabase
    .from('phu_trach_khoa_hoc')
    .insert([{ ma_so_tai_khoan_gv, ma_khoa_hoc }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// =====================================================
// ASSIGNMENT SERVICES
// =====================================================

export interface Assignment {
  ma_bai_tap: string;
  ten_bai_tap: string;
  noi_dung_de_bai: string;
  thoi_han_lam_bai: string;
  thoi_gian_gioi_han: number;
  diem_toi_da: number;
  ma_so_lop: string;
}

export async function getAssignmentsByCourse(ma_khoa_hoc: string) {
  const { data, error } = await supabase
    .from('bai_tap')
    .select(`
      *,
      lop!inner (
        ma_khoa_hoc,
        khoa_hoc (ten_khoa_hoc)
      )
    `)
    .eq('lop.ma_khoa_hoc', ma_khoa_hoc);

  if (error) throw error;
  return data;
}

export async function getAssignmentsForStudent(ma_so_tai_khoan: string) {
  const { data, error } = await supabase
    .from('sinh_vien_lop')
    .select(`
      lop (
        bai_tap (
          *,
          lop (
            khoa_hoc (ten_khoa_hoc)
          )
        )
      )
    `)
    .eq('ma_so_tai_khoan_sv', ma_so_tai_khoan);

  if (error) throw error;

  const assignments = data.flatMap(item =>
    item.lop?.bai_tap || []
  );

  return assignments;
}

export async function createAssignment(assignment: Assignment) {
  const { data, error } = await supabase
    .from('bai_tap')
    .insert([assignment])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// =====================================================
// SUBMISSION SERVICES
// =====================================================

export interface Submission {
  ma_bai_nop: string;
  ma_bai_tap: string;
  ma_so_tai_khoan_sv: string;
  ma_tai_lieu: string;
  diem_so?: number;
  thoi_gian_thuc_hien_thuc_te: number;
  thoi_gian_nop_bai: string;
  trang_thai: 'DungHan' | 'TreHan';
}

export async function getSubmissionsByAssignment(ma_bai_tap: string) {
  const { data, error } = await supabase
    .from('bai_nop')
    .select(`
      *,
      sinh_vien (
        nguoi_dung (ho_va_ten)
      ),
      tai_lieu (ten_tai_lieu, dinh_dang_tep, dung_luong_tep)
    `)
    .eq('ma_bai_tap', ma_bai_tap);

  if (error) throw error;
  return data;
}

export async function getSubmissionsForStudent(ma_so_tai_khoan: string) {
  const { data, error } = await supabase
    .from('bai_nop')
    .select(`
      *,
      bai_tap (
        ten_bai_tap,
        diem_toi_da,
        thoi_han_lam_bai,
        lop (
          khoa_hoc (ten_khoa_hoc)
        )
      ),
      tai_lieu (ten_tai_lieu)
    `)
    .eq('ma_so_tai_khoan_sv', ma_so_tai_khoan);

  if (error) throw error;
  return data;
}

export async function createSubmission(submission: Submission) {
  const { data, error } = await supabase
    .from('bai_nop')
    .insert([submission])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function gradeSubmission(ma_bai_nop: string, diem_so: number) {
  const { data, error } = await supabase
    .from('bai_nop')
    .update({ diem_so })
    .eq('ma_bai_nop', ma_bai_nop)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// =====================================================
// DOCUMENT SERVICES
// =====================================================

export interface Document {
  ma_tai_lieu: string;
  ten_tai_lieu: string;
  dinh_dang_tep: string;
  thoi_gian_dang: string;
  dung_luong_tep: number;
  nguoi_dang: string;
  ma_khoa_hoc?: string;
  ma_khoa_hoc_danh_muc?: string;
  so_thu_tu_danh_muc?: number;
}

export async function getDocumentsByCourse(ma_khoa_hoc: string) {
  const { data, error } = await supabase
    .from('tai_lieu')
    .select('*')
    .eq('ma_khoa_hoc', ma_khoa_hoc)
    .order('thoi_gian_dang', { ascending: false });

  if (error) throw error;
  return data;
}

export async function createDocument(document: Document) {
  const { data, error } = await supabase
    .from('tai_lieu')
    .insert([document])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// =====================================================
// FORUM SERVICES
// =====================================================

export interface ForumPost {
  ma_bai_dang: string;
  tieu_de_bai_dang: string;
  noi_dung: string;
  thoi_gian_dang_bai: string;
  so_luong_cau_tra_loi: number;
  ma_dien_dan: string;
  nguoi_dang_bai: string;
}

export interface ForumReply {
  ma_cau_tra_loi: string;
  noi_dung: string;
  thoi_gian_tra_loi: string;
  ma_bai_dang: string;
  nguoi_tra_loi: string;
  reply_to?: string;
}

export async function getForumPostsByDienDan(ma_dien_dan: string) {
  const { data, error } = await supabase
    .from('bai_dang')
    .select(`
      *,
      nguoi_dung!nguoi_dang_bai (ho_va_ten, vai_tro)
    `)
    .eq('ma_dien_dan', ma_dien_dan)
    .order('thoi_gian_dang_bai', { ascending: false });

  if (error) throw error;
  return data;
}

export async function getRepliesByPost(ma_bai_dang: string) {
  const { data, error } = await supabase
    .from('cau_tra_loi')
    .select(`
      *,
      nguoi_dung!nguoi_tra_loi (ho_va_ten, vai_tro)
    `)
    .eq('ma_bai_dang', ma_bai_dang)
    .order('thoi_gian_tra_loi', { ascending: true });

  if (error) throw error;
  return data;
}

export async function createForumPost(post: Omit<ForumPost, 'thoi_gian_dang_bai' | 'so_luong_cau_tra_loi'>) {
  const { data, error } = await supabase
    .from('bai_dang')
    .insert([post])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function createForumReply(reply: Omit<ForumReply, 'thoi_gian_tra_loi'>) {
  const { data, error } = await supabase
    .from('cau_tra_loi')
    .insert([reply])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// =====================================================
// NOTIFICATION SERVICES
// =====================================================

export interface Notification {
  ma_so_thong_bao: string;
  source_type: 'Course' | 'Forum';
  source_id: string;
  tieu_de: string;
  noi_dung: string;
  thoi_diem_phat_sinh: string;
  ma_so_tai_khoan_qtv: string;
}

export async function getNotificationsForUser(ma_so_tai_khoan: string) {
  const { data, error } = await supabase
    .from('nhan_thong_bao')
    .select(`
      *,
      thong_bao (*)
    `)
    .eq('ma_so_tai_khoan', ma_so_tai_khoan)
    .order('thong_bao.thoi_diem_phat_sinh', { ascending: false });

  if (error) throw error;
  return data;
}

export async function markNotificationAsRead(ma_so_tai_khoan: string, ma_so_thong_bao: string) {
  const { data, error } = await supabase
    .from('nhan_thong_bao')
    .update({ trang_thai: 'Seen' })
    .eq('ma_so_tai_khoan', ma_so_tai_khoan)
    .eq('ma_so_thong_bao', ma_so_thong_bao)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// =====================================================
// STATISTICS SERVICES
// =====================================================

export async function getStudentStats(ma_so_tai_khoan: string) {
  // Tổng số khóa học
  const { count: courseCount } = await supabase
    .from('tham_gia_khoa_hoc')
    .select('*', { count: 'exact', head: true })
    .eq('ma_so_tai_khoan', ma_so_tai_khoan);

  // Tổng số bài nộp
  const { count: submissionCount } = await supabase
    .from('bai_nop')
    .select('*', { count: 'exact', head: true })
    .eq('ma_so_tai_khoan_sv', ma_so_tai_khoan);

  // Điểm trung bình
  const { data: submissions } = await supabase
    .from('bai_nop')
    .select('diem_so, bai_tap(diem_toi_da)')
    .eq('ma_so_tai_khoan_sv', ma_so_tai_khoan)
    .not('diem_so', 'is', null);

  let avgGrade = 0;
  if (submissions && submissions.length > 0) {
    const totalPercentage = submissions.reduce((sum, s) => {
      if (s.diem_so && s.bai_tap?.[0]?.diem_toi_da) {
        return sum + (s.diem_so / s.bai_tap[0].diem_toi_da) * 100;
      }
      return sum;
    }, 0);
    avgGrade = totalPercentage / submissions.length;
  }

  return {
    courseCount: courseCount || 0,
    submissionCount: submissionCount || 0,
    avgGrade: Math.round(avgGrade),
  };
}

export async function getLecturerStats(ma_so_tai_khoan: string) {
  // Tổng số khóa học phụ trách
  const { count: courseCount } = await supabase
    .from('phu_trach_khoa_hoc')
    .select('*', { count: 'exact', head: true })
    .eq('ma_so_tai_khoan_gv', ma_so_tai_khoan);

  // Tổng số sinh viên (từ các lớp trong khóa học)
  const { data: courses } = await supabase
    .from('phu_trach_khoa_hoc')
    .select('ma_khoa_hoc')
    .eq('ma_so_tai_khoan_gv', ma_so_tai_khoan);

  const courseIds = courses?.map(c => c.ma_khoa_hoc) || [];

  let studentCount = 0;
  if (courseIds.length > 0) {
    const { count } = await supabase
      .from('tham_gia_khoa_hoc')
      .select('*', { count: 'exact', head: true })
      .in('ma_khoa_hoc', courseIds);
    studentCount = count || 0;
  }

  return {
    courseCount: courseCount || 0,
    studentCount,
  };
}
