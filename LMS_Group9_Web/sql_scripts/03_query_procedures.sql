USE LMS_Group9;

DROP PROCEDURE IF EXISTS sp_DanhSachSinhVienTheoKhoa;
DROP PROCEDURE IF EXISTS sp_ThongKeBaiNopTheoKhoaHoc;

DELIMITER $$

-- =====================================================
-- Procedure 1: Danh sách sinh viên theo khoa
-- Có WHERE + ORDER BY + JOIN từ 2 bảng
-- =====================================================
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
    WHERE p_Khoa IS NULL
       OR p_Khoa = ''
       OR sv.KhoaChuyenNganh = p_Khoa
    ORDER BY nd.HoVaTen ASC;
END $$


-- =====================================================
-- Procedure 2: Thống kê bài nộp theo khóa học
-- Có aggregate + GROUP BY + HAVING + WHERE + ORDER BY
-- =====================================================
CREATE PROCEDURE sp_ThongKeBaiNopTheoKhoaHoc(
    IN p_TenKhoaHoc VARCHAR(100),
    IN p_MinBaiNop INT
)
BEGIN
    SELECT 
        kh.MaKhoaHoc,
        kh.TenKhoaHoc,
        COUNT(bn.MaBaiNop) AS SoLuongBaiNop,
        ROUND(AVG(bn.DiemSo), 2) AS DiemTrungBinh,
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
    WHERE p_TenKhoaHoc IS NULL
       OR p_TenKhoaHoc = ''
       OR kh.TenKhoaHoc LIKE CONCAT('%', p_TenKhoaHoc, '%')
    GROUP BY kh.MaKhoaHoc, kh.TenKhoaHoc
    HAVING COUNT(bn.MaBaiNop) >= IFNULL(p_MinBaiNop, 0)
    ORDER BY SoLuongBaiNop DESC;
END $$

DELIMITER ;


--test

CALL sp_DanhSachSinhVienTheoKhoa('Khoa hoc may tinh');

CALL sp_ThongKeBaiNopTheoKhoaHoc('du lieu', 1);