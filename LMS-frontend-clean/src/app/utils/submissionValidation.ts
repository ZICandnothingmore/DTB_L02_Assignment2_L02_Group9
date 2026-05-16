export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validation helpers dùng cho flow BTL2.
 *
 * Lưu ý:
 * - Các ràng buộc nghiệp vụ chính vẫn được kiểm tra ở backend / MySQL:
 *   + sp_ThemBaiNop
 *   + sp_CapNhatBaiNop
 *   + sp_XoaBaiNop
 *   + trigger kiểm tra sinh viên thuộc lớp
 * - File này chỉ validate nhẹ ở frontend để tránh gửi dữ liệu quá sai.
 * - Không import mockData ở đây để tránh làm flow thật bị trả về status kiểu cũ:
 *   "on-time" / "late".
 */

export type SubmissionStatus = "DungHan" | "TreHan";

export function normalizeSubmissionStatus(status?: string | null): SubmissionStatus {
  if (!status) return "DungHan";

  const value = status.trim();

  if (
    value === "TreHan" ||
    value === "Trễ hạn" ||
    value === "Tre Han" ||
    value === "late" ||
    value === "overdue"
  ) {
    return "TreHan";
  }

  return "DungHan";
}

export function validateStudentEnrollment(): ValidationResult {
  // Flow thật để backend trigger kiểm tra.
  return { valid: true };
}

export function validateDocumentNotUsed(): ValidationResult {
  // Hiện tại chưa ràng buộc 1 tài liệu chỉ dùng 1 lần ở frontend.
  // Nếu cần thì nên kiểm tra bằng backend/database.
  return { valid: true };
}

export function validateGrade(
  grade: number | null | undefined,
  maxScore: number | string = 100
): ValidationResult {
  if (grade === null || grade === undefined) {
    return { valid: true };
  }

  const parsedMaxScore =
    typeof maxScore === "number" && !Number.isNaN(maxScore)
      ? maxScore
      : 100;

  if (Number.isNaN(Number(grade))) {
    return {
      valid: false,
      error: "Lỗi: Điểm số phải là số.",
    };
  }

  if (grade < 0 || grade > parsedMaxScore) {
    return {
      valid: false,
      error: `Lỗi: Điểm số phải nằm trong khoảng từ 0 đến ${parsedMaxScore}.`,
    };
  }

  return { valid: true };
}

export function validateActualTimeSpent(timeSpent: number): ValidationResult {
  if (Number.isNaN(Number(timeSpent))) {
    return {
      valid: false,
      error: "Lỗi: Thời gian thực hiện thực tế phải là số.",
    };
  }

  if (timeSpent <= 0) {
    return {
      valid: false,
      error: "Lỗi: Thời gian thực hiện thực tế phải lớn hơn 0.",
    };
  }

  return { valid: true };
}

export function determineSubmissionStatus(
  submittedAt: Date | string,
  deadline: Date | string
): SubmissionStatus {
  const submitDate =
    submittedAt instanceof Date
      ? submittedAt
      : new Date(String(submittedAt).replace(" ", "T"));

  const deadlineDate =
    deadline instanceof Date
      ? deadline
      : new Date(String(deadline).replace(" ", "T"));

  if (
    Number.isNaN(submitDate.getTime()) ||
    Number.isNaN(deadlineDate.getTime())
  ) {
    return "DungHan";
  }

  return submitDate <= deadlineDate ? "DungHan" : "TreHan";
}

export function validateCanDeleteSubmission(): ValidationResult {
  // Quy tắc xóa thật nằm ở sp_XoaBaiNop:
  // chỉ cho xóa khi DiemSo IS NULL.
  return { valid: true };
}

export function validateSubmission(submission: {
  studentId?: string;
  assignmentId?: string;
  grade?: number | null;
  maxScore?: number;
  actualTimeSpent: number;
  submittedAt?: Date | string;
  deadline?: Date | string;
}): ValidationResult {
  const gradeCheck = validateGrade(submission.grade, submission.maxScore ?? 100);
  if (!gradeCheck.valid) return gradeCheck;

  const timeCheck = validateActualTimeSpent(submission.actualTimeSpent);
  if (!timeCheck.valid) return timeCheck;

  return { valid: true };
}

export function calculateTotalGrade(): number {
  // Không dùng mockData trong flow thật.
  // Dashboard phụ có thể hiển thị 0 nếu chưa gọi API thống kê.
  return 0;
}

export function calculateAverageGrade(): number {
  // Không dùng mockData trong flow thật.
  // Dashboard phụ có thể hiển thị 0 nếu chưa gọi API thống kê.
  return 0;
}

export function getSubmissionStatsByCourse() {
  return {
    totalSubmissions: 0,
    lateSubmissions: 0,
    averageGrade: 0,
    gradedCount: 0,
  };
}
