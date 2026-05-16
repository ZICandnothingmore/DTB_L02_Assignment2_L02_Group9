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
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import {
  Assignment,
  CheckCircle,
  Timer,
  TrendingUp,
} from "@mui/icons-material";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { api } from "../services/api";
import type {
  BaiTap,
  BaiNopDisplay,
  StudentClass,
  TeachingClass,
} from "../services/api";
import { useAuth } from "../contexts/AuthContext";

type CourseOption = {
  MaKhoaHoc: string;
  TenKhoaHoc: string;
  HocKyTrienKhai?: string;
  classes: string[];
};

function getCourseId(assignment: BaiTap) {
  return assignment.MaKhoaHoc || assignment.MaSoLop || "UNKNOWN";
}

function getCourseName(assignment: BaiTap) {
  return (
    assignment.TenKhoaHoc ||
    assignment.MaKhoaHoc ||
    assignment.MaSoLop ||
    "Không rõ khóa học"
  );
}

function getSemester(assignment: BaiTap) {
  return assignment.HocKyTrienKhai || "Chưa có học kỳ";
}

function isGraded(submission: BaiNopDisplay) {
  return submission.DiemSo !== null && submission.DiemSo !== undefined;
}

function roundNumber(value: number) {
  return Math.round(value * 100) / 100;
}

function uniqueValues(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

export function Statistics() {
  const { user } = useAuth();

  const [assignments, setAssignments] = useState<BaiTap[]>([]);
  const [submissions, setSubmissions] = useState<BaiNopDisplay[]>([]);
  const [myClasses, setMyClasses] = useState<StudentClass[]>([]);
  const [teachingClasses, setTeachingClasses] = useState<TeachingClass[]>([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isStudent = user?.role === "Student";
  const isLecturer = user?.role === "Lecturer";

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [assignmentData, submissionData, classData, teachingClassData] =
        await Promise.all([
          api.getBaiTap(),
          api.getBaiNop(),
          isStudent && user?.id
            ? api.getMyClasses(user.id)
            : Promise.resolve([] as StudentClass[]),
          isLecturer && user?.id
            ? api.getTeachingClasses(user.id)
            : Promise.resolve([] as TeachingClass[]),
        ]);

      setAssignments(assignmentData);
      setSubmissions(submissionData);
      setMyClasses(classData);
      setTeachingClasses(teachingClassData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể tải dữ liệu thống kê"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role]);

  const courses: CourseOption[] = useMemo(() => {
    const map = new Map<string, CourseOption>();

    const allowedCourseIds =
      isStudent
        ? myClasses.map((item) => item.MaKhoaHoc)
        : isLecturer
        ? teachingClasses.map((item) => item.MaKhoaHoc)
        : null;

    assignments.forEach((assignment) => {
      const courseId = getCourseId(assignment);

      if (allowedCourseIds && !allowedCourseIds.includes(courseId)) {
        return;
      }

      if (!map.has(courseId)) {
        const classes =
          isStudent
            ? myClasses
                .filter((item) => item.MaKhoaHoc === courseId)
                .map((item) => item.MaSoLop)
            : isLecturer
            ? teachingClasses
                .filter((item) => item.MaKhoaHoc === courseId)
                .map((item) => item.MaSoLop)
            : assignments
                .filter((item) => getCourseId(item) === courseId)
                .map((item) => item.MaSoLop);

        map.set(courseId, {
          MaKhoaHoc: courseId,
          TenKhoaHoc: getCourseName(assignment),
          HocKyTrienKhai: getSemester(assignment),
          classes: uniqueValues(classes),
        });
      }
    });

    return Array.from(map.values());
  }, [assignments, myClasses, teachingClasses, isStudent, isLecturer]);

  useEffect(() => {
    if (courses.length === 0) {
      setSelectedCourse("");
      return;
    }

    const stillValid = courses.some(
      (course) => course.MaKhoaHoc === selectedCourse
    );

    if (!stillValid) {
      setSelectedCourse(courses[0].MaKhoaHoc);
    }
  }, [courses, selectedCourse]);

  const allowedClassIds = useMemo(() => {
    if (isStudent) {
      return myClasses.map((item) => item.MaSoLop);
    }

    if (isLecturer) {
      return teachingClasses.map((item) => item.MaSoLop);
    }

    return null;
  }, [isStudent, isLecturer, myClasses, teachingClasses]);

  const selectedAssignments = useMemo(() => {
    const allowedCourseIds =
      isStudent
        ? myClasses.map((item) => item.MaKhoaHoc)
        : isLecturer
        ? teachingClasses.map((item) => item.MaKhoaHoc)
        : null;

    return assignments.filter((assignment) => {
      const courseId = getCourseId(assignment);

      const matchesCourse = courseId === selectedCourse;
      const matchesCoursePermission =
        !allowedCourseIds || allowedCourseIds.includes(courseId);
      const matchesClassPermission =
        !allowedClassIds || allowedClassIds.includes(assignment.MaSoLop);

      return matchesCourse && matchesCoursePermission && matchesClassPermission;
    });
  }, [
    assignments,
    selectedCourse,
    myClasses,
    teachingClasses,
    allowedClassIds,
    isStudent,
    isLecturer,
  ]);

  const selectedAssignmentIds = useMemo(() => {
    return selectedAssignments.map((assignment) => assignment.MaBaiTap);
  }, [selectedAssignments]);

  const selectedSubmissions = useMemo(() => {
    return submissions.filter((submission) => {
      const belongsToCourse = selectedAssignmentIds.includes(submission.MaBaiTap);
      const belongsToStudent =
        !isStudent || submission.MaSoTaiKhoanSV === user?.id;

      return belongsToCourse && belongsToStudent;
    });
  }, [submissions, selectedAssignmentIds, isStudent, user?.id]);

  const gradedSubmissions = selectedSubmissions.filter(isGraded);

  const averageGrade =
    gradedSubmissions.length > 0
      ? roundNumber(
          gradedSubmissions.reduce(
            (sum, item) => sum + Number(item.DiemSo || 0),
            0
          ) / gradedSubmissions.length
        )
      : 0;

  const submittedCount = selectedSubmissions.length;
  const onTimeCount = selectedSubmissions.filter(
    (item) => item.TrangThai === "DungHan"
  ).length;
  const lateCount = selectedSubmissions.filter(
    (item) => item.TrangThai === "TreHan"
  ).length;
  const ungradedCount = selectedSubmissions.filter((item) => !isGraded(item)).length;

  const onTimeRate =
    submittedCount > 0 ? roundNumber((onTimeCount / submittedCount) * 100) : 0;

  const selectedCourseInfo = courses.find(
    (course) => course.MaKhoaHoc === selectedCourse
  );

  const stats = [
    {
      title: "Điểm trung bình",
      value: gradedSubmissions.length > 0 ? averageGrade.toString() : "-",
      icon: <TrendingUp sx={{ fontSize: 40 }} />,
      color: "#2e7d32",
    },
    {
      title: isStudent ? "Bài tập đã nộp" : "Tổng bài nộp",
      value: submittedCount.toString(),
      icon: <CheckCircle sx={{ fontSize: 40 }} />,
      color: "#1976d2",
    },
    {
      title: "Tỉ lệ đúng hạn",
      value: `${onTimeRate}%`,
      icon: <Timer sx={{ fontSize: 40 }} />,
      color: "#ed6c02",
    },
    {
      title: "Bài tập trong môn",
      value: selectedAssignments.length.toString(),
      icon: <Assignment sx={{ fontSize: 40 }} />,
      color: "#9c27b0",
    },
  ];

  const gradeTrend = gradedSubmissions.map((submission, index) => ({
    name: `Bài ${index + 1}`,
    grade: Number(submission.DiemSo || 0),
  }));

  const assignmentGradeData = selectedAssignments.map((assignment) => {
    const assignmentSubmissions = selectedSubmissions.filter(
      (submission) =>
        submission.MaBaiTap === assignment.MaBaiTap && isGraded(submission)
    );

    const average =
      assignmentSubmissions.length > 0
        ? roundNumber(
            assignmentSubmissions.reduce(
              (sum, submission) => sum + Number(submission.DiemSo || 0),
              0
            ) / assignmentSubmissions.length
          )
        : 0;

    return {
      name: assignment.TenBaiTap,
      grade: average,
    };
  });

  const submissionStatusData = [
    { name: "Đúng hạn", value: onTimeCount },
    { name: "Trễ hạn", value: lateCount },
    { name: "Chưa chấm", value: ungradedCount },
  ];

  const emptyRoleMessage = isStudent
    ? "Sinh viên hiện tại chưa tham gia lớp/khóa học nào."
    : isLecturer
    ? "Giảng viên hiện tại chưa được phân công lớp/khóa học nào."
    : "Không có môn học phù hợp để thống kê.";

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Thống kê & Phân tích
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        {isStudent
          ? "Theo dõi tiến độ học tập theo các môn/lớp bạn đang tham gia"
          : isLecturer
          ? "Phân tích bài nộp và điểm số theo các lớp/khóa học đang giảng dạy"
          : "Phân tích bài nộp và điểm số theo từng môn học"}
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            select
            fullWidth
            label="Chọn môn học / khóa học"
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            disabled={courses.length === 0}
          >
            {courses.map((course) => (
              <MenuItem key={course.MaKhoaHoc} value={course.MaKhoaHoc}>
                {course.MaKhoaHoc} - {course.TenKhoaHoc}
                {course.classes.length > 0
                  ? ` • Lớp ${course.classes.join(", ")}`
                  : ""}
                {course.HocKyTrienKhai ? ` (${course.HocKyTrienKhai})` : ""}
              </MenuItem>
            ))}
          </TextField>

          {selectedCourseInfo ? (
            <Box sx={{ mt: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Đang thống kê môn:{" "}
                <strong>{selectedCourseInfo.TenKhoaHoc}</strong>
                {selectedCourseInfo.HocKyTrienKhai && (
                  <>
                    {" "}
                    • Học kỳ:{" "}
                    <strong>{selectedCourseInfo.HocKyTrienKhai}</strong>
                  </>
                )}
              </Typography>

              {selectedCourseInfo.classes.length > 0 && (
                <Box sx={{ mt: 1, display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {selectedCourseInfo.classes.map((classId) => (
                    <Chip
                      key={classId}
                      label={`Lớp: ${classId}`}
                      color="success"
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Box>
              )}
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {emptyRoleMessage}
            </Typography>
          )}
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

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
                    "&:hover": { boxShadow: 4, transform: "translateY(-2px)" },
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
                        <Typography
                          color="text.secondary"
                          variant="body2"
                          gutterBottom
                        >
                          {stat.title}
                        </Typography>

                        <Typography
                          variant="h4"
                          fontWeight="bold"
                          sx={{ color: stat.color }}
                        >
                          {stat.value}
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
          </Grid>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom fontWeight="bold">
                    Xu hướng điểm số trong môn
                  </Typography>

                  {gradeTrend.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={gradeTrend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis domain={[0, 10]} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="grade"
                          name="Điểm"
                          stroke="#1976d2"
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <Typography
                      color="text.secondary"
                      align="center"
                      sx={{ py: 8 }}
                    >
                      Chưa có bài nộp đã chấm điểm trong môn này.
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom fontWeight="bold">
                    Trạng thái bài nộp
                  </Typography>

                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={submissionStatusData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={100}
                        label
                      >
                        {submissionStatusData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={["#2e7d32", "#ed6c02", "#757575"][index]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom fontWeight="bold">
                    Điểm trung bình theo bài tập trong môn
                  </Typography>

                  {assignmentGradeData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart data={assignmentGradeData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis domain={[0, 10]} />
                        <Tooltip />
                        <Bar
                          dataKey="grade"
                          name="Điểm trung bình"
                          fill="#9c27b0"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <Typography
                      color="text.secondary"
                      align="center"
                      sx={{ py: 8 }}
                    >
                      Chưa có dữ liệu bài tập trong môn này.
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
}
