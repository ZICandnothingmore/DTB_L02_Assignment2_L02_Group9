-- =====================================================
-- 2.4 FUNCTIONS
-- =====================================================

-- =========================================
-- Function 1: Tính tổng điểm các bài nộp của sinh viên
-- =========================================
DELIMITER $$

CREATE FUNCTION fn_TongDiemSinhVien(
    p_MaSV VARCHAR(20)
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_diem DECIMAL(5,2);
    DECLARE total DECIMAL(10,2) DEFAULT 0;

    -- kiểm tra input
    IF p_MaSV IS NULL OR p_MaSV = '' THEN
        RETURN -1;
    END IF;

    -- cursor lấy điểm
    DECLARE cur CURSOR FOR
        SELECT DiemSo
        FROM BaiNop
        WHERE MaSoTaiKhoanSV = p_MaSV;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    OPEN cur;

    read_loop: LOOP
        FETCH cur INTO v_diem;
        IF done THEN
            LEAVE read_loop;
        END IF;

        IF v_diem IS NOT NULL THEN
            SET total = total + v_diem;
        END IF;
    END LOOP;

    CLOSE cur;

    RETURN total;
END $$

DELIMITER ;

-- =========================================
-- Function 2: Tính điểm trung bình của sinh viên
-- =========================================
DELIMITER $$

CREATE FUNCTION fn_TinhDiemTrungBinhSinhVien(
    p_MaSV VARCHAR(20)
)
RETURNS DECIMAL(5,2)
DETERMINISTIC
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_diem DECIMAL(5,2);
    DECLARE total DECIMAL(10,2) DEFAULT 0;
    DECLARE countBT INT DEFAULT 0;

    -- validate input
    IF p_MaSV IS NULL OR p_MaSV = '' THEN
        RETURN -1;
    END IF;

    -- cursor lấy điểm bài nộp
    DECLARE cur CURSOR FOR
        SELECT DiemSo
        FROM BaiNop
        WHERE MaSoTaiKhoanSV = p_MaSV;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    OPEN cur;

    read_loop: LOOP
        FETCH cur INTO v_diem;
        IF done THEN
            LEAVE read_loop;
        END IF;

        IF v_diem IS NOT NULL THEN
            SET total = total + v_diem;
            SET countBT = countBT + 1;
        END IF;
    END LOOP;

    CLOSE cur;

    -- tránh chia cho 0
    IF countBT = 0 THEN
        RETURN 0;
    END IF;

    RETURN total / countBT;
END $$

DELIMITER ;

-- =====================================================
-- TRIGGER: Kiểm tra nộp bài trễ hạn
-- =====================================================
DELIMITER $$

CREATE TRIGGER trg_CheckTreHan
BEFORE INSERT ON BaiNop
FOR EACH ROW
BEGIN
    DECLARE deadline DATETIME;

    SELECT ThoiHanLamBai INTO deadline
    FROM BaiTap
    WHERE MaBaiTap = NEW.MaBaiTap;

    IF NEW.ThoiGianNopBai > deadline THEN
        SET NEW.TrangThai = 'TreHan';
    ELSE
        SET NEW.TrangThai = 'DungHan';
    END IF;
END $$

DELIMITER ;

-- =====================================================
-- TEST FUNCTION - CASE 1: Sinh viên có bài nộp
-- =====================================================

-- Tổng điểm
SELECT 
    'U001' AS MaSV,
    fn_TongDiemSinhVien('U001') AS TongDiem;

-- Điểm trung bình
SELECT 
    'U001' AS MaSV,
    fn_TinhDiemTrungBinhSinhVien('U001') AS GPA;
	
-- =====================================================
-- TEST FUNCTION - CASE 2: Không có dữ liệu
-- =====================================================

INSERT INTO NguoiDung VALUES 
('U100', 'testsv', 'pass', 'test@gmail.com', 'Test SV', 'Student', '2026-01-01', NULL, 'Active');

INSERT INTO SinhVien VALUES 
('U100', '2022', 'Khoa hoc may tinh');

-- Test
SELECT fn_TongDiemSinhVien('U100') AS TongDiem;
SELECT fn_TinhDiemTrungBinhSinhVien('U100') AS GPA;

-- =====================================================
-- TEST FUNCTION - CASE 3: Input lỗi
-- =====================================================

SELECT fn_TongDiemSinhVien(NULL) AS Test1;
SELECT fn_TinhDiemTrungBinhSinhVien('') AS Test2;

-- =====================================================
-- TEST FUNCTION - CASE 4: Nhiều bài nộp
-- =====================================================

-- Tạo tài liệu mới (không trùng)
INSERT INTO TaiLieu VALUES 
('TL100', 'Test2.zip', 'zip', NOW(), 2.0, 'U001', NULL, NULL, NULL);

INSERT INTO TaiLieu VALUES 
('TL101', 'Test3.zip', 'zip', NOW(), 2.0, 'U001', NULL, NULL, NULL);

-- Insert bài nộp
INSERT INTO BaiNop 
VALUES ('BN100', 'BT001', 'U001', 'TL100', 7.00, 100, '2026-04-21 20:00:00', 'DungHan');

INSERT INTO BaiNop 
VALUES ('BN101', 'BT001', 'U001', 'TL101', 9.00, 100, '2026-04-22 20:00:00', 'DungHan');

-- Test lại
SELECT fn_TongDiemSinhVien('U001') AS TongDiemMoi;
SELECT fn_TinhDiemTrungBinhSinhVien('U001') AS GPAMoi;

-- TEST TRIGGER
INSERT INTO TaiLieu VALUES 
('TL999', 'Test.zip', 'zip', NOW(), 2.0, 'U001', NULL, NULL, NULL);

INSERT INTO BaiNop 
VALUES ('BN999', 'BT001', 'U001', 'TL999', 8.0, 100, '2026-05-01 10:00:00', NULL);

SELECT MaBaiNop, TrangThai FROM BaiNop WHERE MaBaiNop = 'BN999';