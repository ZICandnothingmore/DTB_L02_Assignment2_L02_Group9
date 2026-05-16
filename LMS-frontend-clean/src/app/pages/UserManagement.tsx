import { useEffect, useState } from "react";
import { Alert, Avatar, Box, Button, Card, CardContent, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Menu, MenuItem, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { Add, AdminPanelSettings, Delete, Edit, Lock, LockOpen, MoreVert, Person, School } from "@mui/icons-material";
import { format } from "date-fns";
import { api } from "../services/api";
import type { DisplayUser, UserRole } from "../services/api";

function getRoleIcon(role: string) { if (role === "Lecturer") return <School />; if (role === "Admin") return <AdminPanelSettings />; return <Person />; }
function getRoleColor(role: string) { if (role === "Lecturer") return "success"; if (role === "Admin") return "error"; if (role === "Student") return "primary"; return "default"; }
function getRoleLabel(role: string) { if (role === "Lecturer") return "Giảng viên"; if (role === "Admin") return "Quản trị viên"; if (role === "Student") return "Sinh viên"; return role; }
function formatDate(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? value : format(date, "dd/MM/yyyy"); }

export function UserManagement() {
  const [users, setUsers] = useState<DisplayUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<DisplayUser | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuUser, setMenuUser] = useState<DisplayUser | null>(null);
  const [formUsername, setFormUsername] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formName, setFormName] = useState("");
  const [formRole, setFormRole] = useState<UserRole>("Student");
  const [formDepartment, setFormDepartment] = useState("");
  const [formEnrollmentYear, setFormEnrollmentYear] = useState("");
  const [formPassword, setFormPassword] = useState("");

  const loadUsers = async () => {
    try { setLoading(true); setError(""); setUsers(await api.getUsers()); }
    catch (err) { setError(err instanceof Error ? err.message : "Không thể tải người dùng"); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadUsers(); }, []);

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>, user: DisplayUser) => { setAnchorEl(event.currentTarget); setMenuUser(user); };
  const handleCloseMenu = () => { setAnchorEl(null); setMenuUser(null); };
  const handleOpenCreate = () => { setFormUsername(""); setFormEmail(""); setFormName(""); setFormRole("Student"); setFormDepartment(""); setFormEnrollmentYear(""); setFormPassword(""); setOpenCreateDialog(true); };
  const handleCreateUser = () => { if (!formUsername || !formEmail || !formName || !formPassword) { alert("Vui lòng điền đầy đủ thông tin bắt buộc"); return; } setUsers((prev) => [{ id: `LOCAL${Date.now()}`, username: formUsername, email: formEmail, name: formName, role: formRole, department: formDepartment, enrollmentYear: formEnrollmentYear, accountStatus: "Active", joinedAt: new Date().toISOString() }, ...prev]); setOpenCreateDialog(false); };
  const handleOpenEdit = (user: DisplayUser) => { setSelectedUser(user); setFormUsername(user.username); setFormEmail(user.email); setFormName(user.name); setFormRole(user.role); setFormDepartment(user.department || ""); setFormEnrollmentYear(user.enrollmentYear || ""); setOpenEditDialog(true); handleCloseMenu(); };
  const handleUpdateUser = () => { if (!selectedUser) return; setUsers((prev) => prev.map((user) => user.id === selectedUser.id ? { ...user, username: formUsername, email: formEmail, name: formName, role: formRole, department: formDepartment, enrollmentYear: formEnrollmentYear } : user)); setOpenEditDialog(false); setSelectedUser(null); };
  const handleDeleteUser = (user: DisplayUser) => { if (window.confirm(`Bạn có chắc muốn xóa tài khoản "${user.name}" khỏi giao diện hiện tại?`)) setUsers((prev) => prev.filter((item) => item.id !== user.id)); handleCloseMenu(); };
  const handleToggleStatus = (user: DisplayUser) => { setUsers((prev) => prev.map((item) => item.id === user.id ? { ...item, accountStatus: item.accountStatus === "Active" ? "Locked" : "Active" } : item)); handleCloseMenu(); };

  if (loading) return <Box sx={{ textAlign: "center", py: 8 }}><CircularProgress /></Box>;

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}><Box><Typography variant="h4" fontWeight="bold">Quản lý người dùng</Typography><Typography variant="body1" color="text.secondary">Danh sách người dùng lấy từ backend nếu có endpoint /api/users; nếu chưa có thì lấy sinh viên từ procedure danh sách theo khoa.</Typography></Box><Button variant="contained" startIcon={<Add />} onClick={handleOpenCreate}>Thêm người dùng</Button></Box>
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      <Grid container spacing={3} sx={{ mb: 3 }}><Grid size={{ xs: 12, md: 4 }}><Card><CardContent><Typography color="text.secondary">Tổng người dùng</Typography><Typography variant="h4" fontWeight="bold">{users.length}</Typography></CardContent></Card></Grid><Grid size={{ xs: 12, md: 4 }}><Card><CardContent><Typography color="text.secondary">Đang hoạt động</Typography><Typography variant="h4" fontWeight="bold" color="success.main">{users.filter((u) => u.accountStatus === "Active").length}</Typography></CardContent></Card></Grid><Grid size={{ xs: 12, md: 4 }}><Card><CardContent><Typography color="text.secondary">Bị khóa</Typography><Typography variant="h4" fontWeight="bold" color="error.main">{users.filter((u) => u.accountStatus === "Locked").length}</Typography></CardContent></Card></Grid></Grid>
      <TableContainer component={Paper}><Table><TableHead><TableRow sx={{ bgcolor: "#f5f5f5" }}><TableCell>Người dùng</TableCell><TableCell>Vai trò</TableCell><TableCell>Khoa</TableCell><TableCell>Trạng thái</TableCell><TableCell>Ngày tham gia</TableCell><TableCell align="center">Thao tác</TableCell></TableRow></TableHead><TableBody>{users.map((user) => <TableRow key={user.id} hover><TableCell><Box sx={{ display: "flex", gap: 2, alignItems: "center" }}><Avatar sx={{ bgcolor: "primary.main" }}>{user.name.charAt(0)}</Avatar><Box><Typography fontWeight="bold">{user.name}</Typography><Typography variant="caption" color="text.secondary">{user.id} • {user.username} • {user.email}</Typography></Box></Box></TableCell><TableCell><Chip icon={getRoleIcon(user.role)} label={getRoleLabel(user.role)} color={getRoleColor(user.role) as any} size="small" /></TableCell><TableCell>{user.department || "-"}</TableCell><TableCell><Chip label={user.accountStatus === "Active" ? "Hoạt động" : "Bị khóa"} color={user.accountStatus === "Active" ? "success" : "error"} size="small" /></TableCell><TableCell>{formatDate(user.joinedAt)}</TableCell><TableCell align="center"><IconButton onClick={(event) => handleOpenMenu(event, user)}><MoreVert /></IconButton></TableCell></TableRow>)}</TableBody></Table></TableContainer>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleCloseMenu}><MenuItem onClick={() => menuUser && handleOpenEdit(menuUser)}><Edit fontSize="small" sx={{ mr: 1 }} />Chỉnh sửa</MenuItem><MenuItem onClick={() => menuUser && handleToggleStatus(menuUser)}>{menuUser?.accountStatus === "Active" ? <Lock fontSize="small" sx={{ mr: 1 }} /> : <LockOpen fontSize="small" sx={{ mr: 1 }} />}{menuUser?.accountStatus === "Active" ? "Khóa tài khoản" : "Mở khóa"}</MenuItem><MenuItem onClick={() => menuUser && handleDeleteUser(menuUser)} sx={{ color: "error.main" }}><Delete fontSize="small" sx={{ mr: 1 }} />Xóa</MenuItem></Menu>
      <UserDialog open={openCreateDialog} title="Thêm người dùng" onClose={() => setOpenCreateDialog(false)} onSubmit={handleCreateUser} formUsername={formUsername} setFormUsername={setFormUsername} formEmail={formEmail} setFormEmail={setFormEmail} formName={formName} setFormName={setFormName} formRole={formRole} setFormRole={setFormRole} formDepartment={formDepartment} setFormDepartment={setFormDepartment} formEnrollmentYear={formEnrollmentYear} setFormEnrollmentYear={setFormEnrollmentYear} formPassword={formPassword} setFormPassword={setFormPassword} showPassword />
      <UserDialog open={openEditDialog} title="Chỉnh sửa người dùng" onClose={() => setOpenEditDialog(false)} onSubmit={handleUpdateUser} formUsername={formUsername} setFormUsername={setFormUsername} formEmail={formEmail} setFormEmail={setFormEmail} formName={formName} setFormName={setFormName} formRole={formRole} setFormRole={setFormRole} formDepartment={formDepartment} setFormDepartment={setFormDepartment} formEnrollmentYear={formEnrollmentYear} setFormEnrollmentYear={setFormEnrollmentYear} formPassword={formPassword} setFormPassword={setFormPassword} showPassword={false} />
    </Box>
  );
}

function UserDialog(props: { open: boolean; title: string; onClose: () => void; onSubmit: () => void; formUsername: string; setFormUsername: (value: string) => void; formEmail: string; setFormEmail: (value: string) => void; formName: string; setFormName: (value: string) => void; formRole: UserRole; setFormRole: (value: UserRole) => void; formDepartment: string; setFormDepartment: (value: string) => void; formEnrollmentYear: string; setFormEnrollmentYear: (value: string) => void; formPassword: string; setFormPassword: (value: string) => void; showPassword: boolean; }) {
  return <Dialog open={props.open} onClose={props.onClose} maxWidth="sm" fullWidth><DialogTitle>{props.title}</DialogTitle><DialogContent><TextField fullWidth label="Tên đăng nhập" value={props.formUsername} onChange={(e) => props.setFormUsername(e.target.value)} sx={{ mt: 2, mb: 2 }} /><TextField fullWidth label="Email" value={props.formEmail} onChange={(e) => props.setFormEmail(e.target.value)} sx={{ mb: 2 }} /><TextField fullWidth label="Họ và tên" value={props.formName} onChange={(e) => props.setFormName(e.target.value)} sx={{ mb: 2 }} />{props.showPassword && <TextField fullWidth label="Mật khẩu" type="password" value={props.formPassword} onChange={(e) => props.setFormPassword(e.target.value)} sx={{ mb: 2 }} />}<TextField select fullWidth label="Vai trò" value={props.formRole} onChange={(e) => props.setFormRole(e.target.value as UserRole)} sx={{ mb: 2 }}><MenuItem value="Student">Sinh viên</MenuItem><MenuItem value="Lecturer">Giảng viên</MenuItem><MenuItem value="Admin">Quản trị viên</MenuItem></TextField><TextField fullWidth label="Khoa chuyên ngành" value={props.formDepartment} onChange={(e) => props.setFormDepartment(e.target.value)} sx={{ mb: 2 }} /><TextField fullWidth label="Niên khóa" value={props.formEnrollmentYear} onChange={(e) => props.setFormEnrollmentYear(e.target.value)} /></DialogContent><DialogActions><Button onClick={props.onClose}>Hủy</Button><Button variant="contained" onClick={props.onSubmit}>Lưu</Button></DialogActions></Dialog>;
}
