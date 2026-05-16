import { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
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

import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../services/api";

const drawerWidth = 280;

type MenuItem = {
  label: string;
  path: string;
  icon: React.ReactNode;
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

export function MainLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadUnreadNotifications = async () => {
      if (!user?.id) {
        setUnreadNotificationCount(0);
        return;
      }

      try {
        const items = await api.getNotifications(user.id);
        if (cancelled) return;

        const unreadCount = items.filter((item) => !item.read).length;
        setUnreadNotificationCount(unreadCount);
      } catch {
        if (!cancelled) {
          setUnreadNotificationCount(0);
        }
      }
    };

    loadUnreadNotifications();

    return () => {
      cancelled = true;
    };
  }, [user?.id, location.pathname]);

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

  const handleMenuClick = (path: string) => {
    navigate(path);

    if (path === "/notifications") {
      setUnreadNotificationCount(0);
    }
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

            const iconNode =
              item.path === "/notifications" && unreadNotificationCount > 0 ? (
                <Badge
                  badgeContent={unreadNotificationCount}
                  color="error"
                  max={99}
                  overlap="circular"
                >
                  {item.icon}
                </Badge>
              ) : (
                item.icon
              );

            return (
              <ListItemButton
                key={item.path}
                selected={active}
                onClick={() => handleMenuClick(item.path)}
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
                  {iconNode}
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
