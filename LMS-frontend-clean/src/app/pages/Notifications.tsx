import { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Tab,
  Tabs,
  Typography,
  Alert,
} from "@mui/material";
import { Announcement, Assignment, Delete, Forum, Grade, MarkEmailRead, Settings } from "@mui/icons-material";
import { format } from "date-fns";
import { api } from "../services/api";
import type { NotificationItem } from "../services/api";
import { useAuth } from "../contexts/AuthContext";

function formatDateTime(value?: string) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : format(date, "dd/MM/yyyy HH:mm");
}

export function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [currentTab, setCurrentTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await api.getNotifications(user?.id);
        setNotifications(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Không thể tải thông báo");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user?.id]);

  const unreadNotifications = notifications.filter((n) => !n.read);
  const readNotifications = notifications.filter((n) => n.read);
  const visibleNotifications = currentTab === 0 ? notifications : currentTab === 1 ? unreadNotifications : readNotifications;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "assignment": return <Assignment />;
      case "grade": return <Grade />;
      case "announcement": return <Announcement />;
      case "forum": return <Forum />;
      case "system": return <Settings />;
      default: return <Announcement />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "assignment": return "#1976d2";
      case "grade": return "#2e7d32";
      case "announcement": return "#ed6c02";
      case "forum": return "#9c27b0";
      case "system": return "#757575";
      default: return "#1976d2";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "assignment": return "Bài tập";
      case "grade": return "Điểm số";
      case "announcement": return "Thông báo";
      case "forum": return "Diễn đàn";
      case "system": return "Hệ thống";
      default: return type;
    }
  };

  const markAsRead = async (notificationId: string) => {
    if (!user?.id) return;
  
    try {
      await api.markNotificationRead(notificationId, user.id);
  
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể cập nhật thông báo");
    }
  };

  const markAllAsRead = async () => {
    if (!user?.id) return;
  
    try {
      await Promise.all(
        unreadNotifications.map((item) =>
          api.markNotificationRead(item.id, user.id)
        )
      );
  
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể cập nhật thông báo");
    }
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
  };

  const renderNotification = (notification: NotificationItem) => (
    <Card key={notification.id} sx={{ mb: 2, bgcolor: notification.read ? "transparent" : "#e3f2fd", "&:hover": { boxShadow: 4, transform: "translateY(-2px)" }, transition: "all 0.3s", border: "1px solid", borderColor: notification.read ? "divider" : "primary.light" }}>
      <CardContent>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Avatar sx={{ bgcolor: getNotificationColor(notification.type) }}>{getNotificationIcon(notification.type)}</Avatar>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <Box>
                <Box sx={{ display: "flex", gap: 1, alignItems: "center", mb: 1 }}>
                  <Typography variant="subtitle1" fontWeight={notification.read ? "normal" : "bold"}>{notification.title}</Typography>
                  <Chip label={getTypeLabel(notification.type)} size="small" />
                  {!notification.read && <Chip label="Mới" size="small" color="primary" />}
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{notification.message}</Typography>
                <Typography variant="caption" color="text.secondary">{formatDateTime(notification.createdAt)}</Typography>
              </Box>
              <Box>
                {!notification.read && <IconButton size="small" onClick={() => markAsRead(notification.id)}><MarkEmailRead /></IconButton>}
                <IconButton size="small" color="error" onClick={() => deleteNotification(notification.id)}><Delete /></IconButton>
              </Box>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">Thông báo</Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>Thông báo được sinh từ dữ liệu bài tập và bài nộp trong database.</Typography>
        </Box>
        {unreadNotifications.length > 0 && <Button variant="outlined" startIcon={<MarkEmailRead />} onClick={markAllAsRead}>Đánh dấu tất cả đã đọc</Button>}
      </Box>
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      <Tabs value={currentTab} onChange={(_, value) => setCurrentTab(value)} sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tab label={`Tất cả (${notifications.length})`} />
        <Tab label={`Chưa đọc (${unreadNotifications.length})`} />
        <Tab label={`Đã đọc (${readNotifications.length})`} />
      </Tabs>
      {loading ? <Box sx={{ textAlign: "center", py: 8 }}><CircularProgress /></Box> : visibleNotifications.length > 0 ? visibleNotifications.map(renderNotification) : <Card><CardContent><Typography align="center" color="text.secondary">Không có thông báo phù hợp.</Typography></CardContent></Card>}
    </Box>
  );
}
