import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  AdminPanelSettings,
  Assignment,
  Groups,
  People,
  PersonAdd,
  School,
} from "@mui/icons-material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { api } from "../services/api";
import type { DashboardSummary } from "../services/api";

type LatestUser = {
  MaSoTaiKhoan: string;
  TenDangNhap: string;
  Email: string;
  HoVaTen: string;
  VaiTro: "Student" | "Lecturer" | "Admin" | string;
  NgayThamGia?: string | null;
  TrangThaiTaiKhoan?: string | null;
};

type AdminDashboardSummary = DashboardSummary & {
  totalUsers?: number;
  totalStudents?: number;
  totalLecturers?: number;
  totalAdmins?: number;
  totalCourses?: number;
  totalAssignments?: number;
  totalSubmissions?: number;
  totalGraded?: number;
  totalLate?: number;
  latestUsers?: LatestUser[];
};

function getRoleLabel(role?: string) {
  switch (role) {
    case "Student":
      return "Sinh viên";
    case "Lecturer":
      return "Giảng viên";
    case "Admin":
      return "Quản trị viên";
    default:
      return role || "Không rõ";
  }
}

function getRoleColor(role?: string): "primary" | "success" | "warning" | "default" {
  switch (role) {
    case "Student":
      return "primary";
    case "Lecturer":
      return "success";
    case "Admin":
      return "warning";
    default:
      return "default";
  }
}

function formatDate(value?: string | null) {
  if (!value) return "-";

  const date = new Date(String(value).replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("vi-VN");
}

function getInitial(name?: string) {
  return name?.trim().charAt(0).toUpperCase() || "U";
}

export function AdminDashboard() {
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await api.getDashboardSummary();
        setSummary(data as AdminDashboardSummary);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Không thể tải dashboard quản trị"
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const totalStudents = summary?.totalStudents ?? 0;
  const totalLecturers = summary?.totalLecturers ?? 0;
  const totalAdmins = summary?.totalAdmins ?? 0;
  const totalUsers =
    summary?.totalUsers ?? totalStudents + totalLecturers + totalAdmins;

  const stats = [
    {
      title: "Tổng người dùng",
      value: String(totalUsers),
      change: "nguoidung",
      icon: <People sx={{ fontSize: 40 }} />,
      color: "#1976d2",
    },
    {
      title: "Sinh viên",
      value: String(totalStudents),
      change: "VaiTro = Student",
      icon: <Groups sx={{ fontSize: 40 }} />,
      color: "#2e7d32",
    },
    {
      title: "Giảng viên",
      value: String(totalLecturers),
      change: "VaiTro = Lecturer",
      icon: <School sx={{ fontSize: 40 }} />,
      color: "#ed6c02",
    },
    {
      title: "Quản trị viên",
      value: String(totalAdmins),
      change: "VaiTro = Admin",
      icon: <AdminPanelSettings sx={{ fontSize: 40 }} />,
      color: "#9c27b0",
    },
  ];

  const roleStats = [
    { name: "Sinh viên", value: totalStudents },
    { name: "Giảng viên", value: totalLecturers },
    { name: "Quản trị viên", value: totalAdmins },
  ];

  const systemStats = [
    { name: "Khóa học", value: summary?.totalCourses ?? 0 },
    { name: "Bài tập", value: summary?.totalAssignments ?? 0 },
    { name: "Bài nộp", value: summary?.totalSubmissions ?? 0 },
    { name: "Đã chấm", value: summary?.totalGraded ?? 0 },
    { name: "Trễ hạn", value: summary?.totalLate ?? 0 },
  ];

  const latestUsers = useMemo(() => {
    return (summary?.latestUsers || []).slice(0, 5);
  }, [summary?.latestUsers]);

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Dashboard Quản trị
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Tổng quan người dùng, khóa học, bài tập và bài nộp từ database thật
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {stats.map((stat) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={stat.title}>
            <Card
              sx={{
                height: "100%",
                "&:hover": { boxShadow: 4, transform: "translateY(-2px)" },
                transition: "all 0.3s",
              }}
            >
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2" gutterBottom>
                      {stat.title}
                    </Typography>

                    <Typography
                      variant="h4"
                      fontWeight="bold"
                      sx={{ color: stat.color }}
                    >
                      {stat.value}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="success.main"
                      fontWeight="medium"
                    >
                      {stat.change}
                    </Typography>
                  </Box>

                  <Avatar
                    sx={{
                      bgcolor: stat.color,
                      width: 56,
                      height: 56,
                      boxShadow: 2,
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Cơ cấu người dùng
              </Typography>

              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={roleStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" name="Số lượng">
                    {roleStats.map((_, index) => (
                      <Cell
                        key={`role-cell-${index}`}
                        fill={["#2e7d32", "#ed6c02", "#9c27b0"][index]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Tổng quan dữ liệu hệ thống
              </Typography>

              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={systemStats}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={100}
                    label
                  >
                    {systemStats.map((_, index) => (
                      <Cell
                        key={`system-cell-${index}`}
                        fill={
                          ["#1976d2", "#2e7d32", "#ed6c02", "#9c27b0", "#757575"][
                            index
                          ]
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Người dùng mới nhất
              </Typography>

              {latestUsers.length > 0 ? (
                <List>
                  {latestUsers.map((user) => (
                    <ListItem
                      key={user.MaSoTaiKhoan}
                      sx={{
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                        mb: 1,
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: "primary.main" }}>
                          {getInitial(user.HoVaTen)}
                        </Avatar>
                      </ListItemAvatar>

                      <ListItemText
                        primary={
                          <Box
                            sx={{
                              display: "flex",
                              gap: 1,
                              alignItems: "center",
                              flexWrap: "wrap",
                            }}
                          >
                            <Typography fontWeight="bold">{user.HoVaTen}</Typography>

                            <Chip
                              label={getRoleLabel(user.VaiTro)}
                              size="small"
                              color={getRoleColor(user.VaiTro)}
                              variant="outlined"
                            />
                          </Box>
                        }
                        secondary={
                          <>
                            <Typography variant="caption" display="block">
                              {user.MaSoTaiKhoan} • {user.Email}
                            </Typography>
                            <Typography variant="caption" display="block">
                              Ngày tham gia: {formatDate(user.NgayThamGia)}
                            </Typography>
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Chi tiết số lượng hệ thống
              </Typography>

              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Nhóm dữ liệu</TableCell>
                      <TableCell align="right">Số lượng</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    <TableRow>
                      <TableCell>Người dùng</TableCell>
                      <TableCell align="right">{totalUsers}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Sinh viên</TableCell>
                      <TableCell align="right">{totalStudents}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Giảng viên</TableCell>
                      <TableCell align="right">{totalLecturers}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Quản trị viên</TableCell>
                      <TableCell align="right">{totalAdmins}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Khóa học</TableCell>
                      <TableCell align="right">{summary?.totalCourses ?? 0}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Bài tập</TableCell>
                      <TableCell align="right">
                        {summary?.totalAssignments ?? 0}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Bài nộp</TableCell>
                      <TableCell align="right">
                        {summary?.totalSubmissions ?? 0}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Bài đã chấm</TableCell>
                      <TableCell align="right">{summary?.totalGraded ?? 0}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2 }}>
                <PersonAdd color="primary" />
                <Typography variant="body2" color="text.secondary">
                  Danh sách người dùng mới nhất được sắp xếp theo NgayThamGia và
                  ThoiGianHoatDongGanNhat.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
