-- TRIGGER 'BEFORE INSERT'
DROP TRIGGER IF EXISTS trg_Check_BaiNop_Insert;
DELIMITER $$

CREATE TRIGGER trg_Check_BaiNop_Insert
BEFORE INSERT ON BaiNop
FOR EACH ROW
BEGIN
    DECLARE v_MaSoLop VARCHAR(20);
    DECLARE v_exists INT DEFAULT 0;

    -- Lấy lớp của bài tập
    SELECT MaSoLop INTO v_MaSoLop
    FROM BaiTap
    WHERE MaBaiTap = NEW.MaBaiTap;

    -- Kiểm tra sinh viên có thuộc lớp đó không
    SELECT COUNT(*) INTO v_exists
    FROM SinhVien_Lop
    WHERE MaSoTaiKhoanSV = NEW.MaSoTaiKhoanSV
      AND MaSoLop = v_MaSoLop;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi nghiệp vụ: Sinh viên chỉ được nộp bài tập thuộc lớp mà mình đã tham gia.';
    END IF;
END $$

DELIMITER ;

-- TRIGGER 'BEFORE UPDATE'
DROP TRIGGER IF EXISTS trg_Check_BaiNop_Update;
DELIMITER $$

CREATE TRIGGER trg_Check_BaiNop_Update
BEFORE UPDATE ON BaiNop
FOR EACH ROW
BEGIN
    DECLARE v_MaSoLop VARCHAR(20);
    DECLARE v_exists INT DEFAULT 0;

    -- Lấy lớp của bài tập mới
    SELECT MaSoLop INTO v_MaSoLop
    FROM BaiTap
    WHERE MaBaiTap = NEW.MaBaiTap;

    -- Kiểm tra sinh viên có thuộc lớp đó không
    SELECT COUNT(*) INTO v_exists
    FROM SinhVien_Lop
    WHERE MaSoTaiKhoanSV = NEW.MaSoTaiKhoanSV
      AND MaSoLop = v_MaSoLop;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi nghiệp vụ: Sinh viên chỉ được nộp bài tập thuộc lớp mà mình đã tham gia.';
    END IF;
END $$

DELIMITER ;

-- CASE ĐÚNG:
-- Sinh viên U001 thuộc L001, bài tập BT001 cũng thuộc L001
INSERT INTO TaiLieu
VALUES ('TL200', 'nop_dung.zip', 'zip', NOW(), 1.5, 'U001', 'KH001', NULL, NULL);

CALL sp_InsertBaiNop(
    'BN200',
    'BT001',
    'U001',
    'TL200',
    8.00,
    90,
    NOW(),
    'DungHan'
);


-- Case sai:
-- U001 thuộc L001, nhưng lại nộp BT002 thuộc L002
INSERT INTO TaiLieu
VALUES ('TL201', 'nop_sai.zip', 'zip', NOW(), 1.5, 'U001', 'KH001', NULL, NULL);

CALL sp_InsertBaiNop(
    'BN201',
    'BT002',
    'U001',
    'TL201',
    8.00,
    90,
    NOW(),
    'DungHan'
);
