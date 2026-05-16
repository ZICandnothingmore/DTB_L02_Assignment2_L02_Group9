import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import {
  Assignment,
  CheckCircle,
  FactCheck,
  People,
  School,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";

import { api } from "../services/api";
import type {
  BaiTap,
  BaiNopDisplay,
  TeachingClass,
} from "../services/api";
import { useAuth } from "../contexts/AuthContext";

function formatDateTime(value?: string | null) {
  if (!value) return "-";

  const date = new Date(String(value).replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return format(date, "dd/MM/yyyy HH:mm");
}

function isGraded(submission: BaiNopDisplay) {
  return submission.DiemSo !== null && submission.DiemSo !== undefined;
}

function getClassValue(item: TeachingClass) {
  return `${item.MaKhoaHoc}__${item.MaSoLop}`;
}

export function LecturerDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [teachingClasses, setTeachingClasses] = useState<TeachingClass[]>([]);
  const [assignments, setAssignments] = useState<BaiTap[]>([]);
  const [submissions, setSubmissions] = useState<BaiNopDisplay[]>([]);
  const [selectedClassValue, setSelectedClassValue] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError("");

      const [classData, assignmentData, submissionData] = await Promise.all([
        api.getTeachingClasses(user.id),
        api.getBaiTap(),
        api.getBaiNop(),
      ]);

      setTeachingClasses(classData);
      setAssignments(assignmentData);
      setSubmissions(submissionData);

      if (classData.length > 0) {
        setSelectedClassValue((prev) => prev || getClassValue(classData[0]));
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải dashboard giảng viên"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const selectedClass = useMemo(() => {
    return teachingClasses.find(
      (item) => getClassValue(item) === selectedClassValue
    );
  }, [teachingClasses, selectedClassValue]);

  const selectedAssignments = useMemo(() => {
    if (!selectedClass) return [];

    return assignments.filter((assignment) => {
      const sameClass = assignment.MaSoLop === selectedClass.MaSoLop;
      const sameCourse = assignment.MaKhoaHoc === selectedClass.MaKhoaHoc;

      return sameClass || sameCourse;
    });
  }, [assignments, selectedClass]);

  const selectedAssignmentIds = useMemo(() => {
    return selectedAssignments.map((item) => item.MaBaiTap);
  }, [selectedAssignments]);

  const selectedSubmissions = useMemo(() => {
    return submissions.filter((submission) =>
      selectedAssignmentIds.includes(submission.MaBaiTap)
    );
  }, [submissions, selectedAssignmentIds]);

  const pendingSubmissions = selectedSubmissions.filter(
    (submission) => !isGraded(submission)
  );

  const gradedSubmissions = selectedSubmissions.filter(isGraded);

  const onTimeSubmissions = selectedSubmissions.filter(
    (submission) => submission.TrangThai === "DungHan"
  );

  const lateSubmissions = selectedSubmissions.filter(
    (submission) => submission.TrangThai === "TreHan"
  );

  const stats = [
    {
      title: "Lớp đang xem",
      value: selectedClass?.MaSoLop || "-",
      subtitle: selectedClass?.MaKhoaHoc || "",
      icon: <School sx={{ fontSize: 40 }} />,
      color: "#1976d2",
    },
    {
      title: "Bài tập trong lớp",
      value: selectedAssignments.length.toString(),
      subtitle: selectedClass?.TenKhoaHoc || "",
      icon: <Assignment sx={{ fontSize: 40 }} />,
      color: "#ed6c02",
    },
    {
      title: "Tổng bài nộp",
      value: selectedSubmissions.length.toString(),
      subtitle: `${onTimeSubmissions.length} đúng hạn, ${lateSubmissions.length} trễ hạn`,
      icon: <People sx={{ fontSize: 40 }} />,
      color: "#2e7d32",
    },
    {
      title: "Chờ chấm điểm",
      value: pendingSubmissions.length.toString(),
      subtitle: `${gradedSubmissions.length} bài đã chấm`,
      icon: <CheckCircle sx={{ fontSize: 40 }} />,
      color: "#9c27b0",
    },
  ];

  const assignmentRows = selectedAssignments.map((assignment) => {
    const assignmentSubmissions = selectedSubmissions.filter(
      (submission) => submission.MaBaiTap === assignment.MaBaiTap
    );

    const gradedCount = assignmentSubmissions.filter(isGraded).length;
    const pendingCount = assignmentSubmissions.length - gradedCount;

    return {
      assignment,
      total: assignmentSubmissions.length,
      gradedCount,
      pendingCount,
    };
  });

  const recentSubmissions = selectedSubmissions
    .slice()
    .sort((a, b) => {
      const timeA = new Date(String(a.ThoiGianNopBai).replace(" ", "T")).getTime();
      const timeB = new Date(String(b.ThoiGianNopBai).replace(" ", "T")).getTime();

      return timeB - timeA;
    })
    .slice(0, 5);

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Dashboard Giảng viên
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Quản lý bài tập và bài nộp theo từng khóa học - lớp mà giảng viên phụ trách
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            select
            fullWidth
            label="Chọn khóa học - lớp phụ trách"
            value={selectedClassValue}
            onChange={(e) => setSelectedClassValue(e.target.value)}
            disabled={teachingClasses.length === 0}
          >
            {teachingClasses.map((item) => (
              <MenuItem key={getClassValue(item)} value={getClassValue(item)}>
                {item.MaKhoaHoc} - {item.TenKhoaHoc} • Lớp {item.MaSoLop}
                {item.HocKyTrienKhai ? ` (${item.HocKyTrienKhai})` : ""}
              </MenuItem>
            ))}
          </TextField>

          {selectedClass ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Đang xem: <strong>{selectedClass.TenKhoaHoc}</strong> • Lớp:{" "}
              <strong>{selectedClass.MaSoLop}</strong> • Học kỳ:{" "}
              <strong>{selectedClass.HocKyTrienKhai || "Chưa có"}</strong>
            </Typography>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Tài khoản giảng viên này chưa được phân công khóa học/lớp nào.
            </Typography>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {stats.map((stat) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={stat.title}>
                <Card
                  sx={{
                    height: "100%",
                    "&:hover": {
                      boxShadow: 4,
                      transform: "translateY(-2px)",
                    },
                    transition: "all 0.3s",
                  }}
                >
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                      }}
                    >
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

                        {stat.subtitle && (
                          <Typography variant="caption" color="text.secondary">
                            {stat.subtitle}
                          </Typography>
                        )}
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
          </Grid>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Card>
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 2,
                    }}
                  >
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        Bài tập trong lớp {selectedClass?.MaSoLop || ""}
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        Chỉ hiển thị bài tập thuộc lớp/khóa mà giảng viên phụ trách
                      </Typography>
                    </Box>

                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => navigate("/assignments")}
                    >
                      Tạo bài tập
                    </Button>
                  </Box>

                  <List>
                    {assignmentRows.length > 0 ? (
                      assignmentRows.map((row) => (
                        <ListItem
                          key={row.assignment.MaBaiTap}
                          sx={{
                            border: "1px solid #e0e0e0",
                            borderRadius: 1,
                            mb: 1,
                            "&:hover": { bgcolor: "#f5f5f5" },
                          }}
                        >
                          <ListItemText
                            primary={
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                  flexWrap: "wrap",
                                }}
                              >
                                <Typography
                                  variant="subtitle1"
                                  fontWeight="medium"
                                  component="span"
                                >
                                  {row.assignment.TenBaiTap}
                                </Typography>

                                <Chip
                                  label={`Lớp ${row.assignment.MaSoLop}`}
                                  size="small"
                                  color="primary"
                                  variant="outlined"
                                />

                                <Chip
                                  label={`Hạn: ${formatDateTime(row.assignment.ThoiHanLamBai)}`}
                                  size="small"
                                  variant="outlined"
                                />
                              </Box>
                            }
                            secondary={
                              <Box sx={{ mt: 1 }}>
                                <Typography variant="body2" color="text.secondary">
                                  {row.assignment.NoiDungDeBai ||
                                    "Không có mô tả đề bài."}
                                </Typography>

                                <Typography variant="caption" color="text.secondary">
                                  {row.total} bài nộp • {row.gradedCount} đã chấm •{" "}
                                  {row.pendingCount} chờ chấm
                                </Typography>
                              </Box>
                            }
                          />
                        </ListItem>
                      ))
                    ) : (
                      <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                        Chưa có bài tập nào trong lớp này.
                      </Typography>
                    )}
                  </List>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Bài nộp gần đây
                  </Typography>

                  <List>
                    {recentSubmissions.length > 0 ? (
                      recentSubmissions.map((submission) => (
                        <ListItem
                          key={submission.MaBaiNop}
                          sx={{
                            border: "1px solid #e0e0e0",
                            borderRadius: 1,
                            mb: 1,
                          }}
                        >
                          <ListItemText
                            primary={
                              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                                <Typography variant="body2" fontWeight="bold">
                                  {submission.HoVaTen || submission.MaSoTaiKhoanSV}
                                </Typography>

                                <Chip
                                  label={
                                    submission.TrangThai === "TreHan"
                                      ? "Trễ hạn"
                                      : "Đúng hạn"
                                  }
                                  size="small"
                                  color={
                                    submission.TrangThai === "TreHan"
                                      ? "warning"
                                      : "success"
                                  }
                                />
                              </Box>
                            }
                            secondary={
                              <>
                                <Typography variant="caption" display="block">
                                  Mã bài nộp: {submission.MaBaiNop}
                                </Typography>

                                <Typography variant="caption" display="block">
                                  Thời gian nộp:{" "}
                                  {formatDateTime(submission.ThoiGianNopBai)}
                                </Typography>

                                <Typography variant="caption" display="block">
                                  Điểm:{" "}
                                  {isGraded(submission)
                                    ? submission.DiemSo
                                    : "Chưa chấm"}
                                </Typography>
                              </>
                            }
                          />
                        </ListItem>
                      ))
                    ) : (
                      <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                        Chưa có bài nộp trong lớp này.
                      </Typography>
                    )}
                  </List>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<FactCheck />}
                    sx={{ mt: 2 }}
                    onClick={() => navigate("/submissions")}
                  >
                    Quản lý bài nộp
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
}