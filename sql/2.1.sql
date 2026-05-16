
DROP PROCEDURE IF EXISTS sp_InsertBaiNop;
DELIMITER $$

CREATE PROCEDURE sp_InsertBaiNop(
    IN p_MaBaiNop VARCHAR(20),
    IN p_MaBaiTap VARCHAR(20),
    IN p_MaSoTaiKhoanSV VARCHAR(20),
    IN p_MaTaiLieu VARCHAR(20),
    IN p_DiemSo DECIMAL(5,2),
    IN p_ThoiGianThucHienThucTe INT,
    IN p_ThoiGianNopBai DATETIME,
    IN p_TrangThai ENUM('DungHan','TreHan')
)
BEGIN
    DECLARE v_DiemToiDa DECIMAL(5,2);
    DECLARE v_exists INT DEFAULT 0;

    -- 1. Validate mã bài nộp
    IF p_MaBaiNop IS NULL OR TRIM(p_MaBaiNop) = '' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Mã bài nộp không được để trống.';
    END IF;

    SELECT COUNT(*) INTO v_exists
    FROM BaiNop
    WHERE MaBaiNop = p_MaBaiNop;

    IF v_exists > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Mã bài nộp đã tồn tại.';
    END IF;

    -- 2. Validate bài tập tồn tại
    SELECT COUNT(*) INTO v_exists
    FROM BaiTap
    WHERE MaBaiTap = p_MaBaiTap;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Mã bài tập không tồn tại.';
    END IF;

    -- 3. Validate sinh viên tồn tại
    SELECT COUNT(*) INTO v_exists
    FROM SinhVien
    WHERE MaSoTaiKhoan = p_MaSoTaiKhoanSV;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Mã sinh viên không tồn tại.';
    END IF;

    -- 4. Validate tài liệu tồn tại
    SELECT COUNT(*) INTO v_exists
    FROM TaiLieu
    WHERE MaTaiLieu = p_MaTaiLieu;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Mã tài liệu không tồn tại.';
    END IF;

    -- 5. Validate tài liệu chưa gắn cho bài nộp khác
    SELECT COUNT(*) INTO v_exists
    FROM BaiNop
    WHERE MaTaiLieu = p_MaTaiLieu;

    IF v_exists > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Tài liệu này đã được dùng cho một bài nộp khác.';
    END IF;

    -- 6. Validate thời gian thực hiện
    IF p_ThoiGianThucHienThucTe <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Thời gian thực hiện thực tế phải lớn hơn 0.';
    END IF;

    -- 7. Validate điểm số
    SELECT DiemToiDa INTO v_DiemToiDa
    FROM BaiTap
    WHERE MaBaiTap = p_MaBaiTap;

    IF p_DiemSo IS NOT NULL AND (p_DiemSo < 0 OR p_DiemSo > v_DiemToiDa) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Điểm số phải nằm trong khoảng từ 0 đến điểm tối đa của bài tập.';
    END IF;

    -- 8. Insert
    INSERT INTO BaiNop(
        MaBaiNop, MaBaiTap, MaSoTaiKhoanSV, MaTaiLieu,
        DiemSo, ThoiGianThucHienThucTe, ThoiGianNopBai, TrangThai
    )
    VALUES(
        p_MaBaiNop, p_MaBaiTap, p_MaSoTaiKhoanSV, p_MaTaiLieu,
        p_DiemSo, p_ThoiGianThucHienThucTe, p_ThoiGianNopBai, p_TrangThai
    );
END $$

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_UpdateBaiNop;
DELIMITER $$

CREATE PROCEDURE sp_UpdateBaiNop(
    IN p_MaBaiNop VARCHAR(20),
    IN p_MaTaiLieu VARCHAR(20),
    IN p_DiemSo DECIMAL(5,2),
    IN p_ThoiGianThucHienThucTe INT,
    IN p_ThoiGianNopBai DATETIME,
    IN p_TrangThai ENUM('DungHan','TreHan')
)
BEGIN
    DECLARE v_exists INT DEFAULT 0;
    DECLARE v_MaBaiTap VARCHAR(20);
    DECLARE v_DiemToiDa DECIMAL(5,2);

    -- 1. Bài nộp phải tồn tại
    SELECT COUNT(*) INTO v_exists
    FROM BaiNop
    WHERE MaBaiNop = p_MaBaiNop;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Mã bài nộp không tồn tại.';
    END IF;

    -- 2. Tài liệu mới phải tồn tại
    SELECT COUNT(*) INTO v_exists
    FROM TaiLieu
    WHERE MaTaiLieu = p_MaTaiLieu;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Mã tài liệu không tồn tại.';
    END IF;

    -- 3. Tài liệu mới chưa được dùng cho bài nộp khác
    SELECT COUNT(*) INTO v_exists
    FROM BaiNop
    WHERE MaTaiLieu = p_MaTaiLieu
      AND MaBaiNop <> p_MaBaiNop;

    IF v_exists > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Tài liệu này đã được dùng cho một bài nộp khác.';
    END IF;

    -- 4. Thời gian thực hiện
    IF p_ThoiGianThucHienThucTe <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Thời gian thực hiện thực tế phải lớn hơn 0.';
    END IF;

    -- 5. Điểm số phải hợp lệ
    SELECT MaBaiTap INTO v_MaBaiTap
    FROM BaiNop
    WHERE MaBaiNop = p_MaBaiNop;

    SELECT DiemToiDa INTO v_DiemToiDa
    FROM BaiTap
    WHERE MaBaiTap = v_MaBaiTap;

    IF p_DiemSo IS NOT NULL AND (p_DiemSo < 0 OR p_DiemSo > v_DiemToiDa) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Điểm số phải nằm trong khoảng từ 0 đến điểm tối đa của bài tập.';
    END IF;

    -- 6. Update
    UPDATE BaiNop
    SET MaTaiLieu = p_MaTaiLieu,
        DiemSo = p_DiemSo,
        ThoiGianThucHienThucTe = p_ThoiGianThucHienThucTe,
        ThoiGianNopBai = p_ThoiGianNopBai,
        TrangThai = p_TrangThai
    WHERE MaBaiNop = p_MaBaiNop;
END $$

DELIMITER ;

DROP PROCEDURE IF EXISTS sp_DeleteBaiNop;
DELIMITER $$

CREATE PROCEDURE sp_DeleteBaiNop(
    IN p_MaBaiNop VARCHAR(20)
)
BEGIN
    DECLARE v_exists INT DEFAULT 0;
    DECLARE v_DiemSo DECIMAL(5,2);

    -- 1. Bài nộp phải tồn tại
    SELECT COUNT(*) INTO v_exists
    FROM BaiNop
    WHERE MaBaiNop = p_MaBaiNop;

    IF v_exists = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Mã bài nộp không tồn tại.';
    END IF;

    -- 2. Không cho xóa nếu đã chấm điểm
    SELECT DiemSo INTO v_DiemSo
    FROM BaiNop
    WHERE MaBaiNop = p_MaBaiNop;

    IF v_DiemSo IS NOT NULL THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Lỗi: Không thể xóa bài nộp đã được chấm điểm.';
    END IF;

    -- 3. Delete
    DELETE FROM BaiNop
    WHERE MaBaiNop = p_MaBaiNop;
END $$

DELIMITER ;

-- KHÔNG THỂ INSERT VÌ KHÔNG TỒN TẠI TÀI LIỆU TƯƠNG ỨNG
CALL sp_InsertBaiNop(
    'BN100',
    'BT001',
    'U001',
    'TL999',
    8.50,
    100,
    '2026-04-22 20:00:00',
    'DungHan'
);

-- KHÔNG THỂ UPDATE VÌ ĐIỂM NẰM NGOÀI RANGE
CALL sp_UpdateBaiNop(
    'BN001',
    'TL006',
    100.00,
    120,
    '2026-04-20 20:05:00',
    'DungHan'
);

-- DELETE sai vì bài nộp đã có điểm
CALL sp_DeleteBaiNop('BN001');