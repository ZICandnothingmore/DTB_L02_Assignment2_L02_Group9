from datetime import date, datetime
from decimal import Decimal

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from mysql.connector import Error

from database import get_db_connection

app = Flask(__name__)
CORS(app)


# =====================================================
# Helpers
# =====================================================

def to_jsonable(value):
    """Convert MySQL values to JSON-safe values."""
    if isinstance(value, Decimal):
        return float(value)

    if isinstance(value, datetime):
        return value.isoformat(sep=" ")

    if isinstance(value, date):
        return value.isoformat()

    return value


def normalize_row(row):
    return {key: to_jsonable(value) for key, value in row.items()}


def normalize_rows(rows):
    return [normalize_row(row) for row in rows]


def get_proc_results(cursor):
    """Return all rows from the last result set of a stored procedure."""
    results = []
    for result in cursor.stored_results():
        rows = result.fetchall()
        if rows:
            results = rows
    return normalize_rows(results)


def error_response(e, status_code=400):
    return jsonify({
        "success": False,
        "error": getattr(e, "msg", str(e))
    }), status_code


# =====================================================
# Root / Health
# =====================================================

@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"success": True, "message": "Backend is running"}), 200


# =====================================================
# Auth
# =====================================================

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json or {}

    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({
            "success": False,
            "message": "Thiếu tên đăng nhập hoặc mật khẩu"
        }), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        query = """
            SELECT
                MaSoTaiKhoan,
                TenDangNhap,
                Email,
                HoVaTen,
                VaiTro,
                TrangThaiTaiKhoan
            FROM nguoidung
            WHERE TenDangNhap = %s
              AND MatKhau = %s
            LIMIT 1
        """
        cursor.execute(query, (username, password))
        user = cursor.fetchone()

        if not user:
            return jsonify({
                "success": False,
                "message": "Tên đăng nhập hoặc mật khẩu không đúng"
            }), 401

        user = normalize_row(user)

        if user.get("TrangThaiTaiKhoan") != "Active":
            return jsonify({
                "success": False,
                "message": "Tài khoản đang bị khóa"
            }), 403

        return jsonify({
            "success": True,
            "message": "Đăng nhập thành công",
            "user": user
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()


# =====================================================
# 2.3 - Stored procedure: danh sách sinh viên theo khoa
# =====================================================

@app.route('/api/list', methods=['GET'])
def list_data():
    khoa = request.args.get('khoa', 'Khoa hoc may tinh')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.callproc('sp_DanhSachSinhVienTheoKhoa', (khoa,))
        results = get_proc_results(cursor)
        return jsonify(results), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()


# =====================================================
# 2.3 - Stored procedure: thống kê bài nộp theo khóa học
# =====================================================

@app.route('/api/statistics', methods=['GET'])
def statistics():
    ten_khoa_hoc = request.args.get('tenKhoaHoc', '')
    min_bai_nop = request.args.get('minBaiNop', 1)

    try:
        min_bai_nop = int(min_bai_nop)
    except ValueError:
        min_bai_nop = 1

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.callproc('sp_ThongKeBaiNopTheoKhoaHoc', (ten_khoa_hoc, min_bai_nop))
        results = get_proc_results(cursor)
        return jsonify(results), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()


# =====================================================
# 2.4 - Function demo qua stored procedure phụ trợ
# =====================================================

@app.route('/api/student-score', methods=['GET'])
def student_score():
    ma_sv = request.args.get('maSoTaiKhoanSV') or request.args.get('maSV')

    if not ma_sv:
        return jsonify({
            "success": False,
            "message": "Thiếu mã sinh viên"
        }), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.callproc('sp_ThongKeDiemSinhVien', (ma_sv,))
        results = get_proc_results(cursor)
        return jsonify({
            "success": True,
            "data": results[0] if results else None
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()


# =====================================================
# BaiTap
# =====================================================

@app.route('/api/baitap', methods=['GET'])
def get_baitap():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.callproc('sp_LayDanhSachBaiTap')
        results = get_proc_results(cursor)
        return jsonify({
            "success": True,
            "data": results
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()


@app.route('/api/baitap', methods=['POST'])
def add_baitap():
    data = request.json or {}

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        params = (
            data['MaBaiTap'],
            data['TenBaiTap'],
            data.get('NoiDungDeBai'),
            data['ThoiHanLamBai'],
            data.get('ThoiGianGioiHan'),
            data['DiemToiDa'],
            data['MaSoLop']
        )

        cursor.callproc('sp_ThemBaiTap', params)
        conn.commit()

        return jsonify({
            "success": True,
            "message": "Thêm bài tập thành công"
        }), 200

    except KeyError as e:
        return jsonify({
            "success": False,
            "error": f"Thiếu trường dữ liệu: {str(e)}"
        }), 400

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()


# =====================================================
# BaiNop - Demo chính 2.1, 2.2.1
# =====================================================

@app.route('/api/bainop', methods=['GET'])
def get_bainop():
    ma_bai_tap = request.args.get('maBaiTap')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        if ma_bai_tap:
            cursor.callproc('sp_LayBaiNopTheoBaiTap', (ma_bai_tap,))
        else:
            cursor.callproc('sp_LayTatCaBaiNop')

        results = get_proc_results(cursor)

        return jsonify({
            "success": True,
            "data": results
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()


@app.route('/api/bainop', methods=['POST'])
def add_bainop():
    data = request.json or {}

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        params = (
            data['MaBaiNop'],
            data['MaBaiTap'],
            data['MaSoTaiKhoanSV'],
            data['MaTaiLieu'],
            data.get('DiemSo'),
            data['ThoiGianThucHienThucTe'],
            data['ThoiGianNopBai'],
            data.get('TrangThai', 'DungHan')
        )

        cursor.callproc('sp_ThemBaiNop', params)
        conn.commit()

        return jsonify({
            "success": True,
            "message": "Thêm bài nộp thành công"
        }), 200

    except KeyError as e:
        return jsonify({
            "success": False,
            "error": f"Thiếu trường dữ liệu: {str(e)}"
        }), 400

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()


@app.route('/api/bainop/<ma_bai_nop>', methods=['PUT'])
def update_bainop(ma_bai_nop):
    data = request.json or {}

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        params = (
            ma_bai_nop,
            data.get('MaTaiLieu'),
            data.get('DiemSo'),
            data.get('ThoiGianThucHienThucTe'),
            data.get('ThoiGianNopBai'),
            data.get('TrangThai')
        )

        cursor.callproc('sp_CapNhatBaiNop', params)
        conn.commit()

        return jsonify({
            "success": True,
            "message": "Cập nhật bài nộp thành công"
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()


@app.route('/api/bainop/<ma_bai_nop>', methods=['DELETE'])
def delete_bainop(ma_bai_nop):
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.callproc('sp_XoaBaiNop', (ma_bai_nop,))
        conn.commit()

        return jsonify({
            "success": True,
            "message": "Xóa bài nộp thành công"
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()

@app.route('/api/my-classes', methods=['GET'])
def my_classes():
    ma_sv = request.args.get('maSoTaiKhoanSV') or request.args.get('maSV')

    if not ma_sv:
        return jsonify({
            "success": False,
            "message": "Thiếu mã sinh viên"
        }), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                svl.MaSoTaiKhoanSV,
                svl.MaSoLop,
                svl.NgayThamGia,
                l.MaKhoaHoc,
                kh.TenKhoaHoc,
                kh.HocKyTrienKhai
            FROM sinhvien_lop svl
            JOIN lop l 
                ON svl.MaSoLop = l.MaSoLop
            JOIN khoahoc kh 
                ON l.MaKhoaHoc = kh.MaKhoaHoc
            WHERE svl.MaSoTaiKhoanSV = %s
            ORDER BY kh.MaKhoaHoc, svl.MaSoLop
        """, (ma_sv,))

        results = normalize_rows(cursor.fetchall())

        return jsonify({
            "success": True,
            "data": results
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()

# =====================================================
# Demo helper: lấy dữ liệu tổng hợp cho màn Quản lý bài nộp
# =====================================================

@app.route('/api/submission-demo-data', methods=['GET'])
def submission_demo_data():
    ma_bai_tap = request.args.get('maBaiTap')

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Danh sách bài tập cho combo box
        cursor.execute("""
            SELECT
                bt.MaBaiTap,
                bt.TenBaiTap,
                bt.NoiDungDeBai,
                bt.ThoiHanLamBai,
                bt.ThoiGianGioiHan,
                bt.DiemToiDa,
                bt.MaSoLop,
                kh.MaKhoaHoc,
                kh.TenKhoaHoc
            FROM baitap bt
            JOIN lop l ON bt.MaSoLop = l.MaSoLop
            JOIN khoahoc kh ON l.MaKhoaHoc = kh.MaKhoaHoc
            ORDER BY bt.ThoiHanLamBai DESC
        """)
        assignments = normalize_rows(cursor.fetchall())

        if not ma_bai_tap and assignments:
            ma_bai_tap = assignments[0]['MaBaiTap']

        selected_assignment = None
        students = []
        submissions = []

        if ma_bai_tap:
            cursor.execute("""
                SELECT
                    bt.MaBaiTap,
                    bt.TenBaiTap,
                    bt.NoiDungDeBai,
                    bt.ThoiHanLamBai,
                    bt.ThoiGianGioiHan,
                    bt.DiemToiDa,
                    bt.MaSoLop,
                    kh.MaKhoaHoc,
                    kh.TenKhoaHoc
                FROM baitap bt
                JOIN lop l ON bt.MaSoLop = l.MaSoLop
                JOIN khoahoc kh ON l.MaKhoaHoc = kh.MaKhoaHoc
                WHERE bt.MaBaiTap = %s
            """, (ma_bai_tap,))
            row = cursor.fetchone()
            selected_assignment = normalize_row(row) if row else None

            cursor.execute("""
                SELECT
                    svl.MaSoTaiKhoanSV,
                    nd.HoVaTen,
                    nd.Email,
                    sv.KhoaChuyenNganh,
                    sv.NienKhoa
                FROM baitap bt
                JOIN sinhvien_lop svl ON bt.MaSoLop = svl.MaSoLop
                JOIN nguoidung nd ON svl.MaSoTaiKhoanSV = nd.MaSoTaiKhoan
                LEFT JOIN sinhvien sv ON sv.MaSoTaiKhoan = nd.MaSoTaiKhoan
                WHERE bt.MaBaiTap = %s
                ORDER BY nd.HoVaTen ASC
            """, (ma_bai_tap,))
            students = normalize_rows(cursor.fetchall())

            cursor.execute("""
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
                    bn.TrangThai
                FROM bainop bn
                JOIN baitap bt ON bn.MaBaiTap = bt.MaBaiTap
                JOIN nguoidung nd ON bn.MaSoTaiKhoanSV = nd.MaSoTaiKhoan
                LEFT JOIN tailieu tl ON bn.MaTaiLieu = tl.MaTaiLieu
                WHERE bn.MaBaiTap = %s
                ORDER BY bn.ThoiGianNopBai DESC
            """, (ma_bai_tap,))
            submissions = normalize_rows(cursor.fetchall())

        return jsonify({
            "success": True,
            "data": {
                "assignments": assignments,
                "selectedAssignment": selected_assignment,
                "students": students,
                "submissions": submissions
            }
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()

@app.route('/api/notifications', methods=['GET'])
def get_notifications():
    ma_so_tai_khoan = request.args.get('maSoTaiKhoan')

    if not ma_so_tai_khoan:
        return jsonify({
            "success": False,
            "message": "Thiếu mã tài khoản"
        }), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                tb.MaSoThongBao,
                tb.SourceType,
                tb.SourceID,
                tb.TieuDe,
                tb.NoiDung,
                tb.ThoiDiemPhatSinh,
                tb.MaSoTaiKhoanQTV,
                tbnd.TrangThai
            FROM thongbao_nguoidung tbnd
            JOIN thongbao tb
                ON tbnd.MaSoThongBao = tb.MaSoThongBao
            WHERE tbnd.MaSoTaiKhoan = %s
            ORDER BY tb.ThoiDiemPhatSinh DESC
        """, (ma_so_tai_khoan,))

        rows = normalize_rows(cursor.fetchall())

        data = []
        for row in rows:
            source_type = row.get("SourceType") or "system"

            if source_type == "Assignment":
                item_type = "assignment"
            elif source_type == "Forum":
                item_type = "forum"
            elif source_type == "Course":
                item_type = "announcement"
            else:
                item_type = "system"

            data.append({
                "id": row["MaSoThongBao"],
                "title": row["TieuDe"],
                "message": row["NoiDung"],
                "type": item_type,
                "createdAt": row["ThoiDiemPhatSinh"],
                "read": row["TrangThai"] == "DaXem",
                "sourceType": row["SourceType"],
                "sourceId": row["SourceID"],
            })

        return jsonify({
            "success": True,
            "data": data
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()

@app.route('/api/notifications/<ma_thong_bao>/read', methods=['PUT'])
def mark_notification_read(ma_thong_bao):
    data = request.json or {}
    ma_so_tai_khoan = data.get('maSoTaiKhoan')

    if not ma_so_tai_khoan:
        return jsonify({
            "success": False,
            "message": "Thiếu mã tài khoản"
        }), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("""
            UPDATE thongbao_nguoidung
            SET TrangThai = 'DaXem',
                ThoiDiemXem = NOW()
            WHERE MaSoThongBao = %s
              AND MaSoTaiKhoan = %s
        """, (ma_thong_bao, ma_so_tai_khoan))

        conn.commit()

        return jsonify({
            "success": True,
            "message": "Đã đánh dấu thông báo là đã xem"
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()

@app.route('/api/lecturer-classes', methods=['GET'])
def lecturer_classes():
    ma_gv = request.args.get('maSoTaiKhoanGV') or request.args.get('maGV')

    if not ma_gv:
        return jsonify({
            "success": False,
            "message": "Thiếu mã giảng viên"
        }), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT
                ptkh.MaSoTaiKhoanGV,
                nd.HoVaTen AS TenGiangVien,
                l.MaSoLop,
                kh.MaKhoaHoc,
                kh.TenKhoaHoc,
                kh.HocKyTrienKhai
            FROM phutrachkhoahoc ptkh
            JOIN nguoidung nd
                ON ptkh.MaSoTaiKhoanGV = nd.MaSoTaiKhoan
            JOIN khoahoc kh
                ON ptkh.MaKhoaHoc = kh.MaKhoaHoc
            JOIN lop l
                ON kh.MaKhoaHoc = l.MaKhoaHoc
            WHERE ptkh.MaSoTaiKhoanGV = %s
            ORDER BY kh.MaKhoaHoc, l.MaSoLop
        """, (ma_gv,))

        rows = normalize_rows(cursor.fetchall())

        return jsonify({
            "success": True,
            "data": rows
        }), 200

    except Error as e:
        return error_response(e)

    finally:
        cursor.close()
        conn.close()

if __name__ == '__main__':
    app.run(debug=True)
