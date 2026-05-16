USE LMS_Group9;

DROP PROCEDURE IF EXISTS sp_ThemBaiTap;

DELIMITER $$

CREATE PROCEDURE sp_ThemBaiTap(
    IN p_MaBaiTap VARCHAR(20),
    IN p_TenBaiTap VARCHAR(255),
    IN p_NoiDungDeBai TEXT,
    IN p_ThoiHanLamBai DATETIME,
    IN p_ThoiGianGioiHan INT,
    IN p_DiemToiDa DECIMAL(5,2),
    IN p_MaSoLop VARCHAR(20)
)
BEGIN
    DECLARE v_MaThongBao VARCHAR(20);
    DECLARE v_MaKhoaHoc VARCHAR(20);
    DECLARE v_TenKhoaHoc VARCHAR(255);
    DECLARE v_MaQTV VARCHAR(20);

    IF p_MaBaiTap IS NULL OR TRIM(p_MaBaiTap) = '' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Mã bài tập không được để trống';
    END IF;

    IF p_TenBaiTap IS NULL OR TRIM(p_TenBaiTap) = '' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Tên bài tập không được để trống';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM lop WHERE MaSoLop = p_MaSoLop
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Mã lớp không tồn tại';
    END IF;

    IF EXISTS (
        SELECT 1 FROM baitap WHERE MaBaiTap = p_MaBaiTap
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Mã bài tập đã tồn tại';
    END IF;

    IF p_ThoiHanLamBai IS NULL THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Thời hạn làm bài không được để trống';
    END IF;

    IF p_ThoiGianGioiHan IS NULL OR p_ThoiGianGioiHan <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Thời gian giới hạn phải lớn hơn 0';
    END IF;

    IF p_DiemToiDa IS NULL OR p_DiemToiDa <= 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Điểm tối đa phải lớn hơn 0';
    END IF;

    SELECT 
        l.MaKhoaHoc,
        kh.TenKhoaHoc
    INTO 
        v_MaKhoaHoc,
        v_TenKhoaHoc
    FROM lop l
    JOIN khoahoc kh ON l.MaKhoaHoc = kh.MaKhoaHoc
    WHERE l.MaSoLop = p_MaSoLop
    LIMIT 1;

    SELECT MaSoTaiKhoan
    INTO v_MaQTV
    FROM nguoidung
    WHERE VaiTro = 'Admin'
    ORDER BY MaSoTaiKhoan
    LIMIT 1;

    INSERT INTO baitap (
        MaBaiTap,
        TenBaiTap,
        NoiDungDeBai,
        ThoiHanLamBai,
        ThoiGianGioiHan,
        DiemToiDa,
        MaSoLop
    )
    VALUES (
        p_MaBaiTap,
        p_TenBaiTap,
        p_NoiDungDeBai,
        p_ThoiHanLamBai,
        p_ThoiGianGioiHan,
        p_DiemToiDa,
        p_MaSoLop
    );

    SET v_MaThongBao = CONCAT('TB', DATE_FORMAT(NOW(), '%H%i%s'), RIGHT(p_MaBaiTap, 4));

    INSERT INTO thongbao (
        MaSoThongBao,
        SourceType,
        SourceID,
        TieuDe,
        NoiDung,
        ThoiDiemPhatSinh,
        MaSoTaiKhoanQTV
    )
    VALUES (
        v_MaThongBao,
        'Assignment',
        p_MaBaiTap,
        CONCAT('Bài tập mới: ', p_TenBaiTap),
        CONCAT(
            'Khóa học ', v_TenKhoaHoc,
            ' vừa có bài tập mới. Hạn nộp: ',
            DATE_FORMAT(p_ThoiHanLamBai, '%d/%m/%Y %H:%i')
        ),
        NOW(),
        v_MaQTV
    );

    INSERT INTO thongbao_nguoidung (
        MaSoThongBao,
        MaSoTaiKhoan,
        TrangThai
    )
    SELECT
        v_MaThongBao,
        svl.MaSoTaiKhoanSV,
        'ChuaXem'
    FROM sinhvien_lop svl
    WHERE svl.MaSoLop = p_MaSoLop;
END $$

DELIMITER ;

ALTER TABLE thongbao
MODIFY SourceType ENUM('Course', 'Forum', 'Assignment', 'System') NOT NULL;