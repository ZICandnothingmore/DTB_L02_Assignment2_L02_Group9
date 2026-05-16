USE LMS_Group9;

-- =====================================================
-- LMS GROUP 9 - PROCEDURE / TRIGGER / FUNCTION DEMO
-- Dung dung schema hien tai:
-- baitap, bainop, nguoidung, sinhvien, sinhvien_lop, lop, khoahoc, tailieu
-- =====================================================

-- =====================================================
-- 0. DROP OLD OBJECTS
-- =====================================================

DROP PROCEDURE IF EXISTS sp_ThemBaiNop;
DROP PROCEDURE IF EXISTS sp_CapNhatBaiNop;
DROP PROCEDURE IF EXISTS sp_XoaBaiNop;

-- Wrapper names de backend cu van goi duoc neu can
DROP PROCEDURE IF EXISTS sp_InsertBaiNop;
DROP PROCEDURE IF EXISTS sp_UpdateBaiNop;
DROP PROCEDURE IF EXISTS sp_DeleteBaiNop;

DROP PROCEDURE IF EXISTS sp_DanhSachSinhVienTheoKhoa;
DROP PROCEDURE IF EXISTS sp_ThongKeBaiNopTheoKhoaHoc;
DROP PROCEDURE IF EXISTS sp_LayDanhSachBaiTap;
DROP PROCEDURE IF EXISTS sp_LayTatCaBaiNop;
DROP PROCEDURE IF EXISTS sp_LayBaiNopTheoBaiTap;
DROP PROCEDURE IF EXISTS sp_ThongKeDiemSinhVien;

DROP FUNCTION IF EXISTS fn_TongDiemSinhVien;
DROP FUNCTION IF EXISTS fn_TinhDiemTrungBinhSinhVien;

-- Trigger cu tren bainop neu da tung tao
DROP TRIGGER IF EXISTS trg_Check_BaiNop_Insert;
DROP TRIGGER IF EXISTS trg_Check_BaiNop_Update;
DROP TRIGGER IF EXISTS trg_SetTrangThai_BaiNop_Insert;
DROP TRIGGER IF EXISTS trg_CheckTreHan;
DROP TRIGGER IF EXISTS trg_BaiNop_CheckSinhVienLop_Insert;
DROP TRIGGER IF EXISTS trg_BaiNop_CheckSinhVienLop_Update;
DROP TRIGGER IF EXISTS trg_BaiNop_BeforeInsert;
DROP TRIGGER IF EXISTS trg_BaiNop_BeforeUpdate;

-- Trigger dien dan neu dung phan 2.2.2
DROP TRIGGER IF EXISTS trg_AfterInsert_BaiDang;
DROP TRIGGER IF EXISTS trg_AfterDelete_BaiDang;
DROP TRIGGER IF EXISTS trg_AfterUpdate_BaiDang;

DELIMITER $$

-- =====================================================
-- 2.1 PROCEDURE 1: THEM BAI NOP
-- =====================================================
-- Nghiep vu:
-- - Them mot ban ghi bainop moi.
-- - MaBaiNop khong duoc rong va khong trung.
-- - MaBaiTap, MaSoTaiKhoanSV, MaTaiLieu phai ton tai.
-- - MaTaiLieu chua duoc gan cho bai nop khac.
-- - ThoiGianThucHienThucTe phai > 0.
-- - DiemSo neu co phai nam trong [0, baitap.DiemToiDa].
-- - Trigger se kiem tra sinh vien co thuoc lop cua bai tap hay khong.
-- - Trigger se tu cap nhat TrangThai DungHan/TreHan theo han bai tap.
-- =====================================================
CREATE PROCEDURE sp_ThemBaiNop(
    IN p_MaBaiNop VARCHAR(20),
    IN p_MaBaiTap VARCHAR(20),
    IN p_MaSoTaiKhoanSV VARCHAR(20),
    IN p_MaTaiLieu VARCHAR(20),
    IN p_DiemSo DECIMAL(5,2),
    IN p_ThoiGianThucHienThucTe INT,
    IN p_ThoiGianNopBai DATETIME,
    IN p_TrangThai VARCHAR(20)
)
BEGIN
    DECLARE v_DiemToiDa DECIMAL(5,2);
    DECLARE v_exists INT DEFAULT 0;

    IF p_MaBaiNop IS NULL OR TRIM(p_MaBaiNop) = '' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Ma bai nop khong duoc de trong.';
    END IF;

    SELECT COUNT(*) INTO v_exists
    FROM bainop
    WHERE MaBaiNop = p_MaBaiNop;

    IF v_exists > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Ma bai nop da ton tai.';
    END IF;

    SELECT COUNT(*) INTO v_exists
    FROM baitap
    WHERE MaBaiTap = p_MaBaiTap;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Ma bai tap khong ton tai.';
    END IF;

    SELECT COUNT(*) INTO v_exists
    FROM sinhvien
    WHERE MaSoTaiKhoan = p_MaSoTaiKhoanSV;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Ma sinh vien khong ton tai.';
    END IF;

    SELECT COUNT(*) INTO v_exists
    FROM tailieu
    WHERE MaTaiLieu = p_MaTaiLieu;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Ma tai lieu khong ton tai.';
    END IF;

    SELECT COUNT(*) INTO v_exists
    FROM bainop
    WHERE MaTaiLieu = p_MaTaiLieu;

    IF v_exists > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Tai lieu nay da duoc dung cho mot bai nop khac.';
    END IF;

    IF p_ThoiGianThucHienThucTe IS NULL OR p_ThoiGianThucHienThucTe <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Thoi gian thuc hien thuc te phai lon hon 0.';
    END IF;

    SELECT DiemToiDa INTO v_DiemToiDa
    FROM baitap
    WHERE MaBaiTap = p_MaBaiTap;

    IF p_DiemSo IS NOT NULL AND (p_DiemSo < 0 OR p_DiemSo > v_DiemToiDa) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Diem so phai nam trong khoang tu 0 den diem toi da cua bai tap.';
    END IF;

    INSERT INTO bainop(
        MaBaiNop,
        MaBaiTap,
        MaSoTaiKhoanSV,
        MaTaiLieu,
        DiemSo,
        ThoiGianThucHienThucTe,
        ThoiGianNopBai,
        TrangThai
    )
    VALUES(
        p_MaBaiNop,
        p_MaBaiTap,
        p_MaSoTaiKhoanSV,
        p_MaTaiLieu,
        p_DiemSo,
        p_ThoiGianThucHienThucTe,
        p_ThoiGianNopBai,
        p_TrangThai
    );
END $$

-- Wrapper tuong thich voi ten procedure cu
CREATE PROCEDURE sp_InsertBaiNop(
    IN p_MaBaiNop VARCHAR(20),
    IN p_MaBaiTap VARCHAR(20),
    IN p_MaSoTaiKhoanSV VARCHAR(20),
    IN p_MaTaiLieu VARCHAR(20),
    IN p_DiemSo DECIMAL(5,2),
    IN p_ThoiGianThucHienThucTe INT,
    IN p_ThoiGianNopBai DATETIME,
    IN p_TrangThai VARCHAR(20)
)
BEGIN
    CALL sp_ThemBaiNop(
        p_MaBaiNop,
        p_MaBaiTap,
        p_MaSoTaiKhoanSV,
        p_MaTaiLieu,
        p_DiemSo,
        p_ThoiGianThucHienThucTe,
        p_ThoiGianNopBai,
        p_TrangThai
    );
END $$

-- =====================================================
-- 2.1 PROCEDURE 2: CAP NHAT BAI NOP
-- =====================================================
-- Nghiep vu:
-- - Chi cho sua MaTaiLieu, DiemSo, ThoiGianThucHienThucTe,
--   ThoiGianNopBai, TrangThai.
-- - Khong cho doi MaBaiTap va MaSoTaiKhoanSV vi day la ban chat cua bai nop.
-- =====================================================
CREATE PROCEDURE sp_CapNhatBaiNop(
    IN p_MaBaiNop VARCHAR(20),
    IN p_MaTaiLieu VARCHAR(20),
    IN p_DiemSo DECIMAL(5,2),
    IN p_ThoiGianThucHienThucTe INT,
    IN p_ThoiGianNopBai DATETIME,
    IN p_TrangThai VARCHAR(20)
)
BEGIN
    DECLARE v_exists INT DEFAULT 0;
    DECLARE v_MaBaiTap VARCHAR(20);
    DECLARE v_DiemToiDa DECIMAL(5,2);

    SELECT COUNT(*) INTO v_exists
    FROM bainop
    WHERE MaBaiNop = p_MaBaiNop;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Ma bai nop khong ton tai.';
    END IF;

    SELECT COUNT(*) INTO v_exists
    FROM tailieu
    WHERE MaTaiLieu = p_MaTaiLieu;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Ma tai lieu khong ton tai.';
    END IF;

    SELECT COUNT(*) INTO v_exists
    FROM bainop
    WHERE MaTaiLieu = p_MaTaiLieu
      AND MaBaiNop <> p_MaBaiNop;

    IF v_exists > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Tai lieu nay da duoc dung cho mot bai nop khac.';
    END IF;

    IF p_ThoiGianThucHienThucTe IS NULL OR p_ThoiGianThucHienThucTe <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Thoi gian thuc hien thuc te phai lon hon 0.';
    END IF;

    SELECT MaBaiTap INTO v_MaBaiTap
    FROM bainop
    WHERE MaBaiNop = p_MaBaiNop;

    SELECT DiemToiDa INTO v_DiemToiDa
    FROM baitap
    WHERE MaBaiTap = v_MaBaiTap;

    IF p_DiemSo IS NOT NULL AND (p_DiemSo < 0 OR p_DiemSo > v_DiemToiDa) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Diem so phai nam trong khoang tu 0 den diem toi da cua bai tap.';
    END IF;

    UPDATE bainop
    SET MaTaiLieu = p_MaTaiLieu,
        DiemSo = p_DiemSo,
        ThoiGianThucHienThucTe = p_ThoiGianThucHienThucTe,
        ThoiGianNopBai = p_ThoiGianNopBai,
        TrangThai = p_TrangThai
    WHERE MaBaiNop = p_MaBaiNop;
END $$

-- Wrapper tuong thich voi ten procedure cu
CREATE PROCEDURE sp_UpdateBaiNop(
    IN p_MaBaiNop VARCHAR(20),
    IN p_MaTaiLieu VARCHAR(20),
    IN p_DiemSo DECIMAL(5,2),
    IN p_ThoiGianThucHienThucTe INT,
    IN p_ThoiGianNopBai DATETIME,
    IN p_TrangThai VARCHAR(20)
)
BEGIN
    CALL sp_CapNhatBaiNop(
        p_MaBaiNop,
        p_MaTaiLieu,
        p_DiemSo,
        p_ThoiGianThucHienThucTe,
        p_ThoiGianNopBai,
        p_TrangThai
    );
END $$

-- =====================================================
-- 2.1 PROCEDURE 3: XOA BAI NOP
-- =====================================================
-- Nghiep vu:
-- - Chi duoc xoa khi DiemSo IS NULL.
-- - Khong duoc xoa bai nop da co diem de tranh mat du lieu danh gia.
-- =====================================================
CREATE PROCEDURE sp_XoaBaiNop(
    IN p_MaBaiNop VARCHAR(20)
)
BEGIN
    DECLARE v_exists INT DEFAULT 0;
    DECLARE v_DiemSo DECIMAL(5,2);

    SELECT COUNT(*) INTO v_exists
    FROM bainop
    WHERE MaBaiNop = p_MaBaiNop;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Ma bai nop khong ton tai.';
    END IF;

    SELECT DiemSo INTO v_DiemSo
    FROM bainop
    WHERE MaBaiNop = p_MaBaiNop;

    IF v_DiemSo IS NOT NULL THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi: Khong the xoa bai nop da duoc cham diem.';
    END IF;

    DELETE FROM bainop
    WHERE MaBaiNop = p_MaBaiNop;
END $$

-- Wrapper tuong thich voi ten procedure cu
CREATE PROCEDURE sp_DeleteBaiNop(
    IN p_MaBaiNop VARCHAR(20)
)
BEGIN
    CALL sp_XoaBaiNop(p_MaBaiNop);
END $$

-- =====================================================
-- 2.2.1 TRIGGER: KIEM TRA BAINOP TRUOC INSERT
-- =====================================================
-- Rang buoc:
-- - Sinh vien chi duoc nop bai tap thuoc lop minh da tham gia.
-- - Tu tinh TrangThai = DungHan/TreHan dua tren baitap.ThoiHanLamBai.
-- =====================================================
CREATE TRIGGER trg_BaiNop_BeforeInsert
BEFORE INSERT ON bainop
FOR EACH ROW
BEGIN
    DECLARE v_MaSoLop VARCHAR(20);
    DECLARE v_ThoiHanLamBai DATETIME;
    DECLARE v_exists INT DEFAULT 0;

    SELECT MaSoLop, ThoiHanLamBai
    INTO v_MaSoLop, v_ThoiHanLamBai
    FROM baitap
    WHERE MaBaiTap = NEW.MaBaiTap;

    SELECT COUNT(*) INTO v_exists
    FROM sinhvien_lop
    WHERE MaSoTaiKhoanSV = NEW.MaSoTaiKhoanSV
      AND MaSoLop = v_MaSoLop;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Loi nghiep vu: Sinh vien chi duoc nop bai tap thuoc lop ma minh da tham gia.';
    END IF;

    IF NEW.ThoiGianNopBai > v_ThoiHanLamBai THEN
        SET NEW.TrangThai = 'TreHan';
    ELSE
        SET NEW.TrangThai = 'DungHan';
    END IF;
END $$

-- =====================================================
-- 2.2.1 TRIGGER: KIEM TRA BAINOP TRUOC UPDATE
-- =====================================================
-- Bao ve neu co UPDATE truc tiep vao bang:
-- - Neu doi MaBaiTap/MaSoTaiKhoanSV thi kiem tra lai lop.
-- - Neu doi ThoiGianNopBai/MaBaiTap thi tinh lai TrangThai.
-- =====================================================
CREATE TRIGGER trg_BaiNop_BeforeUpdate
BEFORE UPDATE ON bainop
FOR EACH ROW
BEGIN
    DECLARE v_MaSoLop VARCHAR(20);
    DECLARE v_ThoiHanLamBai DATETIME;
    DECLARE v_exists INT DEFAULT 0;

    SELECT MaSoLop, ThoiHanLamBai
    INTO v_MaSoLop, v_ThoiHanLamBai
    FROM baitap
    WHERE MaBaiTap = NEW.MaBaiTap;

    IF NOT (OLD.MaBaiTap <=> NEW.MaBaiTap)
       OR NOT (OLD.MaSoTaiKhoanSV <=> NEW.MaSoTaiKhoanSV) THEN

        SELECT COUNT(*) INTO v_exists
        FROM sinhvien_lop
        WHERE MaSoTaiKhoanSV = NEW.MaSoTaiKhoanSV
          AND MaSoLop = v_MaSoLop;

        IF v_exists = 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Loi nghiep vu: Sinh vien chi duoc nop bai tap thuoc lop ma minh da tham gia.';
        END IF;
    END IF;

    IF NEW.ThoiGianNopBai > v_ThoiHanLamBai THEN
        SET NEW.TrangThai = 'TreHan';
    ELSE
        SET NEW.TrangThai = 'DungHan';
    END IF;
END $$

-- =====================================================
-- 2.2.2 TRIGGER: CAP NHAT TONG SO BAI DANG CUA DIEN DAN
-- =====================================================
CREATE TRIGGER trg_AfterInsert_BaiDang
AFTER INSERT ON baidang
FOR EACH ROW
BEGIN
    UPDATE diendan
    SET TongSoBaiDang = (
        SELECT COUNT(*)
        FROM baidang
        WHERE MaDienDan = NEW.MaDienDan
    )
    WHERE MaDienDan = NEW.MaDienDan;
END $$

CREATE TRIGGER trg_AfterDelete_BaiDang
AFTER DELETE ON baidang
FOR EACH ROW
BEGIN
    UPDATE diendan
    SET TongSoBaiDang = (
        SELECT COUNT(*)
        FROM baidang
        WHERE MaDienDan = OLD.MaDienDan
    )
    WHERE MaDienDan = OLD.MaDienDan;
END $$

CREATE TRIGGER trg_AfterUpdate_BaiDang
AFTER UPDATE ON baidang
FOR EACH ROW
BEGIN
    IF NOT (OLD.MaDienDan <=> NEW.MaDienDan) THEN
        UPDATE diendan
        SET TongSoBaiDang = (
            SELECT COUNT(*)
            FROM baidang
            WHERE MaDienDan = OLD.MaDienDan
        )
        WHERE MaDienDan = OLD.MaDienDan;

        UPDATE diendan
        SET TongSoBaiDang = (
            SELECT COUNT(*)
            FROM baidang
            WHERE MaDienDan = NEW.MaDienDan
        )
        WHERE MaDienDan = NEW.MaDienDan;
    END IF;
END $$

-- =====================================================
-- 2.3 PROCEDURE 1: DANH SACH SINH VIEN THEO KHOA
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
    FROM nguoidung nd
    JOIN sinhvien sv
        ON nd.MaSoTaiKhoan = sv.MaSoTaiKhoan
    WHERE sv.KhoaChuyenNganh = p_Khoa
    ORDER BY nd.HoVaTen ASC;
END $$

-- =====================================================
-- 2.3 PROCEDURE 2: THONG KE BAI NOP THEO KHOA HOC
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
        SUM(CASE WHEN bn.TrangThai = 'TreHan' THEN 1 ELSE 0 END) AS SoBaiTreHan
    FROM khoahoc kh
    JOIN lop l
        ON kh.MaKhoaHoc = l.MaKhoaHoc
    JOIN baitap bt
        ON l.MaSoLop = bt.MaSoLop
    JOIN bainop bn
        ON bt.MaBaiTap = bn.MaBaiTap
    WHERE kh.TenKhoaHoc LIKE CONCAT('%', p_TenKhoaHoc, '%')
    GROUP BY kh.MaKhoaHoc, kh.TenKhoaHoc
    HAVING COUNT(bn.MaBaiNop) >= p_MinBaiNop
    ORDER BY SoLuongBaiNop DESC;
END $$

-- =====================================================
-- PROCEDURE PHU TRO DEMO FRONTEND: LAY DANH SACH BAI TAP
-- =====================================================
USE LMS_Group9;

DROP PROCEDURE IF EXISTS sp_LayDanhSachBaiTap;

DELIMITER $$

CREATE PROCEDURE sp_LayDanhSachBaiTap()
BEGIN
    SELECT
        bt.MaBaiTap,
        bt.TenBaiTap,
        bt.NoiDungDeBai,
        bt.ThoiHanLamBai,
        bt.ThoiGianGioiHan,
        bt.DiemToiDa,
        bt.MaSoLop,

        kh.MaKhoaHoc,
        kh.TenKhoaHoc,
        kh.HocKyTrienKhai,

        COALESCE(
            (
                SELECT GROUP_CONCAT(nd.HoVaTen SEPARATOR ', ')
                FROM phutrachkhoahoc ptkh
                JOIN nguoidung nd 
                    ON ptkh.MaSoTaiKhoanGV = nd.MaSoTaiKhoan
                WHERE ptkh.MaKhoaHoc = kh.MaKhoaHoc
            ),
            'Chưa phân công'
        ) AS TenGiangVien

    FROM baitap bt
    JOIN lop l 
        ON bt.MaSoLop = l.MaSoLop
    JOIN khoahoc kh 
        ON l.MaKhoaHoc = kh.MaKhoaHoc
    ORDER BY bt.ThoiHanLamBai DESC;
END $$

DELIMITER ;

-- =====================================================
-- PROCEDURE PHU TRO DEMO FRONTEND: LAY TAT CA BAI NOP
-- =====================================================
CREATE PROCEDURE sp_LayTatCaBaiNop()
BEGIN
    SELECT
        bn.MaBaiNop,
        bn.MaBaiTap,
        bt.TenBaiTap,
        bn.MaSoTaiKhoanSV,
        nd.HoVaTen AS HoTenSinhVien,
        nd.Email,
        bn.MaTaiLieu,
        tl.TenTaiLieu,
        bn.DiemSo,
        bn.ThoiGianThucHienThucTe,
        bn.ThoiGianNopBai,
        bn.TrangThai,
        bt.DiemToiDa,
        kh.MaKhoaHoc,
        kh.TenKhoaHoc
    FROM bainop bn
    JOIN baitap bt
        ON bn.MaBaiTap = bt.MaBaiTap
    JOIN nguoidung nd
        ON bn.MaSoTaiKhoanSV = nd.MaSoTaiKhoan
    LEFT JOIN tailieu tl
        ON bn.MaTaiLieu = tl.MaTaiLieu
    JOIN lop l
        ON bt.MaSoLop = l.MaSoLop
    JOIN khoahoc kh
        ON l.MaKhoaHoc = kh.MaKhoaHoc
    ORDER BY bn.ThoiGianNopBai DESC;
END $$

-- =====================================================
-- PROCEDURE PHU TRO DEMO FRONTEND: LAY BAI NOP THEO BAI TAP
-- =====================================================
CREATE PROCEDURE sp_LayBaiNopTheoBaiTap(
    IN p_MaBaiTap VARCHAR(20)
)
BEGIN
    SELECT
        bn.MaBaiNop,
        bn.MaBaiTap,
        bt.TenBaiTap,
        bn.MaSoTaiKhoanSV,
        nd.HoVaTen AS HoTenSinhVien,
        nd.Email,
        bn.MaTaiLieu,
        tl.TenTaiLieu,
        bn.DiemSo,
        bn.ThoiGianThucHienThucTe,
        bn.ThoiGianNopBai,
        bn.TrangThai,
        bt.DiemToiDa,
        kh.MaKhoaHoc,
        kh.TenKhoaHoc
    FROM bainop bn
    JOIN baitap bt
        ON bn.MaBaiTap = bt.MaBaiTap
    JOIN nguoidung nd
        ON bn.MaSoTaiKhoanSV = nd.MaSoTaiKhoan
    LEFT JOIN tailieu tl
        ON bn.MaTaiLieu = tl.MaTaiLieu
    JOIN lop l
        ON bt.MaSoLop = l.MaSoLop
    JOIN khoahoc kh
        ON l.MaKhoaHoc = kh.MaKhoaHoc
    WHERE bn.MaBaiTap = p_MaBaiTap
    ORDER BY bn.ThoiGianNopBai DESC;
END $$

-- =====================================================
-- 2.4 FUNCTIONS - FIXED VERSION USING CURSOR + LOOP + IF
-- MySQL
-- =====================================================

USE LMS_Group9;

DELIMITER $$

DROP PROCEDURE IF EXISTS sp_ThongKeDiemSinhVien $$
DROP FUNCTION IF EXISTS fn_TongDiemSinhVien $$
DROP FUNCTION IF EXISTS fn_TinhDiemTrungBinhSinhVien $$

-- =====================================================
-- Function 1: Tính tổng điểm sinh viên bằng CURSOR + LOOP
-- =====================================================
CREATE FUNCTION fn_TongDiemSinhVien(
    p_MaSoTaiKhoanSV VARCHAR(20)
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_done INT DEFAULT 0;
    DECLARE v_diem DECIMAL(10,2);
    DECLARE v_tong DECIMAL(10,2) DEFAULT 0;
    DECLARE v_ton_tai_sv INT DEFAULT 0;

    DECLARE cur_diem CURSOR FOR
        SELECT bn.DiemSo
        FROM bainop bn
        WHERE bn.MaSoTaiKhoanSV = p_MaSoTaiKhoanSV
          AND bn.DiemSo IS NOT NULL;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

    -- Kiểm tra tham số đầu vào
    IF p_MaSoTaiKhoanSV IS NULL OR TRIM(p_MaSoTaiKhoanSV) = '' THEN
        RETURN NULL;
    END IF;

    -- Kiểm tra sinh viên có tồn tại không
    SELECT COUNT(*)
    INTO v_ton_tai_sv
    FROM sinhvien
    WHERE MaSoTaiKhoan = p_MaSoTaiKhoanSV;

    IF v_ton_tai_sv = 0 THEN
        RETURN NULL;
    END IF;

    OPEN cur_diem;

    read_loop: LOOP
        FETCH cur_diem INTO v_diem;

        IF v_done = 1 THEN
            LEAVE read_loop;
        END IF;

        IF v_diem IS NOT NULL THEN
            SET v_tong = v_tong + v_diem;
        END IF;
    END LOOP;

    CLOSE cur_diem;

    RETURN v_tong;
END $$

-- =====================================================
-- Function 2: Tính điểm trung bình sinh viên bằng CURSOR + LOOP
-- =====================================================
CREATE FUNCTION fn_TinhDiemTrungBinhSinhVien(
    p_MaSoTaiKhoanSV VARCHAR(20)
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_done INT DEFAULT 0;
    DECLARE v_diem DECIMAL(10,2);
    DECLARE v_tong DECIMAL(10,2) DEFAULT 0;
    DECLARE v_so_bai INT DEFAULT 0;
    DECLARE v_ton_tai_sv INT DEFAULT 0;

    DECLARE cur_diem CURSOR FOR
        SELECT bn.DiemSo
        FROM bainop bn
        WHERE bn.MaSoTaiKhoanSV = p_MaSoTaiKhoanSV
          AND bn.DiemSo IS NOT NULL;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

    -- Kiểm tra tham số đầu vào
    IF p_MaSoTaiKhoanSV IS NULL OR TRIM(p_MaSoTaiKhoanSV) = '' THEN
        RETURN NULL;
    END IF;

    -- Kiểm tra sinh viên có tồn tại không
    SELECT COUNT(*)
    INTO v_ton_tai_sv
    FROM sinhvien
    WHERE MaSoTaiKhoan = p_MaSoTaiKhoanSV;

    IF v_ton_tai_sv = 0 THEN
        RETURN NULL;
    END IF;

    OPEN cur_diem;

    read_loop: LOOP
        FETCH cur_diem INTO v_diem;

        IF v_done = 1 THEN
            LEAVE read_loop;
        END IF;

        IF v_diem IS NOT NULL THEN
            SET v_tong = v_tong + v_diem;
            SET v_so_bai = v_so_bai + 1;
        END IF;
    END LOOP;

    CLOSE cur_diem;

    IF v_so_bai = 0 THEN
        RETURN NULL;
    END IF;

    RETURN ROUND(v_tong / v_so_bai, 2);
END $$

-- =====================================================
-- Helper procedure để frontend/backend demo 2.4
-- Backend đang gọi procedure này ở /api/student-score
-- =====================================================
CREATE PROCEDURE sp_ThongKeDiemSinhVien(
    IN p_MaSoTaiKhoanSV VARCHAR(20)
)
BEGIN
    SELECT
        p_MaSoTaiKhoanSV AS MaSoTaiKhoanSV,
        fn_TongDiemSinhVien(p_MaSoTaiKhoanSV) AS TongDiem,
        fn_TinhDiemTrungBinhSinhVien(p_MaSoTaiKhoanSV) AS DiemTrungBinh;
END $$

DELIMITER ;

-- =====================================================
-- Demo gọi hàm/procedure
-- =====================================================
-- SELECT fn_TongDiemSinhVien('SV001') AS TongDiem;
-- SELECT fn_TinhDiemTrungBinhSinhVien('SV001') AS DiemTrungBinh;
-- CALL sp_ThongKeDiemSinhVien('SV001');

-- =====================================================
-- 2.4 FUNCTION 2: TINH DIEM TRUNG BINH SINH VIEN
-- =====================================================
CREATE FUNCTION fn_TinhDiemTrungBinhSinhVien(
    p_MaSV VARCHAR(20)
)
RETURNS DECIMAL(5,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_DiemTrungBinh DECIMAL(5,2) DEFAULT 0;

    IF p_MaSV IS NULL OR TRIM(p_MaSV) = '' THEN
        RETURN -1;
    END IF;

    SELECT COALESCE(ROUND(AVG(DiemSo), 2), 0)
    INTO v_DiemTrungBinh
    FROM bainop
    WHERE MaSoTaiKhoanSV = p_MaSV
      AND DiemSo IS NOT NULL;

    RETURN v_DiemTrungBinh;
END $$

-- =====================================================
-- PROCEDURE PHU TRO DEMO FRONTEND: GOI 2 FUNCTION 2.4
-- =====================================================
CREATE PROCEDURE sp_ThongKeDiemSinhVien(
    IN p_MaSV VARCHAR(20)
)
BEGIN
    SELECT
        nd.MaSoTaiKhoan,
        nd.HoVaTen,
        fn_TongDiemSinhVien(p_MaSV) AS TongDiem,
        fn_TinhDiemTrungBinhSinhVien(p_MaSV) AS DiemTrungBinh
    FROM nguoidung nd
    WHERE nd.MaSoTaiKhoan = p_MaSV;
END $$

DELIMITER ;

-- =====================================================
-- KIEM TRA OBJECT SAU KHI CHAY FILE
-- =====================================================
SHOW PROCEDURE STATUS
WHERE Db = DATABASE()
  AND Name IN (
      'sp_ThemBaiNop',
      'sp_CapNhatBaiNop',
      'sp_XoaBaiNop',
      'sp_InsertBaiNop',
      'sp_UpdateBaiNop',
      'sp_DeleteBaiNop',
      'sp_DanhSachSinhVienTheoKhoa',
      'sp_ThongKeBaiNopTheoKhoaHoc',
      'sp_LayDanhSachBaiTap',
      'sp_LayTatCaBaiNop',
      'sp_LayBaiNopTheoBaiTap',
      'sp_ThongKeDiemSinhVien'
  );

SHOW FUNCTION STATUS
WHERE Db = DATABASE()
  AND Name IN (
      'fn_TongDiemSinhVien',
      'fn_TinhDiemTrungBinhSinhVien'
  );

SHOW TRIGGERS;

-- =====================================================
-- TEST NHANH GOI THU TUC / HAM DOC DU LIEU
-- =====================================================
-- CALL sp_DanhSachSinhVienTheoKhoa('Khoa hoc may tinh');
-- CALL sp_ThongKeBaiNopTheoKhoaHoc('du lieu', 1);
-- CALL sp_LayDanhSachBaiTap();
-- CALL sp_LayTatCaBaiNop();
-- SELECT fn_TongDiemSinhVien('U001') AS TongDiem;
-- SELECT fn_TinhDiemTrungBinhSinhVien('U001') AS DiemTrungBinh;
-- CALL sp_ThongKeDiemSinhVien('U001');
