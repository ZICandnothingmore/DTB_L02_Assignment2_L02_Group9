import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  LinearProgress,
  Grid,
  CircularProgress,
} from "@mui/material";
import { Add, Upload, CheckCircle, Schedule } from "@mui/icons-material";
import { format } from "date-fns";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api";
import type { BaiTap, BaiNopDisplay } from "../services/api";
import {
  determineSubmissionStatus,
  validateActualTimeSpent,
} from "../utils/submissionValidation";

type AssignmentStatus = "active" | "upcoming" | "overdue" | "completed";

type DisplayAssignment = BaiTap & {
  status: AssignmentStatus;
  submitted: boolean;
  grade?: number | null;
  submission?: BaiNopDisplay;
};

function formatDateTime(value?: string | null) {
  if (!value) return "Chưa có";

  const date = new Date(String(value).replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return format(date, "dd/MM/yyyy HH:mm");
}

function toDateInputValue(date: Date) {
  const clonedDate = new Date(date);
  clonedDate.setMinutes(clonedDate.getMinutes() - clonedDate.getTimezoneOffset());
  return clonedDate.toISOString().slice(0, 16);
}

function createBaiNopId() {
  return `BN${Date.now()}`;
}

function createBaiTapId() {
  return `BT${Date.now().toString().slice(-6)}`;
}

function toMysqlDateTime(value: string) {
  if (!value) return "";
  return value.replace("T", " ") + ":00";
}

function getAssignmentStatus(
  assignment: BaiTap,
  submission?: BaiNopDisplay
): AssignmentStatus {
  if (submission) {
    return "completed";
  }

  const deadline = new Date(String(assignment.ThoiHanLamBai).replace(" ", "T"));
  const now = new Date();

  if (Number.isNaN(deadline.getTime())) {
    return "active";
  }

  if (now > deadline) {
    return "overdue";
  }

  return "active";
}

function getStatusColor(status: AssignmentStatus) {
  switch (status) {
    case "active":
      return "warning";
    case "upcoming":
      return "info";
    case "overdue":
      return "error";
    case "completed":
      return "success";
    default:
      return "default";
  }
}

function getStatusText(status: AssignmentStatus) {
  switch (status) {
    case "active":
      return "Đang mở";
    case "upcoming":
      return "Sắp tới";
    case "overdue":
      return "Quá hạn";
    case "completed":
      return "Hoàn thành";
    default:
      return status;
  }
}

function getSubmissionStatusText(status?: string) {
  if (status === "DungHan") return "Đúng hạn";
  if (status === "TreHan") return "Trễ hạn";
  return status || "Chưa nộp";
}

export function Assignments() {
  const { user } = useAuth();

  const [currentTab, setCurrentTab] = useState(0);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openSubmitDialog, setOpenSubmitDialog] = useState(false);
  const [selectedAssignment, setSelectedAssignment] =
    useState<DisplayAssignment | null>(null);

  const [assignments, setAssignments] = useState<BaiTap[]>([]);
  const [submissions, setSubmissions] = useState<BaiNopDisplay[]>([]);

  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationError, setValidationError] = useState("");

  const [maTaiLieu, setMaTaiLieu] = useState("");
  const [actualTimeSpent, setActualTimeSpent] = useState<number>(60);
  const [submittedAt, setSubmittedAt] = useState(toDateInputValue(new Date()));

  const [newMaBaiTap, setNewMaBaiTap] = useState("");
  const [newTenBaiTap, setNewTenBaiTap] = useState("");
  const [newNoiDung, setNewNoiDung] = useState("");
  const [newDiemToiDa, setNewDiemToiDa] = useState<number>(10);
  const [newThoiHan, setNewThoiHan] = useState("");
  const [newThoiGianGioiHan, setNewThoiGianGioiHan] = useState<number>(60);
  const [newMaSoLop, setNewMaSoLop] = useState("L001");

  const isLecturer = user?.role === "Lecturer";
  const isStudent = user?.role === "Student";

  const loadData = async () => {
    try {
      setLoading(true);
      setPageError("");
      setSuccessMessage("");

      const [assignmentData, submissionData] = await Promise.all([
        api.getBaiTap(),
        api.getBaiNop(),
      ]);

      setAssignments(assignmentData);
      setSubmissions(submissionData);
    } catch (err) {
      setPageError(
        err instanceof Error
          ? err.message
          : "Không thể tải dữ liệu bài tập từ backend"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const displayAssignments: DisplayAssignment[] = useMemo(() => {
    return assignments.map((assignment) => {
      const submission = submissions.find(
        (item) =>
          item.MaBaiTap === assignment.MaBaiTap &&
          item.MaSoTaiKhoanSV === user?.id
      );

      return {
        ...assignment,
        submission,
        submitted: !!submission,
        grade: submission?.DiemSo,
        status: getAssignmentStatus(assignment, submission),
      };
    });
  }, [assignments, submissions, user?.id]);

  const activeAssignments = displayAssignments.filter(
    (a) => a.status === "active" || a.status === "overdue"
  );

  const upcomingAssignments = displayAssignments.filter(
    (a) => a.status === "upcoming"
  );

  const completedAssignments = displayAssignments.filter(
    (a) => a.status === "completed"
  );

  const visibleAssignments = isLecturer
    ? displayAssignments
    : currentTab === 0
    ? activeAssignments
    : currentTab === 1
    ? upcomingAssignments
    : completedAssignments;

  const handleOpenCreateAssignment = () => {
    setNewMaBaiTap(createBaiTapId());
    setNewTenBaiTap("");
    setNewNoiDung("");
    setNewDiemToiDa(10);
    setNewThoiHan("");
    setNewThoiGianGioiHan(60);
    setNewMaSoLop("L001");
    setValidationError("");
    setPageError("");
    setSuccessMessage("");
    setOpenCreateDialog(true);
  };

  const handleConfirmCreateAssignment = async () => {
    if (!newMaBaiTap.trim()) {
      setValidationError("Vui lòng nhập mã bài tập.");
      return;
    }

    if (!newTenBaiTap.trim()) {
      setValidationError("Vui lòng nhập tên bài tập.");
      return;
    }

    if (!newThoiHan) {
      setValidationError("Vui lòng chọn hạn nộp.");
      return;
    }

    if (!newMaSoLop.trim()) {
      setValidationError("Vui lòng nhập mã lớp.");
      return;
    }

    if (newDiemToiDa <= 0) {
      setValidationError("Điểm tối đa phải lớn hơn 0.");
      return;
    }

    if (newThoiGianGioiHan <= 0) {
      setValidationError("Thời gian giới hạn phải lớn hơn 0.");
      return;
    }

    try {
      setValidationError("");
      setPageError("");
      setSuccessMessage("");

      const result = await api.createBaiTap({
        MaBaiTap: newMaBaiTap.trim(),
        TenBaiTap: newTenBaiTap.trim(),
        NoiDungDeBai: newNoiDung.trim() || null,
        ThoiHanLamBai: toMysqlDateTime(newThoiHan),
        ThoiGianGioiHan: newThoiGianGioiHan,
        DiemToiDa: newDiemToiDa,
        MaSoLop: newMaSoLop.trim(),
      });

      setOpenCreateDialog(false);
      setSuccessMessage(result.message || "Tạo bài tập thành công.");
      await loadData();
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : "Không thể tạo bài tập"
      );
    }
  };

  const handleSubmit = (assignment: DisplayAssignment) => {
    setSelectedAssignment(assignment);
    setMaTaiLieu("");
    setActualTimeSpent(60);
    setSubmittedAt(toDateInputValue(new Date()));
    setValidationError("");
    setPageError("");
    setSuccessMessage("");
    setOpenSubmitDialog(true);
  };

  const handleConfirmSubmit = async () => {
    if (!selectedAssignment || !user) return;

    if (!maTaiLieu.trim()) {
      setValidationError("Vui lòng nhập mã tài liệu đã tồn tại trong database.");
      return;
    }

    const timeValidation = validateActualTimeSpent(actualTimeSpent);

    if (!timeValidation.valid) {
      setValidationError(
        timeValidation.error || "Thời gian thực hiện không hợp lệ."
      );
      return;
    }

    try {
      setValidationError("");
      setPageError("");
      setSuccessMessage("");

      const submittedDate = new Date(submittedAt);
      const status = determineSubmissionStatus(
        submittedDate,
        selectedAssignment.ThoiHanLamBai
      );

      const result = await api.createBaiNop({
        MaBaiNop: createBaiNopId(),
        MaBaiTap: selectedAssignment.MaBaiTap,
        MaSoTaiKhoanSV: user.id,
        MaTaiLieu: maTaiLieu.trim(),
        DiemSo: null,
        ThoiGianThucHienThucTe: actualTimeSpent,
        ThoiGianNopBai: toMysqlDateTime(submittedAt),
        TrangThai: status,
      });

      setSuccessMessage(result.message || "Nộp bài thành công.");

      setOpenSubmitDialog(false);
      setSelectedAssignment(null);
      await loadData();
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : "Không thể nộp bài"
      );
    }
  };

  const countSubmissionsByAssignment = (maBaiTap: string) => {
    return submissions.filter((item) => item.MaBaiTap === maBaiTap).length;
  };

  const renderAssignmentCard = (assignment: DisplayAssignment) => (
    <Grid size={{ xs: 12 }} key={assignment.MaBaiTap}>
      <Card
        sx={{
          "&:hover": { boxShadow: 4, transform: "translateY(-2px)" },
          transition: "all 0.3s",
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <CardContent>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 2,
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: "flex", gap: 1, mb: 1, flexWrap: "wrap" }}>
                <Chip
                  label={
                    assignment.TenKhoaHoc ||
                    assignment.MaKhoaHoc ||
                    assignment.MaSoLop
                  }
                  size="small"
                />

                <Chip
                  label={getStatusText(assignment.status)}
                  size="small"
                  color={getStatusColor(assignment.status)}
                />

                {assignment.submitted && (
                  <Chip
                    label={`Đã nộp - ${getSubmissionStatusText(
                      assignment.submission?.TrangThai
                    )}`}
                    size="small"
                    color={
                      assignment.submission?.TrangThai === "TreHan"
                        ? "error"
                        : "success"
                    }
                    icon={<CheckCircle />}
                  />
                )}
              </Box>

              <Typography variant="h6" fontWeight="bold" gutterBottom>
                {assignment.TenBaiTap}
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {assignment.NoiDungDeBai || "Không có mô tả đề bài."}
              </Typography>

              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Schedule fontSize="small" color="action" />
                    <Typography variant="body2">
                      Hạn nộp: {formatDateTime(assignment.ThoiHanLamBai)}
                    </Typography>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="body2">
                    Tổng điểm: {assignment.DiemToiDa}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="body2">
                    Mã bài tập: {assignment.MaBaiTap}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="body2">
                    Lớp: {assignment.MaSoLop}
                  </Typography>
                </Grid>
              </Grid>

              {assignment.submission && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Mã bài nộp: <strong>{assignment.submission.MaBaiNop}</strong>
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    Mã tài liệu: <strong>{assignment.submission.MaTaiLieu}</strong>
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    Thời gian nộp:{" "}
                    <strong>{formatDateTime(assignment.submission.ThoiGianNopBai)}</strong>
                  </Typography>
                </Box>
              )}

              {assignment.grade !== null && assignment.grade !== undefined && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Điểm của bạn: <strong>{assignment.grade}/{assignment.DiemToiDa}</strong>
                  </Typography>

                  <LinearProgress
                    variant="determinate"
                    value={(assignment.grade / assignment.DiemToiDa) * 100}
                    sx={{ mt: 1, height: 8, borderRadius: 4 }}
                  />
                </Box>
              )}
            </Box>

            <Box sx={{ ml: 2 }}>
              {isStudent &&
                !assignment.submitted &&
                assignment.status === "active" && (
                  <Button
                    variant="contained"
                    startIcon={<Upload />}
                    onClick={() => handleSubmit(assignment)}
                  >
                    Nộp bài
                  </Button>
                )}

              {isStudent &&
                !assignment.submitted &&
                assignment.status === "overdue" && (
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<Upload />}
                    onClick={() => handleSubmit(assignment)}
                  >
                    Nộp trễ
                  </Button>
                )}

              {isStudent && assignment.submitted && (
                <Button variant="outlined" disabled>
                  Đã nộp
                </Button>
              )}

              {isLecturer && (
                <Button variant="outlined">
                  Xem bài nộp ({countSubmissionsByAssignment(assignment.MaBaiTap)})
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Grid>
  );

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold">
            {isLecturer ? "Quản lý bài tập" : "Bài tập"}
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            {isLecturer
              ? "Tạo và quản lý bài tập cho các khóa học"
              : "Theo dõi và nộp bài tập"}
          </Typography>
        </Box>

        {isLecturer && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpenCreateAssignment}
          >
            Tạo bài tập mới
          </Button>
        )}
      </Box>

      {pageError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {pageError}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {successMessage}
        </Alert>
      )}

      {!isLecturer && (
        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
          <Tabs value={currentTab} onChange={(_, value) => setCurrentTab(value)}>
            <Tab label={`Đang mở (${activeAssignments.length})`} />
            <Tab label={`Sắp tới (${upcomingAssignments.length})`} />
            <Tab label={`Đã hoàn thành (${completedAssignments.length})`} />
          </Tabs>
        </Box>
      )}

      {loading ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={2}>
          {visibleAssignments.map(renderAssignmentCard)}

          {visibleAssignments.length === 0 && (
            <Grid size={{ xs: 12 }}>
              <Card>
                <CardContent>
                  <Typography align="center" color="text.secondary">
                    Không có bài tập trong mục này.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}

      <Dialog
        open={openCreateDialog}
        onClose={() => setOpenCreateDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Tạo bài tập mới</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            label="Mã bài tập"
            value={newMaBaiTap}
            onChange={(e) => setNewMaBaiTap(e.target.value)}
            sx={{ mt: 2 }}
          />

          <TextField
            fullWidth
            label="Tên bài tập"
            value={newTenBaiTap}
            onChange={(e) => setNewTenBaiTap(e.target.value)}
            sx={{ mt: 2 }}
          />

          <TextField
            fullWidth
            label="Mô tả"
            value={newNoiDung}
            onChange={(e) => setNewNoiDung(e.target.value)}
            multiline
            rows={4}
            sx={{ mt: 2 }}
          />

          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Tổng điểm"
                type="number"
                value={newDiemToiDa}
                onChange={(e) => setNewDiemToiDa(Number(e.target.value))}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Thời gian giới hạn (phút)"
                type="number"
                value={newThoiGianGioiHan}
                onChange={(e) => setNewThoiGianGioiHan(Number(e.target.value))}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Mã lớp"
                value={newMaSoLop}
                onChange={(e) => setNewMaSoLop(e.target.value)}
                placeholder="Ví dụ: L001"
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Hạn nộp"
                type="datetime-local"
                value={newThoiHan}
                onChange={(e) => setNewThoiHan(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>

          {validationError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {validationError}
            </Alert>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenCreateDialog(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleConfirmCreateAssignment}>
            Tạo bài tập
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openSubmitDialog}
        onClose={() => setOpenSubmitDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Nộp bài tập</DialogTitle>

        <DialogContent>
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 1 }}>
            {selectedAssignment?.TenBaiTap}
          </Typography>

          <Typography variant="body2" color="text.secondary" paragraph>
            Hạn nộp: {formatDateTime(selectedAssignment?.ThoiHanLamBai)}
          </Typography>

          <TextField
            fullWidth
            label="Mã tài liệu"
            value={maTaiLieu}
            onChange={(e) => setMaTaiLieu(e.target.value)}
            placeholder="Ví dụ: TL001"
            sx={{ mt: 2 }}
          />

          <TextField
            fullWidth
            label="Thời gian thực hiện thực tế (phút)"
            type="number"
            value={actualTimeSpent}
            onChange={(e) => setActualTimeSpent(Number(e.target.value))}
            inputProps={{ min: 1 }}
            sx={{ mt: 2 }}
          />

          <TextField
            fullWidth
            label="Thời gian nộp bài"
            type="datetime-local"
            value={submittedAt}
            onChange={(e) => setSubmittedAt(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ mt: 2 }}
          />

          {validationError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {validationError}
            </Alert>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenSubmitDialog(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleConfirmSubmit}>
            Nộp bài
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
