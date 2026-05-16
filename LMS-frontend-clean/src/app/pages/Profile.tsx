import { Avatar, Box, Button, Card, CardContent, Chip, Divider, Grid, TextField, Typography } from "@mui/material";
import { Edit } from "@mui/icons-material";
import { useAuth } from "../contexts/AuthContext";

function getRoleLabel(role?: string) {
  switch (role) {
    case "Student": return "Sinh viên";
    case "Lecturer": return "Giảng viên";
    case "Admin": return "Quản trị viên";
    default: return role || "Người dùng";
  }
}

export function Profile() {
  const { user } = useAuth();
  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold">Hồ sơ cá nhân</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>Quản lý thông tin tài khoản của bạn</Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card><CardContent sx={{ textAlign: "center" }}><Avatar sx={{ width: 120, height: 120, margin: "0 auto", bgcolor: "primary.main", fontSize: 48 }}>{user?.fullName?.charAt(0) || "U"}</Avatar><Typography variant="h5" sx={{ mt: 2 }} fontWeight="bold">{user?.fullName}</Typography><Chip label={getRoleLabel(user?.role)} color="primary" sx={{ mt: 1 }} /><Button variant="outlined" startIcon={<Edit />} sx={{ mt: 2 }}>Đổi ảnh đại diện</Button></CardContent></Card>
          <Card sx={{ mt: 3 }}><CardContent><Typography variant="h6" gutterBottom fontWeight="bold">Thông tin tài khoản</Typography><Divider sx={{ mb: 2 }} /><Box sx={{ mb: 2 }}><Typography variant="body2" color="text.secondary">Tên đăng nhập</Typography><Typography variant="body1" fontWeight="medium">{user?.username}</Typography></Box><Box sx={{ mb: 2 }}><Typography variant="body2" color="text.secondary">Email</Typography><Typography variant="body1" fontWeight="medium">{user?.email}</Typography></Box><Box><Typography variant="body2" color="text.secondary">Vai trò</Typography><Typography variant="body1" fontWeight="medium">{getRoleLabel(user?.role)}</Typography></Box></CardContent></Card>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}><Card><CardContent><Typography variant="h6" gutterBottom fontWeight="bold">Thông tin cá nhân</Typography><Divider sx={{ mb: 3 }} /><Grid container spacing={2}><Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Họ và tên" defaultValue={user?.fullName} /></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Email" defaultValue={user?.email} /></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Tên đăng nhập" defaultValue={user?.username} /></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Vai trò" value={getRoleLabel(user?.role)} disabled /></Grid><Grid size={{ xs: 12 }}><TextField fullWidth multiline rows={4} label="Ghi chú" defaultValue="Thông tin hồ sơ được lấy từ phiên đăng nhập backend." /></Grid><Grid size={{ xs: 12 }}><Button variant="contained">Lưu thay đổi</Button></Grid></Grid></CardContent></Card></Grid>
      </Grid>
    </Box>
  );
}
