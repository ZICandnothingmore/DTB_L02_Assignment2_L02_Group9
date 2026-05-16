import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase credentials not found. Using mock data mode.');
  console.warn('To use real database, add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local');
}

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Database type definitions matching schema
export type Database = {
  public: {
    Tables: {
      nguoi_dung: {
        Row: {
          ma_so_tai_khoan: string;
          ten_dang_nhap: string;
          mat_khau: string;
          email: string;
          ho_va_ten: string;
          vai_tro: 'Student' | 'Lecturer' | 'Admin';
          ngay_tham_gia: string;
          thoi_gian_hoat_dong_gan_nhat: string | null;
          trang_thai_tai_khoan: 'Active' | 'Locked';
        };
        Insert: {
          ma_so_tai_khoan: string;
          ten_dang_nhap: string;
          mat_khau: string;
          email: string;
          ho_va_ten: string;
          vai_tro: 'Student' | 'Lecturer' | 'Admin';
          ngay_tham_gia?: string;
          thoi_gian_hoat_dong_gan_nhat?: string | null;
          trang_thai_tai_khoan?: 'Active' | 'Locked';
        };
        Update: {
          ma_so_tai_khoan?: string;
          ten_dang_nhap?: string;
          mat_khau?: string;
          email?: string;
          ho_va_ten?: string;
          vai_tro?: 'Student' | 'Lecturer' | 'Admin';
          ngay_tham_gia?: string;
          thoi_gian_hoat_dong_gan_nhat?: string | null;
          trang_thai_tai_khoan?: 'Active' | 'Locked';
        };
      };
      khoa_hoc: {
        Row: {
          ma_khoa_hoc: string;
          ten_khoa_hoc: string;
          hoc_ky_trien_khai: string;
          mo_ta: string | null;
        };
        Insert: {
          ma_khoa_hoc: string;
          ten_khoa_hoc: string;
          hoc_ky_trien_khai: string;
          mo_ta?: string | null;
        };
        Update: {
          ma_khoa_hoc?: string;
          ten_khoa_hoc?: string;
          hoc_ky_trien_khai?: string;
          mo_ta?: string | null;
        };
      };
      bai_tap: {
        Row: {
          ma_bai_tap: string;
          ten_bai_tap: string;
          noi_dung_de_bai: string;
          thoi_han_lam_bai: string;
          thoi_gian_gioi_han: number;
          diem_toi_da: number;
          ma_so_lop: string;
        };
        Insert: {
          ma_bai_tap: string;
          ten_bai_tap: string;
          noi_dung_de_bai: string;
          thoi_han_lam_bai: string;
          thoi_gian_gioi_han: number;
          diem_toi_da: number;
          ma_so_lop: string;
        };
        Update: {
          ma_bai_tap?: string;
          ten_bai_tap?: string;
          noi_dung_de_bai?: string;
          thoi_han_lam_bai?: string;
          thoi_gian_gioi_han?: number;
          diem_toi_da?: number;
          ma_so_lop?: string;
        };
      };
      bai_nop: {
        Row: {
          ma_bai_nop: string;
          ma_bai_tap: string;
          ma_so_tai_khoan_sv: string;
          ma_tai_lieu: string;
          diem_so: number | null;
          thoi_gian_thuc_hien_thuc_te: number;
          thoi_gian_nop_bai: string;
          trang_thai: 'DungHan' | 'TreHan';
        };
        Insert: {
          ma_bai_nop: string;
          ma_bai_tap: string;
          ma_so_tai_khoan_sv: string;
          ma_tai_lieu: string;
          diem_so?: number | null;
          thoi_gian_thuc_hien_thuc_te: number;
          thoi_gian_nop_bai?: string;
          trang_thai: 'DungHan' | 'TreHan';
        };
        Update: {
          ma_bai_nop?: string;
          ma_bai_tap?: string;
          ma_so_tai_khoan_sv?: string;
          ma_tai_lieu?: string;
          diem_so?: number | null;
          thoi_gian_thuc_hien_thuc_te?: number;
          thoi_gian_nop_bai?: string;
          trang_thai?: 'DungHan' | 'TreHan';
        };
      };
      tai_lieu: {
        Row: {
          ma_tai_lieu: string;
          ten_tai_lieu: string;
          dinh_dang_tep: string;
          thoi_gian_dang: string;
          dung_luong_tep: number;
          nguoi_dang: string;
          ma_khoa_hoc: string | null;
          ma_khoa_hoc_danh_muc: string | null;
          so_thu_tu_danh_muc: number | null;
        };
        Insert: {
          ma_tai_lieu: string;
          ten_tai_lieu: string;
          dinh_dang_tep: string;
          thoi_gian_dang?: string;
          dung_luong_tep: number;
          nguoi_dang: string;
          ma_khoa_hoc?: string | null;
          ma_khoa_hoc_danh_muc?: string | null;
          so_thu_tu_danh_muc?: number | null;
        };
        Update: {
          ma_tai_lieu?: string;
          ten_tai_lieu?: string;
          dinh_dang_tep?: string;
          thoi_gian_dang?: string;
          dung_luong_tep?: number;
          nguoi_dang?: string;
          ma_khoa_hoc?: string | null;
          ma_khoa_hoc_danh_muc?: string | null;
          so_thu_tu_danh_muc?: number | null;
        };
      };
      bai_dang: {
        Row: {
          ma_bai_dang: string;
          tieu_de_bai_dang: string;
          noi_dung: string;
          thoi_gian_dang_bai: string;
          so_luong_cau_tra_loi: number;
          ma_dien_dan: string;
          nguoi_dang_bai: string;
        };
        Insert: {
          ma_bai_dang: string;
          tieu_de_bai_dang: string;
          noi_dung: string;
          thoi_gian_dang_bai?: string;
          so_luong_cau_tra_loi?: number;
          ma_dien_dan: string;
          nguoi_dang_bai: string;
        };
        Update: {
          ma_bai_dang?: string;
          tieu_de_bai_dang?: string;
          noi_dung?: string;
          thoi_gian_dang_bai?: string;
          so_luong_cau_tra_loi?: number;
          ma_dien_dan?: string;
          nguoi_dang_bai?: string;
        };
      };
      cau_tra_loi: {
        Row: {
          ma_cau_tra_loi: string;
          noi_dung: string;
          thoi_gian_tra_loi: string;
          ma_bai_dang: string;
          nguoi_tra_loi: string;
          reply_to: string | null;
        };
        Insert: {
          ma_cau_tra_loi: string;
          noi_dung: string;
          thoi_gian_tra_loi?: string;
          ma_bai_dang: string;
          nguoi_tra_loi: string;
          reply_to?: string | null;
        };
        Update: {
          ma_cau_tra_loi?: string;
          noi_dung?: string;
          thoi_gian_tra_loi?: string;
          ma_bai_dang?: string;
          nguoi_tra_loi?: string;
          reply_to?: string | null;
        };
      };
    };
  };
};
