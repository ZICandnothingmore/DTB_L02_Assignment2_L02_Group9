import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { FilterList, People, Search } from "@mui/icons-material";

import { api } from "../services/api";
import type {
  CourseSummary,
  StudentClass,
  TeachingClass,
} from "../services/api";
import { useAuth } from "../contexts/AuthContext";

export function Courses() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [myClasses, setMyClasses] = useState<StudentClass[]>([]);
  const [teachingClasses, setTeachingClasses] = useState<TeachingClass[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("all");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isStudent = user?.role === "Student";
  const isLecturer = user?.role === "Lecturer";

  const pageTitle =
    user?.role === "Lecturer"
      ? "Khóa học giảng dạy"
      : user?.role === "Admin"
      ? "Quản lý khóa học"
      : "Khóa học của tôi";

  const pageDescription =
    user?.role === "Lecturer"
      ? "Danh sách khóa học/lớp mà giảng viên đang phụ trách trong database."
      : user?.role === "Admin"
      ? "Danh sách khóa học được tổng hợp từ bài tập/lớp/khóa học trong database."
      : "Danh sách khóa học bạn đang tham gia theo dữ liệu lớp trong database.";

  useEffect(() => {
    const loadData = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        setError("");

        const coursePromise = api.getCourses();

        const myClassPromise =
          user.role === "Student"
            ? api.getMyClasses(user.id)
            : Promise.resolve([] as StudentClass[]);

        const teachingClassPromise =
          user.role === "Lecturer"
            ? api.getTeachingClasses(user.id)
            : Promise.resolve([] as TeachingClass[]);

        const [courseData, myClassData, teachingClassData] = await Promise.all([
          coursePromise,
          myClassPromise,
          teachingClassPromise,
        ]);

        setCourses(courseData);
        setMyClasses(myClassData);
        setTeachingClasses(teachingClassData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Không thể tải danh sách khóa học"
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user?.id, user?.role]);

  const semesters = useMemo(() => {
    return Array.from(
      new Set(
        courses
          .map((course) => String(course.semester || "").trim())
          .filter(Boolean)
      )
    );
  }, [courses]);

  const getStudentClassesByCourse = (courseCode: string) => {
    return myClasses.filter((item) => item.MaKhoaHoc === courseCode);
  };

  const getTeachingClassesByCourse = (courseCode: string) => {
    return teachingClasses.filter((item) => item.MaKhoaHoc === courseCode);
  };

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const keyword = searchQuery.trim().toLowerCase();
      const courseCode = String(course.code || "").trim();
      const courseSemester = String(course.semester || "").trim();

      const matchesSearch =
        !keyword ||
        course.name.toLowerCase().includes(keyword) ||
        courseCode.toLowerCase().includes(keyword) ||
        course.lecturerName.toLowerCase().includes(keyword);

      const matchesSemester =
        selectedSemester === "all" || courseSemester === selectedSemester;

      const matchesStudentEnrollment =
        !isStudent ||
        myClasses.some((item) => item.MaKhoaHoc === courseCode);

      const matchesLecturerTeaching =
        !isLecturer ||
        teachingClasses.some((item) => item.MaKhoaHoc === courseCode);

      return (
        matchesSearch &&
        matchesSemester &&
        matchesStudentEnrollment &&
        matchesLecturerTeaching
      );
    });
  }, [
    courses,
    searchQuery,
    selectedSemester,
    isStudent,
    isLecturer,
    myClasses,
    teachingClasses,
  ]);

  const renderClassChips = (course: CourseSummary) => {
    const courseCode = course.code;

    if (isStudent) {
      return (
        <Box sx={{ mt: 1, mb: 1, display: "flex", gap: 1, flexWrap: "wrap" }}>
          {getStudentClassesByCourse(courseCode).map((item) => (
            <Chip
              key={item.MaSoLop}
              label={`Lớp: ${item.MaSoLop}`}
              color="success"
              size="small"
              variant="outlined"
            />
          ))}
        </Box>
      );
    }

    if (isLecturer) {
      return (
        <Box sx={{ mt: 1, mb: 1, display: "flex", gap: 1, flexWrap: "wrap" }}>
          {getTeachingClassesByCourse(courseCode).map((item) => (
            <Chip
              key={item.MaSoLop}
              label={`Lớp: ${item.MaSoLop}`}
              color="success"
              size="small"
              variant="outlined"
            />
          ))}
        </Box>
      );
    }

    return null;
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        {pageTitle}
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        {pageDescription}
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                fullWidth
                placeholder="Tìm khóa học theo tên, mã hoặc giảng viên..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                fullWidth
                label="Học kỳ"
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FilterList />
                    </InputAdornment>
                  ),
                }}
              >
                <MenuItem value="all">Tất cả học kỳ</MenuItem>

                {semesters.map((semester) => (
                  <MenuItem key={semester} value={semester}>
                    {semester}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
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
        <Grid container spacing={3}>
          {filteredCourses.map((course) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={course.id}>
              <Card
                sx={{
                  height: "100%",
                  border: "1px solid",
                  borderColor: "divider",
                  cursor: "pointer",
                  "&:hover": {
                    boxShadow: 4,
                    transform: "translateY(-2px)",
                  },
                  transition: "all 0.3s",
                }}
                onClick={() => navigate(`/courses/${course.code}`)}
              >
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 2,
                      gap: 1,
                    }}
                  >
                    <Chip label={course.code} color="primary" />
                    <Chip
                      label={course.semester || "Chưa có học kỳ"}
                      variant="outlined"
                    />
                  </Box>

                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {course.name}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2, minHeight: 44 }}
                  >
                    {course.description}
                  </Typography>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Học kỳ triển khai:{" "}
                    <strong>{course.semester || "Chưa có học kỳ"}</strong>
                  </Typography>

                  {renderClassChips(course)}

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Giảng viên: <strong>{course.lecturerName}</strong>
                  </Typography>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <People fontSize="small" color="action" />
                    <Typography variant="body2">
                      {course.assignmentCount || 0} bài tập trong CSDL
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}

          {filteredCourses.length === 0 && (
            <Grid size={{ xs: 12 }}>
              <Card>
                <CardContent>
                  <Typography align="center" color="text.secondary">
                    Không tìm thấy khóa học phù hợp.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
}
