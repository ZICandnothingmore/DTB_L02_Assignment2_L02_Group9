import { useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import {
  Add,
  Close,
  Forum as ForumIcon,
  Reply,
  Visibility,
  KeyboardArrowDown,
  KeyboardArrowUp,
} from "@mui/icons-material";

type ForumReply = {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorRole: "Student" | "Lecturer";
  createdAt: string;
  replyTo?: string | null;
};

type ForumPost = {
  id: string;
  title: string;
  content: string;
  forumId: string;
  forumName: string;
  courseId: string;
  authorId: string;
  authorName: string;
  authorRole: "Student" | "Lecturer";
  createdAt: string;
  views: number;
  replies: ForumReply[];
};

function formatDateTime(value: string) {
  const date = new Date(value.replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");

  return `${day}/${month} ${hour}:${minute}`;
}

function formatDialogDateTime(value: string) {
  const date = new Date(value.replace(" ", "T"));

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear());
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");

  return `${day}/${month}/${year} ${hour}:${minute}`;
}

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "U";
}

function getRoleLabel(role: ForumReply["authorRole"]) {
  return role === "Lecturer" ? "Giảng viên" : "Sinh viên";
}

const demoPosts: ForumPost[] = [
  {
    id: "BD001",
    title: "Câu hỏi về Normalization",
    content: "Cho em hỏi khi nào thì cần normalize đến 3NF ạ?",
    forumId: "DD001",
    forumName: "Diễn đàn hỏi đáp CSDL",
    courseId: "KH001",
    authorId: "U001",
    authorName: "Nguyễn Văn A",
    authorRole: "Student",
    createdAt: "2026-05-10 07:00:00",
    views: 32,
    replies: [
      {
        id: "CTL001",
        content:
          "Khi bảng có functional dependencies phức tạp và có nguy cơ update anomalies.",
        authorId: "U006",
        authorName: "Trần Thị B",
        authorRole: "Lecturer",
        createdAt: "2026-05-10 07:00:00",
        replyTo: null,
      },
      {
        id: "CTL006",
        content: "Cảm ơn thầy, em hiểu rồi ạ!",
        authorId: "U001",
        authorName: "Nguyễn Văn A",
        authorRole: "Student",
        createdAt: "2026-05-10 07:00:00",
        replyTo: "CTL001",
      },
    ],
  },
  {
    id: "BD002",
    title: "Debug cây nhị phân",
    content:
      "Em đang bị lỗi khi xoay cây trong bài AVL, có cách nào debug dễ hơn không ạ?",
    forumId: "DD002",
    forumName: "Diễn đàn CTDL và GT",
    courseId: "KH002",
    authorId: "U002",
    authorName: "Hoàng Sỹ Xuân Sơn",
    authorRole: "Student",
    createdAt: "2026-05-11 09:00:00",
    views: 21,
    replies: [
      {
        id: "CTL002",
        content: "Hãy dựng thêm hình vẽ cây để dễ debug hơn.",
        authorId: "U006",
        authorName: "Trần Thị B",
        authorRole: "Lecturer",
        createdAt: "2026-05-11 09:00:00",
        replyTo: null,
      },
      {
        id: "CTL007",
        content: "Cảm ơn thầy, em sẽ thêm cây minh họa.",
        authorId: "U002",
        authorName: "Hoàng Sỹ Xuân Sơn",
        authorRole: "Student",
        createdAt: "2026-05-11 21:00:00",
        replyTo: "CTL002",
      },
    ],
  },
  {
    id: "BD003",
    title: "BFS và DFS khác nhau khi nào?",
    content:
      "Cho em hỏi trường hợp nào nên dùng BFS thay vì DFS trong bài tìm kiếm?",
    forumId: "DD003",
    forumName: "Diễn đàn AI căn bản",
    courseId: "KH003",
    authorId: "U003",
    authorName: "Lâm Hoàng Tân",
    authorRole: "Student",
    createdAt: "2026-05-12 15:30:00",
    views: 18,
    replies: [
      {
        id: "CTL003",
        content: "BFS đi theo mức còn DFS đi theo nhánh trước.",
        authorId: "U007",
        authorName: "Nguyễn Thị Linh",
        authorRole: "Lecturer",
        createdAt: "2026-05-12 22:00:00",
        replyTo: null,
      },
      {
        id: "CTL008",
        content: "Dạ hiểu, em sẽ bổ sung ví dụ khi tự học.",
        authorId: "U003",
        authorName: "Lâm Hoàng Tân",
        authorRole: "Student",
        createdAt: "2026-05-12 22:10:00",
        replyTo: "CTL003",
      },
    ],
  },
  {
    id: "BD004",
    title: "Lỗi căn chỉnh giao diện web",
    content:
      "Em dùng flexbox nhưng phần card không thẳng hàng, nên chỉnh justify-content hay align-items ạ?",
    forumId: "DD004",
    forumName: "Diễn đàn Lập trình web",
    courseId: "KH004",
    authorId: "U004",
    authorName: "Võ Quốc Tú",
    authorRole: "Student",
    createdAt: "2026-05-13 18:00:00",
    views: 15,
    replies: [
      {
        id: "CTL004",
        content: "Bạn thử thêm justify-content và align-items center.",
        authorId: "U010",
        authorName: "Phạm Thị Mai",
        authorRole: "Lecturer",
        createdAt: "2026-05-13 19:00:00",
        replyTo: null,
      },
      {
        id: "CTL009",
        content: "Em đã sửa được rồi, cảm ơn cô.",
        authorId: "U004",
        authorName: "Võ Quốc Tú",
        authorRole: "Student",
        createdAt: "2026-05-13 19:30:00",
        replyTo: "CTL004",
      },
    ],
  },
  {
    id: "BD005",
    title: "Trigger kiểm tra dữ liệu trước khi insert",
    content:
      "Em muốn dùng trigger để chặn dữ liệu sai trước khi thêm vào bảng thì nên viết BEFORE INSERT đúng không ạ?",
    forumId: "DD005",
    forumName: "Diễn đàn Hệ QTCSDL",
    courseId: "KH005",
    authorId: "U005",
    authorName: "Nguyễn Quang Minh",
    authorRole: "Student",
    createdAt: "2026-05-14 14:00:00",
    views: 27,
    replies: [
      {
        id: "CTL005",
        content:
          "BEFORE INSERT dùng để chặn dữ liệu sai trước khi ghi vào bảng.",
        authorId: "U009",
        authorName: "Trần Thanh Huy",
        authorRole: "Lecturer",
        createdAt: "2026-05-14 18:00:00",
        replyTo: null,
      },
      {
        id: "CTL010",
        content: "Vậy trigger này phù hợp cho ràng buộc liên bảng đúng không ạ?",
        authorId: "U005",
        authorName: "Nguyễn Quang Minh",
        authorRole: "Student",
        createdAt: "2026-05-14 18:30:00",
        replyTo: "CTL005",
      },
    ],
  },
];

export function Forum() {
  const [posts] = useState<ForumPost[]>(demoPosts);
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>(
    {}
  );
  const [replyContent, setReplyContent] = useState("");

  const sortedPosts = useMemo(() => {
    return posts
      .slice()
      .sort(
        (a, b) =>
          new Date(b.createdAt.replace(" ", "T")).getTime() -
          new Date(a.createdAt.replace(" ", "T")).getTime()
      );
  }, [posts]);

  const toggleReplies = (postId: string) => {
    setExpandedReplies((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const handleOpenPost = (post: ForumPost) => {
    setSelectedPost(post);
    setReplyContent("");
  };

  const renderReply = (reply: ForumReply, isNested = false) => (
    <Box
      key={reply.id}
      sx={{
        display: "flex",
        gap: 2,
        ml: isNested ? 7 : 0,
        mt: 2,
      }}
    >
      <Avatar
        sx={{
          bgcolor: reply.authorRole === "Lecturer" ? "primary.main" : "secondary.main",
          width: 40,
          height: 40,
        }}
      >
        {getInitial(reply.authorName)}
      </Avatar>

      <Box sx={{ flex: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Typography fontWeight="bold">{reply.authorName}</Typography>

          {reply.authorRole === "Lecturer" && (
            <Chip label="Giảng viên" color="primary" size="small" />
          )}

          <Typography variant="caption" color="text.secondary">
            {formatDateTime(reply.createdAt)}
          </Typography>
        </Box>

        <Typography variant="body2" sx={{ mt: 0.75 }}>
          {reply.content}
        </Typography>

        <Button
          size="small"
          startIcon={<Reply />}
          sx={{ mt: 1 }}
          onClick={() => setReplyContent(`@${reply.authorName} `)}
        >
          Trả lời
        </Button>
      </Box>
    </Box>
  );

  const renderPostCard = (post: ForumPost) => {
    const topReplies = post.replies.filter((item) => !item.replyTo);
    const nestedReplies = post.replies.filter((item) => item.replyTo);
    const expanded = expandedReplies[post.id];

    return (
      <Card
        key={post.id}
        sx={{
          mb: 2,
          border: "1px solid",
          borderColor: "divider",
          "&:hover": { boxShadow: 4, transform: "translateY(-2px)" },
          transition: "all 0.3s",
        }}
      >
        <CardContent>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Avatar sx={{ bgcolor: "secondary.main", width: 56, height: 56 }}>
              {getInitial(post.authorName)}
            </Avatar>

            <Box sx={{ flex: 1 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  flexWrap: "wrap",
                  mb: 1,
                }}
              >
                <Typography variant="h6" fontWeight="bold">
                  {post.title}
                </Typography>

                <Chip label={post.courseId} size="small" color="primary" />
                <Chip label={post.forumName} size="small" variant="outlined" />
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {post.content}
              </Typography>

              <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                <Typography variant="caption" color="text.secondary">
                  Đăng bởi <strong>{post.authorName}</strong> •{" "}
                  {formatDateTime(post.createdAt)}
                </Typography>

                <Chip
                  icon={<Visibility />}
                  label={`${post.views} lượt xem`}
                  size="small"
                  variant="outlined"
                />

                <Chip
                  icon={<ForumIcon />}
                  label={`${post.replies.length} phản hồi`}
                  size="small"
                  variant="outlined"
                />

                <Button size="small" onClick={() => handleOpenPost(post)}>
                  Xem chi tiết
                </Button>
              </Box>

              {topReplies.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Button
                    size="small"
                    endIcon={expanded ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                    onClick={() => toggleReplies(post.id)}
                  >
                    {expanded ? "Ẩn phản hồi" : `Xem ${post.replies.length} phản hồi`}
                  </Button>

                  {expanded && (
                    <Box sx={{ mt: 1 }}>
                      {topReplies.map((reply) => (
                        <Box key={reply.id}>
                          {renderReply(reply)}
                          {nestedReplies
                            .filter((nested) => nested.replyTo === reply.id)
                            .map((nested) => renderReply(nested, true))}
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Diễn đàn thảo luận
          </Typography>

          <Typography variant="body1" color="text.secondary">
            Đặt câu hỏi và thảo luận với giảng viên về nội dung khóa học.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpenCreateDialog(true)}
        >
          Tạo bài đăng
        </Button>
      </Box>

      {sortedPosts.map(renderPostCard)}

      <Dialog
        open={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
        maxWidth="md"
        fullWidth
      >
        {selectedPost && (
          <>
            <DialogTitle sx={{ pr: 6 }}>
              <Typography variant="h5" fontWeight="bold">
                {selectedPost.title}
              </Typography>

              <IconButton
                onClick={() => setSelectedPost(null)}
                sx={{ position: "absolute", top: 12, right: 12 }}
              >
                <Close />
              </IconButton>
            </DialogTitle>

            <DialogContent>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                <Chip label={selectedPost.authorName} size="small" />
                <Chip label={formatDialogDateTime(selectedPost.createdAt)} size="small" variant="outlined" />
                <Chip label={selectedPost.courseId} size="small" color="primary" />
              </Box>

              <Typography variant="body1" sx={{ mb: 4 }}>
                {selectedPost.content}
              </Typography>

              <Divider sx={{ mb: 3 }} />

              <Typography variant="h6" gutterBottom>
                Phản hồi ({selectedPost.replies.length})
              </Typography>

              {selectedPost.replies
                .filter((reply) => !reply.replyTo)
                .map((reply) => (
                  <Box key={reply.id}>
                    {renderReply(reply)}
                    {selectedPost.replies
                      .filter((nested) => nested.replyTo === reply.id)
                      .map((nested) => renderReply(nested, true))}
                  </Box>
                ))}

              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Viết phản hồi..."
                value={replyContent}
                onChange={(event) => setReplyContent(event.target.value)}
                sx={{ mt: 3 }}
              />
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 3 }}>
              <Button onClick={() => setSelectedPost(null)}>Đóng</Button>
              <Button
                variant="contained"
                onClick={() => {
                  setReplyContent("");
                  setSelectedPost(null);
                }}
              >
                Gửi phản hồi
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Dialog
        open={openCreateDialog}
        onClose={() => setOpenCreateDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Tạo bài đăng mới</DialogTitle>

        <DialogContent>
          <TextField
            fullWidth
            label="Tiêu đề"
            placeholder="Nhập tiêu đề bài đăng"
            sx={{ mt: 2 }}
          />

          <TextField
            fullWidth
            label="Nội dung"
            placeholder="Nhập nội dung câu hỏi hoặc thảo luận"
            multiline
            rows={5}
            sx={{ mt: 2 }}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenCreateDialog(false)}>Hủy</Button>
          <Button variant="contained" onClick={() => setOpenCreateDialog(false)}>
            Tạo bài đăng
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
