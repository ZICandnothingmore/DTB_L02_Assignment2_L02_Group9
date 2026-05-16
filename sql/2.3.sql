-- =====================================================
-- 2.3 STORED PROCEDURES
-- =====================================================

-- =========================================
-- Procedure 1: Danh sách sinh viên theo khoa
-- =========================================
DELIMITER $$

CREATE PROCEDURE sp_DanhSachSinhVienTheoKhoa(
    IN p_Khoa VARCHAR(100)
)
BEGIN
    SELECT 
        nd.MaSoTaiKhoan,
        nd.HoVaTen,
        nd.Email,
        sv.KhoaChuyenNganh,
        sv.NienKhoa
    FROM NguoiDung nd
    JOIN SinhVien sv 
        ON nd.MaSoTaiKhoan = sv.MaSoTaiKhoan
    WHERE sv.KhoaChuyenNganh = p_Khoa
    ORDER BY nd.HoVaTen ASC;
END $$

DELIMITER ;

-- =========================================
-- Procedure 2: Thống kê bài nộp theo khóa học
-- =========================================
DELIMITER $$

CREATE PROCEDURE sp_ThongKeBaiNopTheoKhoaHoc(
    IN p_TenKhoaHoc VARCHAR(100),
    IN p_MinBaiNop INT
)
BEGIN
    SELECT 
        kh.MaKhoaHoc,
        kh.TenKhoaHoc,
        COUNT(bn.MaBaiNop) AS SoLuongBaiNop,
        AVG(bn.DiemSo) AS DiemTrungBinh,
        SUM(CASE 
                WHEN bn.TrangThai = 'TreHan' THEN 1 
                ELSE 0 
            END) AS SoBaiTreHan
    FROM KhoaHoc kh
    JOIN Lop l 
        ON kh.MaKhoaHoc = l.MaKhoaHoc
    JOIN BaiTap bt 
        ON l.MaSoLop = bt.MaSoLop
    JOIN BaiNop bn 
        ON bt.MaBaiTap = bn.MaBaiTap
    WHERE kh.TenKhoaHoc LIKE CONCAT('%', p_TenKhoaHoc, '%')
    GROUP BY kh.MaKhoaHoc, kh.TenKhoaHoc
    HAVING COUNT(bn.MaBaiNop) >= p_MinBaiNop
    ORDER BY SoLuongBaiNop DESC;
END $$

DELIMITER ;

-- =====================================================
-- TEST 1
-- =====================================================

CALL sp_DanhSachSinhVienTheoKhoa('Khoa hoc may tinh');

-- =====================================================
-- TEST 2
-- =====================================================

CALL sp_ThongKeBaiNopTheoKhoaHoc('du lieu', 1);

-- =====================================================
-- 2.3 STORED PROCEDURES
-- =====================================================

-- =========================================
-- Procedure 1: Danh sách sinh viên theo khoa
-- =========================================
DELIMITER $$

CREATE PROCEDURE sp_DanhSachSinhVienTheoKhoa(
    IN p_Khoa VARCHAR(100)
)
BEGIN
    SELECT 
        nd.MaSoTaiKhoan,
        nd.HoVaTen,
        nd.Email,
        sv.KhoaChuyenNganh,
        sv.NienKhoa
    FROM NguoiDung nd
    JOIN SinhVien sv 
        ON nd.MaSoTaiKhoan = sv.MaSoTaiKhoan
    WHERE sv.KhoaChuyenNganh = p_Khoa
    ORDER BY nd.HoVaTen ASC;
END $$

DELIMITER ;

-- =========================================
-- Procedure 2: Thống kê bài nộp theo khóa học
-- =========================================
DELIMITER $$

CREATE PROCEDURE sp_ThongKeBaiNopTheoKhoaHoc(
    IN p_TenKhoaHoc VARCHAR(100),
    IN p_MinBaiNop INT
)
BEGIN
    SELECT 
        kh.MaKhoaHoc,
        kh.TenKhoaHoc,
        COUNT(bn.MaBaiNop) AS SoLuongBaiNop,
        AVG(bn.DiemSo) AS DiemTrungBinh,
        SUM(CASE 
                WHEN bn.TrangThai = 'TreHan' THEN 1 
                ELSE 0 
            END) AS SoBaiTreHan
    FROM KhoaHoc kh
    JOIN Lop l 
        ON kh.MaKhoaHoc = l.MaKhoaHoc
    JOIN BaiTap bt 
        ON l.MaSoLop = bt.MaSoLop
    JOIN BaiNop bn 
        ON bt.MaBaiTap = bn.MaBaiTap
    WHERE kh.TenKhoaHoc LIKE CONCAT('%', p_TenKhoaHoc, '%')
    GROUP BY kh.MaKhoaHoc, kh.TenKhoaHoc
    HAVING COUNT(bn.MaBaiNop) >= p_MinBaiNop
    ORDER BY SoLuongBaiNop DESC;
END $$

DELIMITER ;

-- =====================================================
-- TEST 1
-- =====================================================

CALL sp_DanhSachSinhVienTheoKhoa('Khoa hoc may tinh');

-- =====================================================
-- TEST 2
-- =====================================================

CALL sp_ThongKeBaiNopTheoKhoaHoc('du lieu', 1);