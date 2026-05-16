import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tab,
  Tabs,
  Typography,
  Alert,
} from "@mui/material";
import { ArrowBack, Assignment as AssignmentIcon, Forum as ForumIcon, Person, School } from "@mui/icons-material";
import { api } from "../services/api";
import type { BaiNopDisplay, BaiTap, CourseSummary, ForumPostItem } from "../services/api";

export function CourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState(0);
  const [course, setCourse] = useState<CourseSummary | null>(null);
  const [assignments, setAssignments] = useState<BaiTap[]>([]);
  const [submissions, setSubmissions] = useState<BaiNopDisplay[]>([]);
  const [forumPosts, setForumPosts] = useState<ForumPostItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      if (!courseId) return;
      try {
        setLoading(true);
        setError("");
        const detail = await api.getCourseDetail(courseId);
        setCourse(detail.course);
        setAssignments(detail.assignments);
        setSubmissions(detail.submissions);
        setForumPosts((await api.getForumPosts()).filter((post) => detail.assignments.some((a) => post.id.includes(a.MaBaiTap))));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Không thể tải chi tiết khóa học");
      } finally {
        setLoading(false);
      }
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  if (loading) return <Box sx={{ textAlign: "center", py: 8 }}><CircularProgress /></Box>;

  if (!course) {
    return <Box><Button startIcon={<ArrowBack />} onClick={() => navigate("/courses")} sx={{ mb: 2 }}>Quay lại</Button>{error && <Alert severity="error">{error}</Alert>}<Card><CardContent><Typography align="center" color="text.secondary">Không tìm thấy khóa học trong dữ liệu backend.</Typography></CardContent></Card></Box>;
  }

  return (
    <Box>
      <Button startIcon={<ArrowBack />} onClick={() => navigate("/courses")} sx={{ mb: 2 }}>Quay lại</Button>
      <Card sx={{ mb: 3 }}><CardContent><Grid container spacing={3}><Grid size={{ xs: 12, md: 8 }}><Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}><Avatar sx={{ bgcolor: "primary.main", width: 64, height: 64 }}><School sx={{ fontSize: 36 }} /></Avatar><Box><Typography variant="h4" fontWeight="bold">{course.code} - {course.name}</Typography><Typography color="text.secondary">{course.description}</Typography></Box></Box><Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}><Chip label={course.semester} color="primary" /><Chip label={`Giảng viên: ${course.lecturerName}`} variant="outlined" /><Chip label={`${course.assignmentCount} bài tập`} variant="outlined" /></Box></Grid></Grid></CardContent></Card>
      <Card sx={{ mb: 3 }}><Tabs value={currentTab} onChange={(_, value) => setCurrentTab(value)} variant="scrollable" scrollButtons="auto"><Tab label="Tài liệu" /><Tab label="Bài tập" /><Tab label="Diễn đàn" /><Tab label="Sinh viên" /></Tabs></Card>

      {currentTab === 0 && <Card><CardContent><Typography variant="h6" fontWeight="bold" gutterBottom>Tài liệu khóa học</Typography></CardContent></Card>}
      {currentTab === 1 && <Card><CardContent><Typography variant="h6" fontWeight="bold" gutterBottom>Bài tập</Typography><List>{assignments.map((assignment) => <ListItem key={assignment.MaBaiTap} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, mb: 1 }}><ListItemIcon><AssignmentIcon color="primary" /></ListItemIcon><ListItemText primary={assignment.TenBaiTap} secondary={`Mã bài tập: ${assignment.MaBaiTap} • Hạn: ${assignment.ThoiHanLamBai} • Điểm tối đa: ${assignment.DiemToiDa}`} /><Chip label={`${submissions.filter((s) => s.MaBaiTap === assignment.MaBaiTap).length} bài nộp`} color="primary" variant="outlined" /></ListItem>)}</List>{assignments.length === 0 && <Typography color="text.secondary">Không có bài tập.</Typography>}</CardContent></Card>}
      {currentTab === 2 && <Card><CardContent><Typography variant="h6" fontWeight="bold" gutterBottom>Diễn đàn khóa học</Typography><List>{forumPosts.map((post) => <ListItem key={post.id} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, mb: 1 }}><ListItemIcon><ForumIcon color="secondary" /></ListItemIcon><ListItemText primary={post.title} secondary={`Đăng bởi ${post.authorName} • ${post.replyCount} phản hồi`} /></ListItem>)}</List>{forumPosts.length === 0 && <Typography color="text.secondary">Chưa có dữ liệu diễn đàn từ backend.</Typography>}</CardContent></Card>}
      {currentTab === 3 && <Card><CardContent><Typography variant="h6" fontWeight="bold" gutterBottom>Sinh viên trong khóa học</Typography><Divider sx={{ mb: 2 }} /><Grid container spacing={2}>{Array.from(new Set(submissions.map((s) => s.MaSoTaiKhoanSV))).map((id) => <Grid size={{ xs: 12, md: 6 }} key={id}><Box sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: 2, display: "flex", alignItems: "center", gap: 2 }}><Avatar sx={{ bgcolor: "primary.main" }}><Person /></Avatar><Box><Typography fontWeight="bold">{submissions.find((s) => s.MaSoTaiKhoanSV === id)?.HoTenSinhVien || id}</Typography><Typography variant="body2" color="text.secondary">{id}</Typography></Box></Box></Grid>)}</Grid>{submissions.length === 0 && <Typography color="text.secondary">Chưa có sinh viên/bài nộp trong dữ liệu hiện tại.</Typography>}</CardContent></Card>}
    </Box>
  );
}
