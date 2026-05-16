import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  List,
  ListItem,
  ListItemText,
  Typography,
  Alert,
} from "@mui/material";
import { Assignment, Forum, School, TrendingUp } from "@mui/icons-material";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api";
import type { BaiNopDisplay, BaiTap, NotificationItem, StudentScore } from "../services/api";

function formatDateTime(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : format(date, "dd/MM/yyyy HH:mm");
}

export function StudentDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [assignments, setAssignments] = useState<BaiTap[]>([]);
  const [submissions, setSubmissions] = useState<BaiNopDisplay[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [score, setScore] = useState<StudentScore | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      try {
        setLoading(true);
        setError("");
        const [assignmentData, submissionData, notificationData, scoreData] = await Promise.all([
          api.getBaiTap(),
          api.getBaiNop(),
          api.getNotifications(user.id),
          api.getStudentScore(user.id).catch(() => null),
        ]);
        setAssignments(assignmentData);
        setSubmissions(submissionData.filter((item) => item.MaSoTaiKhoanSV === user.id));
        setNotifications(notificationData.slice(0, 4));
        setScore(scoreData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Không thể tải dashboard sinh viên");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user]);

  const pendingAssignments = useMemo(() => {
    return assignments
      .filter((assignment) => !submissions.some((submission) => submission.MaBaiTap === assignment.MaBaiTap))
      .sort((a, b) => new Date(a.ThoiHanLamBai).getTime() - new Date(b.ThoiHanLamBai).getTime())
      .slice(0, 3);
  }, [assignments, submissions]);

  const gradedSubmissions = submissions.filter((submission) => submission.DiemSo !== null && submission.DiemSo !== undefined);
  const averageGrade = score?.DiemTrungBinh ?? (gradedSubmissions.length
    ? gradedSubmissions.reduce((sum, submission) => sum + Number(submission.DiemSo || 0), 0) / gradedSubmissions.length
    : 0);
  const totalGrade = score?.TongDiem ?? gradedSubmissions.reduce((sum, submission) => sum + Number(submission.DiemSo || 0), 0);
  const courseCount = new Set(assignments.map((assignment) => assignment.MaKhoaHoc || assignment.MaSoLop)).size;

  const stats = [
    { title: "Khóa học đang học", value: courseCount.toString(), icon: <School sx={{ fontSize: 40 }} />, color: "#1976d2" },
    { title: "Bài tập chờ nộp", value: pendingAssignments.length.toString(), icon: <Assignment sx={{ fontSize: 40 }} />, color: "#ed6c02" },
    { title: "Điểm trung bình", value: averageGrade ? averageGrade.toFixed(1) : "0", icon: <TrendingUp sx={{ fontSize: 40 }} />, color: "#2e7d32" },
    { title: "Tổng điểm", value: totalGrade ? totalGrade.toFixed(1) : "0", icon: <Forum sx={{ fontSize: 40 }} />, color: "#9c27b0" },
  ];

  if (loading) {
    return <Box sx={{ textAlign: "center", py: 8 }}><CircularProgress /></Box>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Dashboard Sinh viên
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Chào mừng trở lại! Dữ liệu được lấy từ backend và cơ sở dữ liệu MySQL.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3}>
        {stats.map((stat) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={stat.title}>
            <Card sx={{ height: "100%", "&:hover": { boxShadow: 4, transform: "translateY(-2px)" }, transition: "all 0.3s" }}>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2" gutterBottom>{stat.title}</Typography>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: stat.color }}>{stat.value}</Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: stat.color, width: 56, height: 56, boxShadow: 2 }}>{stat.icon}</Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">Bài tập sắp đến hạn</Typography>
              <List>
                {pendingAssignments.map((assignment) => (
                  <ListItem key={assignment.MaBaiTap} sx={{ border: "1px solid #e0e0e0", borderRadius: 1, mb: 1, "&:hover": { bgcolor: "#f5f5f5" }, cursor: "pointer" }} onClick={() => navigate("/assignments")}>
                    <ListItemText
                      primary={<Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><Typography variant="subtitle1" fontWeight="medium" component="span">{assignment.TenBaiTap}</Typography><Chip label="Đang mở" size="small" color="warning" /></Box>}
                      secondary={`Hạn nộp: ${formatDateTime(assignment.ThoiHanLamBai)} • Điểm tối đa: ${assignment.DiemToiDa}`}
                    />
                  </ListItem>
                ))}
                {pendingAssignments.length === 0 && <Typography color="text.secondary">Không có bài tập chờ nộp.</Typography>}
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">Thông báo gần đây</Typography>
              <List>
                {notifications.map((notification) => (
                  <ListItem key={notification.id} sx={{ px: 0 }}>
                    <ListItemText primary={notification.title} secondary={notification.message} />
                  </ListItem>
                ))}
                {notifications.length === 0 && <Typography color="text.secondary">Chưa có thông báo từ dữ liệu hiện tại.</Typography>}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
