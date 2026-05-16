import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  ToggleButtonGroup,
  ToggleButton,
} from '@mui/material';
import { School } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import type { UserRole } from '../contexts/AuthContext';


export function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('Student');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const success = await login(username, password);
      if (success) {
        navigate('/dashboard');
      } else {
        setError('Tên đăng nhập hoặc mật khẩu không đúng');
      }
    } catch (error) {
      setError('Có lỗi xảy ra khi đăng nhập. Vui lòng thử lại.');
    }
  };

  const quickLogin = (role: UserRole) => {
    const credentials = {
      Student: { username: "nhu2212466", password: "pass123" },
      Lecturer: { username: "gvnam", password: "pass123" },
      Admin: { username: "adminbk", password: "pass123" },
    };
  
    const cred = credentials[role];
    setSelectedRole(role);
    setUsername(cred.username);
    setPassword(cred.password);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={10} sx={{ p: 4, borderRadius: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
            <Box sx={{
              bgcolor: 'primary.main',
              borderRadius: '50%',
              p: 1.5,
              mr: 1.5,
              boxShadow: 3
            }}>
              <School sx={{ fontSize: 32, color: 'white' }} />
            </Box>
            <Typography variant="h4" component="h1" fontWeight="bold" sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              LMS
            </Typography>
          </Box>

          <Typography variant="h5" align="center" gutterBottom>
            Đăng nhập
          </Typography>

          <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }} component="div">
            Chào mừng đến với Hệ thống Quản lý Học tập
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Tên đăng nhập"
              variant="outlined"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              sx={{ mb: 2 }}
              required
            />

            <TextField
              fullWidth
              label="Mật khẩu"
              type="password"
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ mb: 3 }}
              required
            />

            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              sx={{
                mb: 3,
                py: 1.5,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                  boxShadow: 4
                }
              }}
            >
              Đăng nhập
            </Button>
          </form>

          <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #e0e0e0' }}>
            <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 2 }}>
              Demo - Đăng nhập nhanh:
            </Typography>

            <ToggleButtonGroup
              value={selectedRole}
              exclusive
              onChange={(_, value) => value && setSelectedRole(value)}
              fullWidth
              sx={{ mb: 2 }}
            >
              <ToggleButton value="Student">Sinh viên</ToggleButton>
              <ToggleButton value="Lecturer">Giảng viên</ToggleButton>
              <ToggleButton value="Admin">Quản trị</ToggleButton>
            </ToggleButtonGroup>

            <Button
              fullWidth
              variant="outlined"
              onClick={() => quickLogin(selectedRole)}
            >
            Đăng nhập với{" "}
              {selectedRole === "Student"
                ? "Sinh viên"
                : selectedRole === "Lecturer"
                ? "Giảng viên"
                : "Quản trị"}
            </Button>

            <Typography variant="caption" display="block" align="center" sx={{ mt: 2 }} color="text.secondary">
              Tất cả tài khoản demo đều dùng mật khẩu: pass123
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
