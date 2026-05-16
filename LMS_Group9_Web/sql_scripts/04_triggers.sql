USE LMS_Group9;

DROP TRIGGER IF EXISTS trg_AfterInsert_BaiDang;
DROP TRIGGER IF EXISTS trg_AfterDelete_BaiDang;
DROP TRIGGER IF EXISTS trg_AfterUpdate_BaiDang;
DROP TRIGGER IF EXISTS trg_CheckTreHan;

DELIMITER $$

-- =====================================================
-- Trigger 1: Sau khi INSERT bài đăng
-- Cập nhật thuộc tính dẫn xuất TongSoBaiDang
-- =====================================================
CREATE TRIGGER trg_AfterInsert_BaiDang
AFTER INSERT ON BaiDang
FOR EACH ROW
BEGIN
    UPDATE DienDan 
    SET TongSoBaiDang = (
        SELECT COUNT(*) 
        FROM BaiDang 
        WHERE MaDienDan = NEW.MaDienDan
    )
    WHERE MaDienDan = NEW.MaDienDan;
END $$


-- =====================================================
-- Trigger 2: Sau khi DELETE bài đăng
-- Cập nhật lại TongSoBaiDang
-- =====================================================
CREATE TRIGGER trg_AfterDelete_BaiDang
AFTER DELETE ON BaiDang
FOR EACH ROW
BEGIN
    UPDATE DienDan 
    SET TongSoBaiDang = (
        SELECT COUNT(*) 
        FROM BaiDang 
        WHERE MaDienDan = OLD.MaDienDan
    )
    WHERE MaDienDan = OLD.MaDienDan;
END $$


-- =====================================================
-- Trigger 3: Sau khi UPDATE bài đăng
-- Nếu chuyển bài đăng sang diễn đàn khác thì cập nhật cả 2 diễn đàn
-- =====================================================
CREATE TRIGGER trg_AfterUpdate_BaiDang
AFTER UPDATE ON BaiDang
FOR EACH ROW
BEGIN
    IF OLD.MaDienDan <> NEW.MaDienDan THEN

        UPDATE DienDan 
        SET TongSoBaiDang = (
            SELECT COUNT(*) 
            FROM BaiDang 
            WHERE MaDienDan = OLD.MaDienDan
        )
        WHERE MaDienDan = OLD.MaDienDan;

        UPDATE DienDan 
        SET TongSoBaiDang = (
            SELECT COUNT(*) 
            FROM BaiDang 
            WHERE MaDienDan = NEW.MaDienDan
        )
        WHERE MaDienDan = NEW.MaDienDan;

    END IF;
END $$


-- =====================================================
-- Trigger 4: Kiểm tra nộp bài trễ hạn
-- Tự động set TrangThai = DungHan / TreHan khi INSERT BaiNop
-- =====================================================
CREATE TRIGGER trg_CheckTreHan
BEFORE INSERT ON BaiNop
FOR EACH ROW
BEGIN
    DECLARE v_Deadline DATETIME;

    SELECT ThoiHanLamBai 
    INTO v_Deadline
    FROM BaiTap
    WHERE MaBaiTap = NEW.MaBaiTap;

    IF NEW.ThoiGianNopBai > v_Deadline THEN
        SET NEW.TrangThai = 'TreHan';
    ELSE
        SET NEW.TrangThai = 'DungHan';
    END IF;
END $$

DELIMITER ;