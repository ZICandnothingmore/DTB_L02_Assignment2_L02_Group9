USE LMS_Group9;

-- =====================================================
-- FILE: bainop_procedure_trigger.sql
-- Mục tiêu:
-- 1. Thêm BaiNop bằng stored procedure
-- 2. Cập nhật BaiNop bằng stored procedure
-- 3. Xóa BaiNop bằng stored procedure
-- 4. Trigger kiểm tra sinh viên chỉ được nộp bài thuộc lớp đã tham gia
-- =====================================================


-- =====================================================
-- 0. XÓA PROCEDURE / TRIGGER CŨ NẾU ĐÃ TỒN TẠI
-- =====================================================

DROP PROCEDURE IF EXISTS sp_ThemBaiNop;
DROP PROCEDURE IF EXISTS sp_CapNhatBaiNop;
DROP PROCEDURE IF EXISTS sp_XoaBaiNop;

DROP TRIGGER IF EXISTS trg_BaiNop_CheckSinhVienLop_Insert;
DROP TRIGGER IF EXISTS trg_BaiNop_CheckSinhVienLop_Update;


DELIMITER $$


-- =====================================================
-- 1. PROCEDURE: THÊM BÀI NỘP
-- =====================================================
-- Nghiệp vụ:
-- - Thêm một bản ghi BaiNop mới.
-- - Điểm số nếu có thì phải nằm trong khoảng [0, điểm tối đa của BaiTap].
-- - Ràng buộc sinh viên thuộc lớp sẽ do trigger kiểm tra.
-- =====================================================

CREATE PROCEDURE sp_ThemBaiNop(
    IN p_MaBaiNop VARCHAR(20),
    IN p_MaBaiTap VARCHAR(20),
    IN p_MaSoTaiKhoanSV VARCHAR(20),
    IN p_MaTaiLieu VARCHAR(20),
    IN p_DiemSo DECIMAL(5,2),
    IN p_ThoiGianThucHienThucTe INT,
    IN p_ThoiGianNopBai DATETIME,
    IN p_TrangThai VARCHAR(50)
)
BEGIN
    DECLARE v_DiemToiDa DECIMAL(5,2);

    -- Lấy điểm tối đa của bài tập
    SELECT Diem
    INTO v_DiemToiDa
    FROM BaiTap
    WHERE MaBaiTap = p_MaBaiTap;

    -- Kiểm tra bài tập có tồn tại không
    IF v_DiemToiDa IS NULL THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Bai tap khong ton tai';
    END IF;

    -- Kiểm tra điểm số hợp lệ
    IF p_DiemSo IS NOT NULL AND (p_DiemSo < 0 OR p_DiemSo > v_DiemToiDa) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Diem so phai nam trong khoang tu 0 den diem toi da cua bai tap';
    END IF;

    -- Thêm bài nộp
    INSERT INTO BaiNop (
        MaBaiNop,
        MaBaiTap,
        MaSoTaiKhoanSV,
        MaTaiLieu,
        DiemSo,
        ThoiGianThucHienThucTe,
        ThoiGianNopBai,
        TrangThai
    )
    VALUES (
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
-- 2. PROCEDURE: CẬP NHẬT BÀI NỘP
-- =====================================================
-- Nghiệp vụ:
-- - Cho phép sửa:
--   + MaTaiLieu
--   + DiemSo
--   + ThoiGianThucHienThucTe
--   + ThoiGianNopBai
--   + TrangThai
-- - Không cho sửa:
--   + MaBaiTap
--   + MaSoTaiKhoanSV
-- Vì nếu đổi hai trường này thì bản chất gần như là một bài nộp khác.
-- =====================================================

CREATE PROCEDURE sp_CapNhatBaiNop(
    IN p_MaBaiNop VARCHAR(20),
    IN p_MaTaiLieu VARCHAR(20),
    IN p_DiemSo DECIMAL(5,2),
    IN p_ThoiGianThucHienThucTe INT,
    IN p_ThoiGianNopBai DATETIME,
    IN p_TrangThai VARCHAR(50)
)
BEGIN
    DECLARE v_MaBaiTap VARCHAR(20);
    DECLARE v_DiemToiDa DECIMAL(5,2);

    -- Kiểm tra bài nộp có tồn tại không
    SELECT MaBaiTap
    INTO v_MaBaiTap
    FROM BaiNop
    WHERE MaBaiNop = p_MaBaiNop;

    IF v_MaBaiTap IS NULL THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Bai nop khong ton tai';
    END IF;

    -- Lấy điểm tối đa của bài tập tương ứng
    SELECT Diem
    INTO v_DiemToiDa
    FROM BaiTap
    WHERE MaBaiTap = v_MaBaiTap;

    -- Kiểm tra điểm số hợp lệ
    IF p_DiemSo IS NOT NULL AND (p_DiemSo < 0 OR p_DiemSo > v_DiemToiDa) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Diem so phai nam trong khoang tu 0 den diem toi da cua bai tap';
    END IF;

    -- Cập nhật các trường được phép sửa
    UPDATE BaiNop
    SET
        MaTaiLieu = p_MaTaiLieu,
        DiemSo = p_DiemSo,
        ThoiGianThucHienThucTe = p_ThoiGianThucHienThucTe,
        ThoiGianNopBai = p_ThoiGianNopBai,
        TrangThai = p_TrangThai
    WHERE MaBaiNop = p_MaBaiNop;
END $$


-- =====================================================
-- 3. PROCEDURE: XÓA BÀI NỘP
-- =====================================================
-- Nghiệp vụ:
-- - Được phép xóa nếu bài nộp chưa được chấm điểm.
-- - Không được phép xóa nếu bài nộp đã có điểm.
-- Mục đích:
-- - Xóa bài nộp gửi nhầm.
-- - Xóa dữ liệu test hoặc dữ liệu sai.
-- =====================================================

CREATE PROCEDURE sp_XoaBaiNop(
    IN p_MaBaiNop VARCHAR(20)
)
BEGIN
    DECLARE v_DiemSo DECIMAL(5,2);
    DECLARE v_Exists INT DEFAULT 0;

    -- Kiểm tra bài nộp có tồn tại không
    SELECT COUNT(*)
    INTO v_Exists
    FROM BaiNop
    WHERE MaBaiNop = p_MaBaiNop;

    IF v_Exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Bai nop khong ton tai';
    END IF;

    -- Lấy điểm số của bài nộp
    SELECT DiemSo
    INTO v_DiemSo
    FROM BaiNop
    WHERE MaBaiNop = p_MaBaiNop;

    -- Chỉ cho xóa nếu chưa có điểm
    IF v_DiemSo IS NULL THEN
        DELETE FROM BaiNop
        WHERE MaBaiNop = p_MaBaiNop;
    ELSE
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Khong duoc xoa bai nop da co diem';
    END IF;
END $$


-- =====================================================
-- 4. TRIGGER: KIỂM TRA SINH VIÊN THUỘC LỚP KHI INSERT
-- =====================================================
-- Ràng buộc:
-- Sinh viên chỉ được nộp bài tập thuộc lớp mà mình đã tham gia.
--
-- Vì sao dùng trigger:
-- Ràng buộc này cần kiểm tra qua nhiều bảng:
-- - BaiNop
-- - BaiTap
-- - Lop
-- - SinhVien_Lop
--
-- Đây không phải ràng buộc CHECK đơn giản trong CREATE TABLE.
-- =====================================================

CREATE TRIGGER trg_BaiNop_CheckSinhVienLop_Insert
BEFORE INSERT ON BaiNop
FOR EACH ROW
BEGIN
    DECLARE v_Count INT DEFAULT 0;

    SELECT COUNT(*)
    INTO v_Count
    FROM BaiTap bt
    JOIN SinhVien_Lop svl
        ON bt.MaLop = svl.MaLop
    WHERE bt.MaBaiTap = NEW.MaBaiTap
      AND svl.MaSoTaiKhoanSV = NEW.MaSoTaiKhoanSV;

    IF v_Count = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Sinh vien chi duoc nop bai tap thuoc lop minh da tham gia';
    END IF;
END $$


-- =====================================================
-- 5. TRIGGER: KIỂM TRA SINH VIÊN THUỘC LỚP KHI UPDATE
-- =====================================================
-- Các thao tác UPDATE có thể gây vi phạm:
-- - Đổi MaBaiTap
-- - Đổi MaSoTaiKhoanSV
--
-- Dù procedure cập nhật không cho đổi 2 trường này,
-- trigger vẫn cần có để bảo vệ dữ liệu nếu có UPDATE trực tiếp vào bảng.
-- =====================================================

CREATE TRIGGER trg_BaiNop_CheckSinhVienLop_Update
BEFORE UPDATE ON BaiNop
FOR EACH ROW
BEGIN
    DECLARE v_Count INT DEFAULT 0;

    IF OLD.MaBaiTap <> NEW.MaBaiTap
       OR OLD.MaSoTaiKhoanSV <> NEW.MaSoTaiKhoanSV THEN

        SELECT COUNT(*)
        INTO v_Count
        FROM BaiTap bt
        JOIN SinhVien_Lop svl
            ON bt.MaLop = svl.MaLop
        WHERE bt.MaBaiTap = NEW.MaBaiTap
          AND svl.MaSoTaiKhoanSV = NEW.MaSoTaiKhoanSV;

        IF v_Count = 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Sinh vien chi duoc nop bai tap thuoc lop minh da tham gia';
        END IF;
    END IF;
END $$


DELIMITER ;


-- =====================================================
-- 6. TEST NHANH SAU KHI TẠO
-- =====================================================

SHOW PROCEDURE STATUS
WHERE Db = DATABASE()
  AND Name IN (
      'sp_ThemBaiNop',
      'sp_CapNhatBaiNop',
      'sp_XoaBaiNop'
  );

SHOW TRIGGERS
WHERE `Table` = 'BaiNop';