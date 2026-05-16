import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Avatar,
} from "@mui/material";
import { Search, People, School } from "@mui/icons-material";
import { api } from "../services/api";
import type { StudentByFaculty } from "../services/api";
import { useAuth } from "../contexts/AuthContext";

const facultyOptions = [
  "Khoa hoc may tinh",
  "Ky thuat may tinh",
  "Cong nghe phan mem",
  "He thong thong tin",
];

export function StudentsByFaculty() {
  const { user } = useAuth();

  const [faculty, setFaculty] = useState("Khoa hoc may tinh");
  const [students, setStudents] = useState<StudentByFaculty[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.getStudentsByFaculty(faculty);
      setStudents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tải danh sách sinh viên");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Sinh viên cùng khoa
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Tìm kiếm danh sách sinh viên theo chuyên ngành. Chức năng này gọi stored procedure{" "}
        <strong>sp_DanhSachSinhVienTheoKhoa</strong> từ backend.
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            sx={{
              height: "100%",
              "&:hover": { boxShadow: 4, transform: "translateY(-2px)" },
              transition: "all 0.3s",
            }}
          >
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Sinh viên tìm thấy
                  </Typography>
                  <Typography variant="h4" fontWeight="bold" color="primary">
                    {students.length}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: "primary.main", width: 56, height: 56 }}>
                  <People sx={{ fontSize: 36 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            sx={{
              height: "100%",
              "&:hover": { boxShadow: 4, transform: "translateY(-2px)" },
              transition: "all 0.3s",
            }}
          >
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Khoa đang lọc
                  </Typography>
                  <Typography variant="h6" fontWeight="bold">
                    {faculty}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: "success.main", width: 56, height: 56 }}>
                  <School sx={{ fontSize: 36 }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            sx={{
              height: "100%",
              "&:hover": { boxShadow: 4, transform: "translateY(-2px)" },
              transition: "all 0.3s",
            }}
          >
            <CardContent>
              <Typography color="text.secondary" variant="body2" gutterBottom>
                Tài khoản hiện tại
              </Typography>
              <Typography variant="h6" fontWeight="bold">
                {user?.fullName || "Chưa đăng nhập"}
              </Typography>
              <Chip
                label={user?.role || "Unknown"}
                color="primary"
                size="small"
                sx={{ mt: 1 }}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 9 }}>
            <TextField
              select
              fullWidth
              label="Chuyên ngành"
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
            >
              {facultyOptions.map((item) => (
                <MenuItem key={item} value={item}>
                  {item}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <Button
              fullWidth
              variant="contained"
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Search />}
              onClick={loadStudents}
              disabled={loading}
              sx={{ height: 56 }}
            >
              {loading ? "Đang tìm..." : "Tìm kiếm"}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: "#f5f5f5" }}>
              <TableCell>Mã tài khoản</TableCell>
              <TableCell>Họ và tên</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Khoa chuyên ngành</TableCell>
              <TableCell>Niên khóa</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {students.map((student) => (
              <TableRow
                key={student.MaSoTaiKhoan}
                hover
                sx={{
                  bgcolor: student.MaSoTaiKhoan === user?.id ? "#e3f2fd" : "inherit",
                }}
              >
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main" }}>
                      {student.HoVaTen?.charAt(0) || "S"}
                    </Avatar>
                    <Typography fontWeight="medium">
                      {student.MaSoTaiKhoan}
                    </Typography>
                    {student.MaSoTaiKhoan === user?.id && (
                      <Chip label="Bạn" color="primary" size="small" />
                    )}
                  </Box>
                </TableCell>

                <TableCell>{student.HoVaTen}</TableCell>
                <TableCell>{student.Email}</TableCell>
                <TableCell>{student.KhoaChuyenNganh}</TableCell>
                <TableCell>{student.NienKhoa}</TableCell>
              </TableRow>
            ))}

            {!loading && students.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  Không có sinh viên nào thuộc khoa này.
                </TableCell>
              </TableRow>
            )}

            {loading && (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}