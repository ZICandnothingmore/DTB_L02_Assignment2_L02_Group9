import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Avatar,
  IconButton,
  Tabs,
  Tab,
  Grid,
  CircularProgress,
} from '@mui/material';
import {
  Add,
  Delete,
  Download,
  Grade,
  CheckCircle,
  Cancel,
  Visibility,
} from '@mui/icons-material';
import { format } from 'date-fns';

import { api } from '../services/api';
import type {
  BaiNop,
  BaiNopDisplay,
  BaiTap,
  StudentInAssignment,
  TeachingClass,
} from '../services/api';
import { useAuth } from '../contexts/AuthContext';

type StudentSubmissionRow = {
  studentId: string;
  studentName: string;
  email?: string;
  submission?: BaiNopDisplay;
  hasSubmitted: boolean;
};

function parseDate(value?: string | null) {
  if (!value) return null;
  return new Date(value.replace(' ', 'T'));
}

function formatDateTime(value?: string | null) {
  const date = parseDate(value);
  if (!date || Number.isNaN(date.getTime())) return '-';
  return format(date, 'dd/MM/yyyy HH:mm');
}

function formatDate(value?: string | null) {
  const date = parseDate(value);
  if (!date || Number.isNaN(date.getTime())) return '-';
  return format(date, 'dd/MM/yyyy');
}

function nowForInput() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function toMysqlDateTime(value: string) {
  if (!value) return '';
  return value.replace('T', ' ') + ':00';
}

function getStatusLabel(status?: string) {
  if (status === 'DungHan') return 'Đúng hạn';
  if (status === 'TreHan') return 'Trễ hạn';
  return status || 'Đã nộp';
}

function getStatusColor(status?: string): 'success' | 'warning' | 'default' {
  if (status === 'DungHan') return 'success';
  if (status === 'TreHan') return 'warning';
  return 'default';
}

function generateSubmissionId() {
  return `BN${Date.now().toString().slice(-10)}`;
}

function detectStatus(
  submitTime: string,
  deadline?: string | null
): 'DungHan' | 'TreHan' {
  if (!submitTime || !deadline) return 'DungHan';

  const submitted = new Date(submitTime.replace(' ', 'T'));
  const due = parseDate(deadline);

  if (!due || Number.isNaN(submitted.getTime()) || Number.isNaN(due.getTime())) {
    return 'DungHan';
  }

  return submitted > due ? 'TreHan' : 'DungHan';
}

function isAssignmentInTeachingClasses(
  assignment: BaiTap,
  teachingClasses: TeachingClass[]
) {
  return teachingClasses.some(
    (item) =>
      item.MaKhoaHoc === assignment.MaKhoaHoc &&
      item.MaSoLop === assignment.MaSoLop
  );
}

export function SubmissionsManagement() {
  const { user } = useAuth();

  const [assignments, setAssignments] = useState<BaiTap[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<string>('');
  const [assignment, setAssignment] = useState<BaiTap | null>(null);
  const [students, setStudents] = useState<StudentInAssignment[]>([]);
  const [submissions, setSubmissions] = useState<BaiNopDisplay[]>([]);

  const [teachingClasses, setTeachingClasses] = useState<TeachingClass[]>([]);

  const [openGradeDialog, setOpenGradeDialog] = useState(false);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);

  const [selectedSubmission, setSelectedSubmission] =
    useState<BaiNopDisplay | null>(null);
  const [selectedStudent, setSelectedStudent] =
    useState<StudentInAssignment | null>(null);

  const [grade, setGrade] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');
  const [currentTab, setCurrentTab] = useState(0);

  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [pageError, setPageError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [formMaBaiNop, setFormMaBaiNop] = useState(generateSubmissionId());
  const [formMaTaiLieu, setFormMaTaiLieu] = useState('');
  const [formActualTime, setFormActualTime] = useState<number>(60);
  const [formSubmitTime, setFormSubmitTime] = useState(nowForInput());
  const [formTrangThai, setFormTrangThai] = useState<'DungHan' | 'TreHan'>(
    'DungHan'
  );

  const isLecturer = user?.role === 'Lecturer';

  const loadDemoData = async (maBaiTap?: string) => {
    try {
      setLoading(true);
      setPageError('');
      setSuccessMessage('');

      const [allAssignments, teachingClassData] = await Promise.all([
        api.getBaiTap(),
        isLecturer && user?.id
          ? api.getTeachingClasses(user.id)
          : Promise.resolve([] as TeachingClass[]),
      ]);

      const visibleAssignments =
        isLecturer
          ? allAssignments.filter((item) =>
              isAssignmentInTeachingClasses(item, teachingClassData)
            )
          : allAssignments;

      setTeachingClasses(teachingClassData);
      setAssignments(visibleAssignments);

      const requestedAssignmentIsVisible = visibleAssignments.some(
        (item) => item.MaBaiTap === maBaiTap
      );

      const nextAssignmentId =
        requestedAssignmentIsVisible
          ? maBaiTap || ''
          : visibleAssignments[0]?.MaBaiTap || '';

      if (!nextAssignmentId) {
        setSelectedAssignment('');
        setAssignment(null);
        setStudents([]);
        setSubmissions([]);
        return;
      }

      const data = await api.getSubmissionDemoData(nextAssignmentId);

      const selected =
        visibleAssignments.find((item) => item.MaBaiTap === nextAssignmentId) ||
        data.selectedAssignment ||
        null;

      setAssignment(selected);
      setStudents(data.students || []);
      setSubmissions(data.submissions || []);
      setSelectedAssignment(nextAssignmentId);
    } catch (err) {
      setPageError(
        err instanceof Error ? err.message : 'Không thể tải dữ liệu bài nộp'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDemoData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, user?.role]);

  const studentSubmissions: StudentSubmissionRow[] = useMemo(() => {
    return students.map((student) => {
      const submission = submissions.find(
        (item) => item.MaSoTaiKhoanSV === student.MaSoTaiKhoanSV
      );

      return {
        studentId: student.MaSoTaiKhoanSV,
        studentName: student.HoVaTen,
        email: student.Email,
        submission,
        hasSubmitted: !!submission,
      };
    });
  }, [students, submissions]);

  const submittedCount = studentSubmissions.filter((s) => s.hasSubmitted).length;
  const notSubmittedCount = studentSubmissions.length - submittedCount;
  const gradedCount = submissions.filter(
    (s) => s.DiemSo !== null && s.DiemSo !== undefined
  ).length;

  const filteredStudents = studentSubmissions.filter((s) => {
    if (currentTab === 0) return true;
    if (currentTab === 1) return s.hasSubmitted;
    if (currentTab === 2) return !s.hasSubmitted;
    if (currentTab === 3) {
      return s.submission?.DiemSo !== null && s.submission?.DiemSo !== undefined;
    }
    return true;
  });

  const handleAssignmentChange = (maBaiTap: string) => {
    setSelectedAssignment(maBaiTap);
    setCurrentTab(0);
    loadDemoData(maBaiTap);
  };

  const handleOpenAdd = (student: StudentSubmissionRow) => {
    const sourceStudent =
      students.find((s) => s.MaSoTaiKhoanSV === student.studentId) || null;

    setSelectedStudent(sourceStudent);
    setFormMaBaiNop(generateSubmissionId());
    setFormMaTaiLieu('');
    setFormActualTime(assignment?.ThoiGianGioiHan || 60);
    setFormSubmitTime(nowForInput());
    setFormTrangThai('DungHan');
    setValidationError('');
    setOpenAddDialog(true);
  };

  const handleCreateSubmission = async () => {
    if (!assignment || !selectedStudent) return;

    if (
      !formMaBaiNop.trim() ||
      !formMaTaiLieu.trim() ||
      !formSubmitTime ||
      formActualTime <= 0
    ) {
      setValidationError(
        'Vui lòng nhập đầy đủ mã bài nộp, mã tài liệu, thời gian nộp và thời gian làm bài.'
      );
      return;
    }

    const mysqlSubmitTime = toMysqlDateTime(formSubmitTime);
    const payload: BaiNop = {
      MaBaiNop: formMaBaiNop.trim(),
      MaBaiTap: assignment.MaBaiTap,
      MaSoTaiKhoanSV: selectedStudent.MaSoTaiKhoanSV,
      MaTaiLieu: formMaTaiLieu.trim(),
      DiemSo: null,
      ThoiGianThucHienThucTe: formActualTime,
      ThoiGianNopBai: mysqlSubmitTime,
      TrangThai: detectStatus(mysqlSubmitTime, assignment.ThoiHanLamBai),
    };

    try {
      setActionLoading(true);
      setValidationError('');
      await api.createBaiNop(payload);

      setOpenAddDialog(false);
      setSuccessMessage(
        'Thêm bài nộp thành công. Procedure sp_ThemBaiNop và trigger kiểm tra lớp đã được gọi.'
      );
      await loadDemoData(assignment.MaBaiTap);
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : 'Không thể thêm bài nộp'
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleView = (submission: BaiNopDisplay) => {
    setSelectedSubmission(submission);
    setOpenViewDialog(true);
  };

  const handleGrade = (submission: BaiNopDisplay) => {
    setSelectedSubmission(submission);
    setGrade(submission.DiemSo ?? 0);
    setFeedback('');
    setValidationError('');
    setOpenGradeDialog(true);
  };

  const handleSaveGrade = async () => {
    if (!selectedSubmission || !assignment) return;

    if (grade < 0 || grade > Number(assignment.DiemToiDa)) {
      setValidationError(
        `Điểm số phải nằm trong khoảng từ 0 đến ${assignment.DiemToiDa}.`
      );
      return;
    }

    try {
      setActionLoading(true);
      setValidationError('');

      await api.updateBaiNop(selectedSubmission.MaBaiNop, {
        MaTaiLieu: selectedSubmission.MaTaiLieu,
        DiemSo: grade,
        ThoiGianThucHienThucTe: selectedSubmission.ThoiGianThucHienThucTe,
        ThoiGianNopBai: selectedSubmission.ThoiGianNopBai,
        TrangThai: selectedSubmission.TrangThai,
      });

      setOpenGradeDialog(false);
      setSuccessMessage('Cập nhật điểm thành công bằng procedure sp_CapNhatBaiNop.');
      await loadDemoData(assignment.MaBaiTap);
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : 'Không thể cập nhật điểm'
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSubmission = async (submission: BaiNopDisplay) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa bài nộp ${submission.MaBaiNop}?\n\nLưu ý: procedure sp_XoaBaiNop chỉ cho xóa nếu bài nộp chưa có điểm.`
    );

    if (!confirmed || !assignment) return;

    try {
      setActionLoading(true);
      setPageError('');
      setSuccessMessage('');

      await api.deleteBaiNop(submission.MaBaiNop);

      setSuccessMessage('Xóa bài nộp thành công bằng procedure sp_XoaBaiNop.');
      await loadDemoData(assignment.MaBaiTap);
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Không thể xóa bài nộp');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Quản lý bài nộp
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Xem và chấm điểm bài nộp của sinh viên bằng dữ liệu thật từ MySQL.
      </Typography>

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

      {isLecturer && teachingClasses.length === 0 && !loading && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Giảng viên hiện tại chưa được phân công khóa học/lớp nào trong bảng phutrachkhoahoc.
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12 }}>
          <TextField
            select
            fullWidth
            label="Chọn bài tập"
            value={selectedAssignment}
            onChange={(e) => handleAssignmentChange(e.target.value)}
            SelectProps={{ native: true }}
            disabled={loading || assignments.length === 0}
          >
            {assignments.map((item) => (
              <option key={item.MaBaiTap} value={item.MaBaiTap}>
                {item.TenKhoaHoc ? `${item.TenKhoaHoc} - ` : ''}
                {item.TenBaiTap} - Lớp {item.MaSoLop} (Hạn: {formatDate(item.ThoiHanLamBai)})
              </option>
            ))}
          </TextField>
        </Grid>
      </Grid>

      {assignment && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 3 }}>
                <Card variant="outlined" sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h3" color="primary" fontWeight="bold">
                    {studentSubmissions.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Tổng sinh viên
                  </Typography>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <Card variant="outlined" sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h3" color="success.main" fontWeight="bold">
                    {submittedCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Đã nộp
                  </Typography>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <Card variant="outlined" sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h3" color="warning.main" fontWeight="bold">
                    {notSubmittedCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Chưa nộp
                  </Typography>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <Card variant="outlined" sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="h3" color="info.main" fontWeight="bold">
                    {gradedCount}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Đã chấm
                  </Typography>
                </Card>
              </Grid>
            </Grid>

            <Box sx={{ mt: 3 }}>
              <Typography variant="h6" fontWeight="bold">
                {assignment.TenBaiTap}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Khóa: {assignment.MaKhoaHoc || '-'} • Lớp: {assignment.MaSoLop} •
                Điểm tối đa: {assignment.DiemToiDa} • Thời hạn:{' '}
                {formatDateTime(assignment.ThoiHanLamBai)}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      )}

      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={currentTab}
          onChange={(_, value) => setCurrentTab(value)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label={`Tất cả (${studentSubmissions.length})`} />
          <Tab label={`Đã nộp (${submittedCount})`} />
          <Tab label={`Chưa nộp (${notSubmittedCount})`} />
          <Tab label={`Đã chấm (${gradedCount})`} />
        </Tabs>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell>Sinh viên</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Mã bài nộp</TableCell>
              <TableCell>Mã tài liệu</TableCell>
              <TableCell>Thời gian nộp</TableCell>
              <TableCell>Thời gian làm</TableCell>
              <TableCell>Điểm</TableCell>
              <TableCell align="center">Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              filteredStudents.map((row) => (
                <TableRow key={row.studentId} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {row.studentName.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography fontWeight="medium">
                          {row.studentName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {row.studentId}
                          {row.email ? ` • ${row.email}` : ''}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {row.hasSubmitted ? (
                      <Chip
                        icon={<CheckCircle />}
                        label={getStatusLabel(row.submission?.TrangThai)}
                        color={getStatusColor(row.submission?.TrangThai)}
                        size="small"
                      />
                    ) : (
                      <Chip
                        icon={<Cancel />}
                        label="Chưa nộp"
                        color="warning"
                        size="small"
                      />
                    )}
                  </TableCell>
                  <TableCell>{row.submission?.MaBaiNop || '-'}</TableCell>
                  <TableCell>
                    {row.submission?.TenTaiLieu || row.submission?.MaTaiLieu || '-'}
                  </TableCell>
                  <TableCell>
                    {formatDateTime(row.submission?.ThoiGianNopBai)}
                  </TableCell>
                  <TableCell>
                    {row.submission
                      ? `${row.submission.ThoiGianThucHienThucTe} phút`
                      : '-'}
                  </TableCell>
                  <TableCell>
                    {row.submission?.DiemSo !== null &&
                    row.submission?.DiemSo !== undefined ? (
                      <Chip
                        label={`${row.submission.DiemSo}/${assignment?.DiemToiDa ?? ''}`}
                        color="success"
                        size="small"
                      />
                    ) : row.hasSubmitted ? (
                      <Chip label="Chưa chấm" color="default" size="small" />
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell align="center">
                    {row.submission ? (
                      <>
                        <IconButton
                          color="primary"
                          onClick={() => handleView(row.submission!)}
                          title="Xem chi tiết"
                        >
                          <Visibility />
                        </IconButton>
                        <IconButton
                          color="success"
                          onClick={() => handleGrade(row.submission!)}
                          title="Chấm điểm"
                        >
                          <Grade />
                        </IconButton>
                        <IconButton
                          color="info"
                          title="Tải xuống"
                          onClick={() =>
                            alert(
                              `Demo tải tài liệu: ${
                                row.submission?.TenTaiLieu ||
                                row.submission?.MaTaiLieu
                              }`
                            )
                          }
                        >
                          <Download />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleDeleteSubmission(row.submission!)}
                          title="Xóa bài nộp"
                          disabled={actionLoading}
                        >
                          <Delete />
                        </IconButton>
                      </>
                    ) : (
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Add />}
                        onClick={() => handleOpenAdd(row)}
                        disabled={actionLoading}
                      >
                        Thêm bài nộp
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}

            {!loading && filteredStudents.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  Không có dữ liệu phù hợp.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog
        open={openAddDialog}
        onClose={() => setOpenAddDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Thêm bài nộp</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Mã bài nộp"
            value={formMaBaiNop}
            onChange={(e) => setFormMaBaiNop(e.target.value)}
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Sinh viên"
            value={
              selectedStudent
                ? `${selectedStudent.HoVaTen} (${selectedStudent.MaSoTaiKhoanSV})`
                : ''
            }
            disabled
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Mã tài liệu"
            value={formMaTaiLieu}
            onChange={(e) => setFormMaTaiLieu(e.target.value)}
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Thời gian thực hiện thực tế (phút)"
            type="number"
            value={formActualTime}
            onChange={(e) => setFormActualTime(Number(e.target.value))}
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Thời gian nộp"
            type="datetime-local"
            value={formSubmitTime}
            onChange={(e) => {
              const value = e.target.value;
              setFormSubmitTime(value);
              setFormTrangThai(
                detectStatus(toMysqlDateTime(value), assignment?.ThoiHanLamBai)
              );
            }}
            InputLabelProps={{ shrink: true }}
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Trạng thái"
            value={formTrangThai === 'DungHan' ? 'Đúng hạn' : 'Trễ hạn'}
            disabled
            sx={{ mt: 2 }}
          />
          {validationError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {validationError}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddDialog(false)}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleCreateSubmission}
            disabled={actionLoading}
          >
            Lưu bài nộp
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openGradeDialog}
        onClose={() => setOpenGradeDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Chấm điểm bài nộp</DialogTitle>
        <DialogContent>
          {selectedSubmission && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Sinh viên:{' '}
                {selectedSubmission.HoTenSinhVien ||
                  selectedSubmission.MaSoTaiKhoanSV}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Mã bài nộp: {selectedSubmission.MaBaiNop}
              </Typography>
              <TextField
                fullWidth
                label={`Điểm số (0 - ${assignment?.DiemToiDa ?? ''})`}
                type="number"
                value={grade}
                onChange={(e) => setGrade(Number(e.target.value))}
                sx={{ mt: 2 }}
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Nhận xét"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                sx={{ mt: 2 }}
              />
              {validationError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {validationError}
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenGradeDialog(false)}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleSaveGrade}
            disabled={actionLoading}
          >
            Lưu điểm
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Chi tiết bài nộp</DialogTitle>
        <DialogContent>
          {selectedSubmission && (
            <Box sx={{ pt: 2 }}>
              <Typography sx={{ mb: 1 }}>
                <strong>Mã bài nộp:</strong> {selectedSubmission.MaBaiNop}
              </Typography>
              <Typography sx={{ mb: 1 }}>
                <strong>Sinh viên:</strong>{' '}
                {selectedSubmission.HoTenSinhVien ||
                  selectedSubmission.MaSoTaiKhoanSV}
              </Typography>
              <Typography sx={{ mb: 1 }}>
                <strong>Tài liệu:</strong>{' '}
                {selectedSubmission.TenTaiLieu || selectedSubmission.MaTaiLieu}
              </Typography>
              <Typography sx={{ mb: 1 }}>
                <strong>Thời gian nộp:</strong>{' '}
                {formatDateTime(selectedSubmission.ThoiGianNopBai)}
              </Typography>
              <Typography sx={{ mb: 1 }}>
                <strong>Thời gian làm:</strong>{' '}
                {selectedSubmission.ThoiGianThucHienThucTe} phút
              </Typography>
              <Typography sx={{ mb: 1 }}>
                <strong>Trạng thái:</strong>{' '}
                {getStatusLabel(selectedSubmission.TrangThai)}
              </Typography>
              <Typography sx={{ mb: 1 }}>
                <strong>Điểm:</strong> {selectedSubmission.DiemSo ?? 'Chưa chấm'}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenViewDialog(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
