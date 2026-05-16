USE LMS_Group9;

DROP FUNCTION IF EXISTS fn_TongDiemSinhVien;
DROP FUNCTION IF EXISTS fn_TinhDiemTrungBinhSinhVien;

DELIMITER $$

-- =====================================================
-- Function 1: Tính tổng điểm các bài nộp của sinh viên
-- =====================================================
CREATE FUNCTION fn_TongDiemSinhVien(
    p_MaSV VARCHAR(20)
)
RETURNS DECIMAL(10,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_diem DECIMAL(5,2);
    DECLARE total DECIMAL(10,2) DEFAULT 0;

    DECLARE cur CURSOR FOR
        SELECT DiemSo
        FROM BaiNop
        WHERE MaSoTaiKhoanSV = p_MaSV;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    IF p_MaSV IS NULL OR TRIM(p_MaSV) = '' THEN
        RETURN -1;
    END IF;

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


-- =====================================================
-- Function 2: Tính điểm trung bình của sinh viên
-- =====================================================
CREATE FUNCTION fn_TinhDiemTrungBinhSinhVien(
    p_MaSV VARCHAR(20)
)
RETURNS DECIMAL(5,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE v_diem DECIMAL(5,2);
    DECLARE total DECIMAL(10,2) DEFAULT 0;
    DECLARE countBT INT DEFAULT 0;

    DECLARE cur CURSOR FOR
        SELECT DiemSo
        FROM BaiNop
        WHERE MaSoTaiKhoanSV = p_MaSV;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    IF p_MaSV IS NULL OR TRIM(p_MaSV) = '' THEN
        RETURN -1;
    END IF;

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

    IF countBT = 0 THEN
        RETURN 0;
    END IF;

    RETURN total / countBT;
END $$

DELIMITER ;

-- SELECT 
    'SV_TEST_01' AS MaSV,
    fn_TongDiemSinhVien('SV_TEST_01') AS TongDiem,
    fn_TinhDiemTrungBinhSinhVien('SV_TEST_01') AS DiemTrungBinh;

SELECT fn_TongDiemSinhVien(NULL) AS TestTongDiemNull;
SELECT fn_TinhDiemTrungBinhSinhVien('') AS TestGPARong;