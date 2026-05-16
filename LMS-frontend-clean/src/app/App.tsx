import { useMemo } from "react";
import type { ReactNode } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  AppBar,
  Avatar,
  Box,
  CircularProgress,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Button,
  Chip,
} from "@mui/material";
import {
  Dashboard,
  School,
  Assignment,
  Forum,
  Notifications,
  BarChart,
  Person,
  ManageAccounts,
  FactCheck,
  Groups,
  Logout,
} from "@mui/icons-material";

import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Login } from "./pages/Login";
import { StudentDashboard } from "./pages/StudentDashboard";
import { LecturerDashboard } from "./pages/LecturerDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";
import { Courses } from "./pages/Courses";
import { CourseDetail } from "./pages/CourseDetail";
import { Assignments } from "./pages/Assignments";
import { Forum as ForumPage } from "./pages/Forum";
import { Notifications as NotificationsPage } from "./pages/Notifications";
import { Statistics } from "./pages/Statistics";
import { Profile } from "./pages/Profile";
import { SubmissionsManagement } from "./pages/SubmissionsManagement";
import { UserManagement } from "./pages/UserManagement";
import { StudentsByFaculty } from "./pages/StudentsByFaculty";

const drawerWidth = 280;

type MenuItem = {
  label: string;
  path: string;
  icon: ReactNode;
  roles?: Array<"Student" | "Lecturer" | "Admin">;
};

const menuItems: MenuItem[] = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: <Dashboard />,
  },
  {
    label: "Khóa học",
    path: "/courses",
    icon: <School />,
  },
  {
    label: "Bài tập",
    path: "/assignments",
    icon: <Assignment />,
  },
  {
    label: "Quản lý bài nộp",
    path: "/submissions",
    icon: <FactCheck />,
    roles: ["Lecturer", "Admin"],
  },
  {
    label: "Diễn đàn",
    path: "/forum",
    icon: <Forum />,
  },
  {
    label: "Thông báo",
    path: "/notifications",
    icon: <Notifications />,
  },
  {
    label: "Thống kê",
    path: "/statistics",
    icon: <BarChart />,
  },
  {
    label: "Sinh viên cùng khoa",
    path: "/students-by-faculty",
    icon: <Groups />,
    roles: ["Student", "Lecturer", "Admin"],
  },
  {
    label: "Người dùng",
    path: "/users",
    icon: <ManageAccounts />,
    roles: ["Admin"],
  },
  {
    label: "Hồ sơ",
    path: "/profile",
    icon: <Person />,
  },
];

function getRoleLabel(role?: string) {
  switch (role) {
    case "Student":
      return "Sinh viên";
    case "Lecturer":
      return "Giảng viên";
    case "Admin":
      return "Quản trị viên";
    default:
      return "Người dùng";
  }
}

function LoadingScreen() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#f5f7fb",
      }}
    >
      <CircularProgress />
    </Box>
  );
}

function MainLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const visibleMenuItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (!item.roles) return true;
      if (!user?.role) return false;
      return item.roles.includes(user.role);
    });
  }, [user?.role]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#f5f7fb" }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: "white",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Toolbar sx={{ minHeight: "72px !important" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexGrow: 1,
            }}
          >
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 2,
                bgcolor: "primary.main",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: 2,
              }}
            >
              <School />
            </Box>

            <Box>
              <Typography variant="h6" fontWeight="bold" lineHeight={1.1}>
                LMS Group 9
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Learning Management System
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Chip
              label={getRoleLabel(user?.role)}
              color="primary"
              variant="outlined"
              size="small"
            />

            <Avatar sx={{ bgcolor: "primary.main" }}>
              {user?.fullName?.charAt(0) || "U"}
            </Avatar>

            <Box sx={{ display: { xs: "none", sm: "block" } }}>
              <Typography variant="body2" fontWeight="bold">
                {user?.fullName || "User"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email}
              </Typography>
            </Box>

            <Button
              color="error"
              startIcon={<Logout />}
              onClick={handleLogout}
              sx={{ ml: 1 }}
            >
              Đăng xuất
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: "1px solid",
            borderColor: "divider",
            bgcolor: "white",
          },
        }}
      >
        <Toolbar sx={{ minHeight: "72px !important" }} />

        <Box sx={{ p: 2 }}>
          <Box
            sx={{
              p: 2,
              borderRadius: 3,
              bgcolor: "primary.main",
              color: "white",
              mb: 2,
              boxShadow: 2,
            }}
          >
            <Typography variant="subtitle2" sx={{ opacity: 0.9 }}>
              Xin chào,
            </Typography>

            <Typography variant="h6" fontWeight="bold" noWrap>
              {user?.fullName || "Người dùng"}
            </Typography>

            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              {getRoleLabel(user?.role)}
            </Typography>
          </Box>
        </Box>

        <Divider />

        <List sx={{ px: 1.5, py: 2 }}>
          {visibleMenuItems.map((item) => {
            const active =
              location.pathname === item.path ||
              location.pathname.startsWith(`${item.path}/`);

            return (
              <ListItemButton
                key={item.path}
                selected={active}
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  py: 1.2,
                  "&.Mui-selected": {
                    bgcolor: "primary.main",
                    color: "white",
                    boxShadow: 2,
                    "&:hover": {
                      bgcolor: "primary.dark",
                    },
                    "& .MuiListItemIcon-root": {
                      color: "white",
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 42,
                    color: active ? "white" : "text.secondary",
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontWeight: active ? "bold" : 500,
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, minHeight: "100vh" }}>
        <Toolbar sx={{ minHeight: "72px !important" }} />

        <Box
          sx={{
            p: { xs: 2, md: 4 },
            maxWidth: "1600px",
            mx: "auto",
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
}

function DashboardRouter() {
  const { user } = useAuth();

  if (user?.role === "Admin") {
    return <AdminDashboard />;
  }

  if (user?.role === "Lecturer") {
    return <LecturerDashboard />;
  }

  return <StudentDashboard />;
}

function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardRouter />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:courseId" element={<CourseDetail />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/submissions" element={<SubmissionsManagement />} />
        <Route path="/forum" element={<ForumPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/users" element={<UserManagement />} />
        <Route path="/students-by-faculty" element={<StudentsByFaculty />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;