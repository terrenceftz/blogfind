import { useState, useCallback, useEffect, useRef } from "react";
import { Card, Button } from "../components/ui";
import { useAdmin, type Blog, type BlogStatus } from "../hooks";
import { Search, X, Edit3, Trash2, CheckCircle, XCircle, Clock, RefreshCw, LogOut } from "lucide-react";

// ── Toast ──
type ToastType = "success" | "error";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

let toastId = 0;
function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const add = useCallback((message: string, type: ToastType) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);
  return { toasts, add };
}

// ── Confirm Dialog ──
function ConfirmDialog({
  title,
  message,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
      <Card className="bg-white w-full max-w-sm text-center">
        <h3 className="text-xl font-black text-island-dark mb-2">{title}</h3>
        <p className="text-sm text-island-ink/70 mb-6 font-medium">{message}</p>
        <div className="flex gap-3">
          <Button onClick={onCancel} variant="secondary" className="flex-1">
            取消
          </Button>
          <Button onClick={onConfirm} className="flex-1 bg-red-100 hover:bg-red-200 text-red-900 border-red-300">
            确认
          </Button>
        </div>
      </Card>
    </div>
  );
}

// ── Edit Modal ──
function EditModal({
  blog,
  token,
  onClose,
  onSaved,
}: {
  blog: Blog;
  token: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [formData, setFormData] = useState<Blog>({ ...blog });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/blogs/${blog.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        onSaved();
        onClose();
      } else {
        const err = await res.json().catch(() => ({ error: "保存失败" }));
        alert(err.error || "保存失败");
      }
    } catch {
      alert("网络错误");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="bg-white w-full max-w-md max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-island-dark">编辑岛屿信息</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-3">
          <Field label="名称" value={formData.name} onChange={(v) => setFormData({ ...formData, name: v })} />
          <Field label="作者" value={formData.author} onChange={(v) => setFormData({ ...formData, author: v })} />
          <Field label="头像链接" value={formData.avatar || ""} onChange={(v) => setFormData({ ...formData, avatar: v })} />
          <Field label="URL" value={formData.url} onChange={(v) => setFormData({ ...formData, url: v })} />
          <Field label="Feed" value={formData.feed} onChange={(v) => setFormData({ ...formData, feed: v })} />
          <Field label="引擎" value={formData.engine} onChange={(v) => setFormData({ ...formData, engine: v })} />
          <label className="block text-xs font-bold text-island-stroke">
            简介
            <textarea
              className="w-full border-2 border-island-stroke rounded px-3 py-2 mt-1 font-medium text-sm resize-none"
              rows={3}
              value={formData.intro}
              onChange={(e) => setFormData({ ...formData, intro: e.target.value })}
            />
          </label>
        </div>
        <div className="flex gap-2 mt-6">
          <Button onClick={handleSave} disabled={saving} className="flex-1 py-2 text-sm">
            {saving ? "保存中..." : "保存"}
          </Button>
          <Button variant="secondary" onClick={onClose} className="flex-1 py-2 text-sm">
            取消
          </Button>
        </div>
      </Card>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block text-xs font-bold text-island-stroke">
      {label}
      <input
        className="w-full border-2 border-island-stroke rounded px-3 py-2 mt-1 font-medium text-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

// ── Status badge ──
const statusConfig: Record<BlogStatus, { label: string; className: string; icon: React.ReactNode }> = {
  pending: {
    label: "待审批",
    className: "bg-island-yellow text-island-dark border-island-stroke",
    icon: <Clock size={12} />,
  },
  approved: {
    label: "已批准",
    className: "bg-[#87CD9B] text-island-dark border-island-stroke",
    icon: <CheckCircle size={12} />,
  },
  rejected: {
    label: "已驳回",
    className: "bg-red-200 text-red-900 border-red-400",
    icon: <XCircle size={12} />,
  },
};

const tabs: { key: BlogStatus | "all"; label: string }[] = [
  { key: "pending", label: "⏳ 待审批" },
  { key: "approved", label: "✅ 已批准" },
  { key: "rejected", label: "❌ 已驳回" },
  { key: "all", label: "📋 全部" },
];

// ── Main Admin Component ──
export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Load saved credentials & token on mount
  const [checkingToken, setCheckingToken] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        const savedCreds = localStorage.getItem("admin_creds");
        if (savedCreds) {
          const { username, password } = JSON.parse(savedCreds);
          setUsername(username || "");
          setPassword(password || "");
          setRemember(true);
        }
        const savedToken = localStorage.getItem("admin_token");
        if (savedToken) {
          // Verify token is still valid
          const res = await fetch("/api/admin/blogs", {
            headers: { Authorization: `Bearer ${savedToken}` },
          });
          if (res.ok) {
            setToken(savedToken);
            setLoggedIn(true);
          } else {
            localStorage.removeItem("admin_token");
          }
        }
      } catch {} finally {
        setCheckingToken(false);
      }
    })();
  }, []);

  const { blogs, loading, fetchBlogs, updateStatus, deleteBlog } = useAdmin(token);
  const { toasts, add } = useToast();

  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [activeTab, setActiveTab] = useState<BlogStatus | "all">("pending");
  const [search, setSearch] = useState("");
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    action: () => void;
  } | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"blogs" | "settings" | "members" | "email" | "messages">("blogs");

  // Message management state
  const [msgList, setMsgList] = useState<any[]>([]);
  const [msgLoading, setMsgLoading] = useState(false);

  const fetchMessages = async () => {
    setMsgLoading(true);
    try {
      const res = await fetch("/api/admin/messages", { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setMsgList(await res.json());
    } finally { setMsgLoading(false); }
  };

  useEffect(() => {
    if (loggedIn && viewMode === "messages") fetchMessages();
  }, [loggedIn, viewMode]);

  const handleDeleteMessage = async (id: number) => {
    if (!confirm("确定删除这条留言？")) return;
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) { add("留言已删除", "success"); fetchMessages(); }
      else add("删除失败", "error");
    } catch { add("网络错误", "error"); }
  };

  const [replyId, setReplyId] = useState<number | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [replySaving, setReplySaving] = useState(false);

  const handleReply = async (id: number) => {
    if (!replyContent.trim()) { add("回复内容不能为空", "error"); return; }
    setReplySaving(true);
    try {
      const res = await fetch(`/api/admin/messages/${id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: replyContent }),
      });
      if (res.ok) { add("回复已发布", "success"); setReplyId(null); setReplyContent(""); fetchMessages(); }
      else { const d = await res.json().catch(() => ({})); add(d.error || "回复失败", "error"); }
    } catch { add("网络错误", "error"); }
    finally { setReplySaving(false); }
  };

  // Admin users state (merged with team)
  const [adminUsersList, setAdminUsersList] = useState<{ id: number; username: string; email: string; createdAt: string }[]>([]);
  const [newAdminUser, setNewAdminUser] = useState("");
  const [newAdminPass, setNewAdminPass] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [adminUsersLoading, setAdminUsersLoading] = useState(false);

  const fetchAdminUsers = async () => {
    setAdminUsersLoading(true);
    try {
      const res = await fetch("/api/admin/users", { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setAdminUsersList(await res.json());
    } finally {
      setAdminUsersLoading(false);
    }
  };

  useEffect(() => {
    if (loggedIn && viewMode === "members") { fetchAdminUsers(); fetchTeam(); }
  }, [loggedIn, viewMode]);

  const handleAddAdminUser = async () => {
    if (!newAdminUser.trim() || !newAdminPass.trim()) { add("用户名和密码不能为空", "error"); return; }
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ username: newAdminUser, password: newAdminPass, email: newAdminEmail }),
      });
      const data = await res.json();
      if (res.ok) { add("管理员已添加，同时加入团队", "success"); setNewAdminUser(""); setNewAdminPass(""); setNewAdminEmail(""); fetchAdminUsers(); fetchTeam(); }
      else add(data.error || "添加失败", "error");
    } catch { add("网络错误", "error"); }
  };

  const [editingAdminId, setEditingAdminId] = useState<number | null>(null);
  const [editAdminForm, setEditAdminForm] = useState({ username: "", email: "", password: "" });

  const handleEditAdmin = async () => {
    if (!editAdminForm.username.trim()) { add("用户名不能为空", "error"); return; }
    try {
      const res = await fetch(`/api/admin/users/${editingAdminId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(editAdminForm),
      });
      if (res.ok) { add("已更新", "success"); setEditingAdminId(null); fetchAdminUsers(); fetchTeam(); }
      else { const d = await res.json().catch(() => ({})); add(d.error || "更新失败", "error"); }
    } catch { add("网络错误", "error"); }
  };

  const handleDeleteAdminUser = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { add("已删除，团队同步更新", "success"); fetchAdminUsers(); fetchTeam(); }
      else { const d = await res.json().catch(() => ({ error: "删除失败" })); add(d.error, "error"); }
    } catch { add("网络错误", "error"); }
  };

  // Team state
  const [teamList, setTeamList] = useState<any[]>([]);
  const [teamForm, setTeamForm] = useState({ name: "", role: "", avatar: "", link: "", bio: "" });
  const [editingTeamId, setEditingTeamId] = useState<number | null>(null);

  const fetchTeam = async () => {
    try {
      const res = await fetch("/api/admin/team", { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setTeamList(await res.json());
    } catch {}
  };
  useEffect(() => { if (loggedIn && viewMode === "members") fetchTeam(); }, [loggedIn, viewMode]);

  const handleSaveTeamMember = async () => {
    if (!teamForm.name.trim() || !teamForm.role.trim()) { add("姓名和角色不能为空", "error"); return; }
    try {
      const url = editingTeamId ? `/api/admin/team/${editingTeamId}` : "/api/admin/team";
      const method = editingTeamId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(teamForm),
      });
      if (res.ok) { add(editingTeamId ? "已更新" : "已添加", "success"); setTeamForm({ name: "", role: "", avatar: "", link: "", bio: "" }); setEditingTeamId(null); fetchTeam(); }
      else { const d = await res.json().catch(() => ({})); add(d.error || "保存失败", "error"); }
    } catch { add("网络错误", "error"); }
  };

  const handleDeleteTeam = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/team/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { add("已删除", "success"); fetchTeam(); }
      else add("删除失败", "error");
    } catch { add("网络错误", "error"); }
  };

  // Email config state
  const [emailCfg, setEmailCfg] = useState({ host: "", port: 587, secure: false, user: "", pass: "", from: "", enabled: false });
  const [emailCfgSaving, setEmailCfgSaving] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [testEmailSending, setTestEmailSending] = useState(false);

  useEffect(() => {
    if (loggedIn && viewMode === "email") {
      fetch("/api/admin/email-config", { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json()).then(d => setEmailCfg(d)).catch(() => {});
    }
  }, [loggedIn, viewMode]);

  const handleSaveEmailConfig = async () => {
    setEmailCfgSaving(true);
    try {
      const res = await fetch("/api/admin/email-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(emailCfg),
      });
      if (res.ok) { add("邮件配置已保存", "success"); }
      else if (res.status === 401) { handleLogout(); }
      else { const d = await res.json().catch(() => ({})); add(d.error || "保存失败", "error"); }
    } catch { add("网络错误", "error"); }
    finally { setEmailCfgSaving(false); }
  };

  const handleTestEmail = async () => {
    if (!testEmail.trim()) { add("请输入测试邮箱", "error"); return; }
    setTestEmailSending(true);
    try {
      const res = await fetch("/api/admin/email-test", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ to: testEmail }),
      });
      const data = await res.json();
      if (res.ok) add(data.message || "已发送", "success");
      else add(data.error || "发送失败", "error");
    } catch { add("网络错误", "error"); }
    finally { setTestEmailSending(false); }
  };

  // Site settings state
  const [siteNameField, setSiteNameField] = useState("");
  const [taglineField, setTaglineField] = useState("");
  const [footerLeftField, setFooterLeftField] = useState("");
  const [footerRightField, setFooterRightField] = useState("");
  const [rssIntervalField, setRssIntervalField] = useState("0");
  const [settingsSaving, setSettingsSaving] = useState(false);

  // Account settings state
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [accountSaving, setAccountSaving] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    didFetch.current = false;
    setLoggedIn(false);
    setToken("");
  };

  const handleRefreshBlogRSS = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/blogs/${id}/refresh`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) { add(data.message, "success"); fetchBlogs(); }
      else add(data.error, "error");
    } catch { add("网络错误", "error"); }
  };

  const handleRefreshAllRSS = async () => {
    try {
      const res = await fetch("/api/admin/blogs/refresh-all", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) { add(data.message, "success"); fetchBlogs(); }
      else add(data.error, "error");
    } catch { add("网络错误", "error"); }
  };

  useEffect(() => {
    if (loggedIn) {
      fetch("/api/config")
        .then((r) => r.json())
        .then((d) => {
          setSiteNameField(d.siteName || "");
          setTaglineField(d.tagline || "");
          setFooterLeftField(d.footerLeft || "");
          setFooterRightField(d.footerRight || "");
          setRssIntervalField(String(d.rssRefreshInterval ?? 0));
        })
        .catch(() => {});
    }
  }, [loggedIn]);

  const handleSaveSiteConfig = async () => {
    setSettingsSaving(true);
    try {
      const res = await fetch("/api/admin/config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ siteName: siteNameField, tagline: taglineField, footerLeft: footerLeftField, footerRight: footerRightField, rssRefreshInterval: rssIntervalField }),
      });
      if (res.ok) {
        document.title = siteNameField || "博客群岛";
        window.dispatchEvent(new CustomEvent("site-config-changed", {
          detail: { siteName: siteNameField, tagline: taglineField, footerLeft: footerLeftField, footerRight: footerRightField },
        }));
        add("站点设置已保存，标题已更新", "success");
      } else {
        const err = await res.json().catch(() => ({ error: "保存失败" }));
        add(err.error || "保存失败", "error");
      }
    } catch {
      add("网络错误", "error");
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleSaveAccount = async () => {
    if (!newUsername.trim() || !newPassword.trim()) {
      add("用户名和密码不能为空", "error");
      return;
    }
    if (newPassword.trim().length < 4) {
      add("密码长度不能少于 4 位", "error");
      return;
    }
    setAccountSaving(true);
    try {
      const res = await fetch("/api/admin/account", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username: newUsername, password: newPassword }),
      });
      if (res.ok) {
        add("账号已更新，下次登录请使用新凭证", "success");
        setNewUsername("");
        setNewPassword("");
      } else {
        const err = await res.json().catch(() => ({ error: "更新失败" }));
        add(err.error || "更新失败", "error");
      }
    } catch {
      add("网络错误", "error");
    } finally {
      setAccountSaving(false);
    }
  };

  // Category management state
  const [catList, setCatList] = useState<string[]>([]);
  const [newCat, setNewCat] = useState("");

  useEffect(() => {
    if (loggedIn && viewMode === "settings") {
      fetch("/api/categories").then(r => r.json()).then(d => setCatList(d)).catch(() => {});
    }
  }, [loggedIn, viewMode, token]);

  const handleAddCategory = async () => {
    if (!newCat.trim()) { add("分类名不能为空", "error"); return; }
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newCat.trim() }),
      });
      const data = await res.json();
      if (res.ok) { setCatList(data.categories); setNewCat(""); add("已添加", "success"); }
      else add(data.error, "error");
    } catch { add("网络错误", "error"); }
  };

  const handleDeleteCategory = async (name: string) => {
    try {
      const res = await fetch(`/api/admin/categories/${encodeURIComponent(name)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) { setCatList(data.categories); add("已删除", "success"); }
      else add(data.error, "error");
    } catch { add("网络错误", "error"); }
  };

  // Fetch blogs on login
  const didFetch = useRef(false);
  useEffect(() => {
    if (loggedIn && token && !didFetch.current) {
      didFetch.current = true;
      fetchBlogs();
    }
  }, [loggedIn, token, fetchBlogs]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        if (remember) {
          localStorage.setItem("admin_creds", JSON.stringify({ username, password }));
        } else {
          localStorage.removeItem("admin_creds");
        }
        localStorage.setItem("admin_token", data.token);
        setToken(data.token);
        setLoggedIn(true);
      } else {
        setLoginError(data.error || "登录失败");
      }
    } catch {
      setLoginError("网络错误");
    }
  };

  const handleStatusUpdate = async (id: number, status: BlogStatus) => {
    setActionLoading(id);
    try {
      await updateStatus(id, status);
      add(`状态已更新为「${statusConfig[status].label}」`, "success");
    } catch (e: any) {
      add(e.message || "操作失败", "error");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: number) => {
    setActionLoading(id);
    try {
      await deleteBlog(id);
      add("已删除", "success");
    } catch (e: any) {
      add(e.message || "删除失败", "error");
    } finally {
      setActionLoading(null);
    }
  };

  // Filter blogs
  const filtered = blogs.filter((b) => {
    const matchTab = activeTab === "all" || b.status === activeTab;
    const q = search.toLowerCase().trim();
    const matchSearch =
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.url.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  // Login form
  if (!loggedIn) {
    if (checkingToken) {
      return <div className="py-20 text-center text-island-stroke font-bold">验证登录状态...</div>;
    }
    return (
      <div className="max-w-md mx-auto py-20 relative z-10">
        <Card className="bg-white/95 backdrop-blur-sm shadow-hard-lg">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-island-dark mb-2">👑 村长室密码</h1>
            <p className="text-sm font-medium text-island-stroke">仅限管理人员访问</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-island-bg/10 border-2 border-island-stroke px-5 py-3 rounded-2xl outline-none font-bold text-island-dark focus:bg-white"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-island-bg/10 border-2 border-island-stroke px-5 py-3 rounded-2xl outline-none font-bold text-island-dark focus:bg-white"
            />
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded accent-island-stroke"
              />
              <span className="text-xs font-bold text-island-stroke">记住密码</span>
            </label>
            {loginError && (
              <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-bold border-2 border-red-200">
                {loginError}
              </div>
            )}
            <Button type="submit" className="w-full mt-4 py-4 text-xl shadow-hard-md">
              进入
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  // Admin dashboard
  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-island-dark flex items-center gap-3">
            <span className="bg-[#81C7D4] p-2 rounded-xl shadow-hard-sm border-2 border-island-stroke text-white">
              👑
            </span>
            村长室
          </h1>
          <p className="text-island-ink/80 mt-2 font-medium">
            管理所有岛屿的入驻申请与状态。
          </p>
        </div>
        <div className="flex gap-2">
          {/* View mode toggles */}
          <div className="flex bg-white rounded-2xl border-2 border-island-stroke overflow-hidden flex-wrap">
            {(["blogs", "settings", "members", "email", "messages"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-2 text-xs font-bold transition-colors ${
                  viewMode === mode ? "bg-island-dark text-white" : "text-island-stroke hover:bg-island-bg/20"
                }`}
              >
                {{ blogs: "岛屿管理", settings: "站点设置", members: "团队与用户", email: "邮件设置", messages: "留言管理" }[mode]}
              </button>
            ))}
          </div>
          {viewMode === "blogs" && (
            <>
              <Button variant="secondary" onClick={fetchBlogs}>
                <RefreshCw size={14} /> 刷新
              </Button>
              <Button variant="secondary" onClick={() => {
                if (confirm("确定要刷新所有已批准岛屿的 RSS 航线吗？")) {
                  handleRefreshAllRSS();
                }
              }} className="text-island-blue border-island-blue/30">
                <RefreshCw size={14} /> 刷新全部航线
              </Button>
            </>
          )}
          <Button variant="secondary" onClick={handleLogout} className="text-red-500 border-red-200 hover:bg-red-50">
            <LogOut size={14} /> 退出
          </Button>
        </div>
      </div>

      {/* ── Blogs view ── */}
      {viewMode === "blogs" && (
        <>
          {/* Search + Tabs */}
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-island-stroke" />
              <input
                type="text"
                placeholder="搜索名称、作者或 URL..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border-2 border-island-stroke rounded-2xl outline-none font-medium text-sm"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border-2 shrink-0 transition-colors ${
                    activeTab === tab.key
                      ? "bg-island-dark text-white border-island-dark"
                      : "bg-white text-island-stroke border-island-stroke hover:bg-island-bg/20"
                  }`}
                >
                  {tab.label}
                  {tab.key !== "all" && (
                    <span className="ml-1.5 bg-white/20 px-1.5 py-0.5 rounded-md text-[10px]">
                      {blogs.filter((b) => b.status === tab.key).length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Blog list */}
          {loading ? (
            <div className="py-20 text-center text-island-stroke font-bold">加载中...</div>
          ) : (
            <div className="space-y-4">
              {filtered.map((blog) => (
                <Card key={blog.id} className="bg-white p-5">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border shadow-sm ${
                            statusConfig[blog.status || "pending"].className
                          }`}
                        >
                          {statusConfig[blog.status || "pending"].icon}
                          {statusConfig[blog.status || "pending"].label}
                        </span>
                        <h3 className="text-lg font-black text-island-dark truncate">{blog.name}</h3>
                      </div>
                      <p className="text-xs font-bold text-island-stroke">
                        👤 {blog.author} &nbsp;|&nbsp; 🌐 {blog.url}
                      </p>
                      <p className="text-xs text-island-ink/60 font-mono truncate">📡 {blog.feed}</p>
                      {blog.intro && (
                        <p className="text-sm text-island-ink/80 font-medium line-clamp-1">{blog.intro}</p>
                      )}
                    </div>

                    <div className="flex gap-2 shrink-0 flex-wrap">
                      {blog.status === "pending" && (
                        <>
                          <Button
                            onClick={() =>
                              setConfirmAction({
                                title: "批准岛屿",
                                message: `确认批准「${blog.name}」加入群岛？`,
                                action: () => handleStatusUpdate(blog.id, "approved"),
                              })
                            }
                            disabled={actionLoading === blog.id}
                            className="px-4 py-2 text-sm bg-[#87CD9B] border-island-stroke"
                          >
                            {actionLoading === blog.id ? "..." : "✅ 批准"}
                          </Button>
                          <Button
                            onClick={() =>
                              setConfirmAction({
                                title: "驳回岛屿",
                                message: `确认驳回「${blog.name}」？`,
                                action: () => handleStatusUpdate(blog.id, "rejected"),
                              })
                            }
                            disabled={actionLoading === blog.id}
                            variant="secondary"
                            className="px-4 py-2 text-sm bg-red-100 hover:bg-red-200 text-red-900 border-red-300"
                          >
                            ❌ 驳回
                          </Button>
                        </>
                      )}
                      {blog.status === "rejected" && (
                        <Button
                          onClick={() =>
                            setConfirmAction({
                              title: "重新审核",
                              message: `将「${blog.name}」重新设为待审批？`,
                              action: () => handleStatusUpdate(blog.id, "pending"),
                            })
                          }
                          disabled={actionLoading === blog.id}
                          variant="secondary"
                          className="px-4 py-2 text-sm"
                        >
                          重新审核
                        </Button>
                      )}
                      {blog.status === "approved" && (
                        <Button
                          onClick={() => handleRefreshBlogRSS(blog.id)}
                          variant="secondary"
                          className="px-3 py-2 text-sm bg-island-yellow/50 border-island-stroke"
                          title="抓取最新 RSS 文章"
                        >
                          <RefreshCw size={14} /> 抓取
                        </Button>
                      )}
                      <Button
                        onClick={() => setEditingBlog(blog)}
                        variant="secondary"
                        className="px-3 py-2 text-sm bg-gray-100 border-gray-300"
                      >
                        <Edit3 size={14} /> 编辑
                      </Button>
                      <Button
                        onClick={() =>
                          setConfirmAction({
                            title: "删除岛屿",
                            message: `确定要永久删除「${blog.name}」吗？此操作不可撤销。`,
                            action: () => handleDelete(blog.id),
                          })
                        }
                        disabled={actionLoading === blog.id}
                        variant="secondary"
                        className="px-3 py-2 text-sm bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                      >
                        <Trash2 size={14} /> 删除
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}

              {filtered.length === 0 && (
                <div className="py-20 text-center text-[#4A7558] bg-white/50 rounded-3xl border-2 border-dashed border-island-stroke font-bold">
                  {search ? "没有匹配的岛屿" : "这里空空如也"}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ── Settings view ── */}
      {viewMode === "settings" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Site config */}
          <Card className="bg-white">
            <h2 className="text-xl font-black text-island-dark mb-2">🏷️ 站点信息</h2>
            <p className="text-xs text-island-stroke/70 font-medium mb-6">修改站点名称和副标题，保存后全局生效。</p>
            <div className="space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-island-stroke">站点名称</span>
                <input
                  type="text"
                  value={siteNameField}
                  onChange={(e) => setSiteNameField(e.target.value)}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 mt-1 font-bold text-island-dark text-sm"
                  placeholder="博客群岛"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-island-stroke">副标题</span>
                <input
                  type="text"
                  value={taglineField}
                  onChange={(e) => setTaglineField(e.target.value)}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 mt-1 font-medium text-sm"
                  placeholder="Blog Archipelago"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-island-stroke">页脚左侧文字</span>
                <input
                  type="text"
                  value={footerLeftField}
                  onChange={(e) => setFooterLeftField(e.target.value)}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 mt-1 font-medium text-sm"
                  placeholder="Blog Archipelago Ecosystem"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-island-stroke">页脚右侧文字</span>
                <input
                  type="text"
                  value={footerRightField}
                  onChange={(e) => setFooterRightField(e.target.value)}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 mt-1 font-medium text-sm"
                  placeholder="Built with Warmth for Decentralized Web"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-island-stroke">🔄 定时刷新 RSS（分钟）</span>
                <input
                  type="number"
                  min="0"
                  value={rssIntervalField}
                  onChange={(e) => setRssIntervalField(e.target.value)}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 mt-1 font-medium text-sm"
                  placeholder="0 = 关闭"
                />
                <p className="text-[10px] text-island-stroke/60 mt-1">0 为关闭，建议 30-60 分钟。保存后立即生效。</p>
              </label>
              <Button onClick={handleSaveSiteConfig} disabled={settingsSaving} className="w-full py-3">
                {settingsSaving ? "保存中..." : "保存站点设置"}
              </Button>
            </div>
          </Card>

          {/* Account config */}
          <Card className="bg-white">
            <h2 className="text-xl font-black text-island-dark mb-2">🔑 管理员账号</h2>
            <p className="text-xs text-island-stroke/70 font-medium mb-6">修改后立即生效，下次登录需使用新凭证。</p>
            <div className="space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-island-stroke">新用户名</span>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 mt-1 font-bold text-island-dark text-sm"
                  placeholder="输入新用户名"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-island-stroke">新密码</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 mt-1 font-bold text-sm"
                  placeholder="至少 4 位"
                />
              </label>
              <Button onClick={handleSaveAccount} disabled={accountSaving} className="w-full py-3">
                {accountSaving ? "保存中..." : "更新账号凭证"}
              </Button>
            </div>
          </Card>

          {/* Category management */}
          <Card className="bg-white md:col-span-2">
            <h2 className="text-xl font-black text-island-dark mb-2">🏷️ 标签分类管理</h2>
            <p className="text-xs text-island-stroke/70 font-medium mb-4">管理首页的生态分类标签，添加后即时生效。岛屿申请时可关联分类。</p>
            <div className="flex gap-2 mb-4">
              <input type="text" placeholder="新分类名" value={newCat} onChange={e => setNewCat(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                className="flex-1 border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm font-bold" />
              <Button onClick={handleAddCategory} className="px-6">添加</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {catList.map(c => (
                <span key={c} className="inline-flex items-center gap-1 bg-island-bg/20 text-island-dark text-xs font-bold px-3 py-1.5 rounded-full border border-island-stroke">
                  {c}
                  <button onClick={() => handleDeleteCategory(c)} className="ml-1 text-red-400 hover:text-red-600">&times;</button>
                </span>
              ))}
              {catList.length === 0 && <p className="text-xs text-island-stroke">暂无分类</p>}
            </div>
          </Card>
        </div>
      )}

      {/* ── Messages view ── */}
      {viewMode === "messages" && (
        <Card className="bg-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-black text-island-dark">💬 留言管理</h2>
              <p className="text-xs text-island-stroke/70 font-medium">管理留言板内容，可删除不当留言。</p>
            </div>
            <Button variant="secondary" onClick={fetchMessages}>
              <RefreshCw size={14} /> 刷新
            </Button>
          </div>
          {msgLoading ? (
            <div className="text-center text-island-stroke font-bold py-10">加载中...</div>
          ) : (
            <div className="space-y-3">
              {msgList.map((m) => (
                <div key={m.id} className="bg-island-bg/5 p-4 rounded-xl space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-black text-island-dark text-sm">{m.nickname}</span>
                        <span className="text-[10px] text-island-stroke/60">{new Date(m.createdAt).toLocaleDateString("zh-CN")}</span>
                        {m.email && <span className="text-[10px] text-island-stroke/40">{m.email}</span>}
                      </div>
                      <p className="text-sm text-island-ink/80">{m.content}</p>
                      {m.website && (
                        <a href={m.website} target="_blank" rel="noreferrer" className="text-[10px] text-island-blue hover:underline">{m.website}</a>
                      )}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => { setReplyId(m.id); setReplyContent(m.reply || ""); }}
                        className="text-xs font-bold text-island-blue hover:underline">回复</button>
                      <button onClick={() => handleDeleteMessage(m.id)}
                        className="text-xs font-bold text-red-400 hover:text-red-600">删除</button>
                    </div>
                  </div>

                  {/* Existing reply */}
                  {m.reply && !(replyId === m.id) && (
                    <div className="ml-4 bg-island-bg/10 rounded-lg p-3 border border-dashed border-island-stroke/20">
                      <span className="text-[10px] font-black text-island-stroke">管理员回复</span>
                      <p className="text-xs text-island-ink/70 mt-1">{m.reply}</p>
                    </div>
                  )}

                  {/* Inline reply form */}
                  {replyId === m.id && (
                    <div className="ml-4 space-y-2">
                      <textarea value={replyContent} onChange={e => setReplyContent(e.target.value)}
                        className="w-full border-2 border-island-stroke rounded-xl px-3 py-2 text-xs resize-none" rows={2}
                        placeholder="输入回复内容..." maxLength={500} />
                      <div className="flex gap-2">
                        <Button onClick={() => handleReply(m.id)} disabled={replySaving} className="text-xs py-1.5 px-4">
                          {replySaving ? "保存中..." : "发布回复"}
                        </Button>
                        <button onClick={() => { setReplyId(null); setReplyContent(""); }}
                          className="text-xs font-bold text-island-stroke hover:text-island-dark">取消</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {msgList.length === 0 && (
                <div className="text-center text-island-stroke font-bold py-8">暂无留言</div>
              )}
            </div>
          )}
        </Card>
      )}

      {/* ── Members view (admin users + team merged) ── */}
      {viewMode === "members" && (
        <div className="space-y-6">
          {/* Admin users section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-white">
              <h2 className="text-xl font-black text-island-dark mb-2">➕ 添加管理员</h2>
              <p className="text-xs text-island-stroke/70 font-medium mb-4">新管理员将自动加入团队展示页。</p>
              <div className="space-y-3">
                <input type="text" placeholder="用户名" value={newAdminUser} onChange={e => setNewAdminUser(e.target.value)}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm font-bold" />
                <input type="email" placeholder="邮箱（用于接收通知）" value={newAdminEmail} onChange={e => setNewAdminEmail(e.target.value)}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
                <input type="password" placeholder="密码（至少4位）" value={newAdminPass} onChange={e => setNewAdminPass(e.target.value)}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm font-bold" />
                <Button onClick={handleAddAdminUser} className="w-full py-3">添加管理员</Button>
              </div>
            </Card>
            <Card className="bg-white">
              <h2 className="text-xl font-black text-island-dark mb-2">👥 管理员列表</h2>
              <p className="text-xs text-island-stroke/70 font-medium mb-4">所有管理员自动作为团队展示。</p>
              <div className="space-y-2">
                {adminUsersList.map(u => (
                  <div key={u.id}>
                    {editingAdminId === u.id ? (
                      <div className="bg-island-yellow/20 p-3 rounded-xl space-y-2 border-2 border-dashed border-island-stroke">
                        <input value={editAdminForm.username} onChange={e => setEditAdminForm({...editAdminForm, username: e.target.value})}
                          className="w-full border-2 border-island-stroke rounded-lg px-3 py-1.5 text-xs font-bold" placeholder="用户名" />
                        <input value={editAdminForm.email} onChange={e => setEditAdminForm({...editAdminForm, email: e.target.value})}
                          className="w-full border-2 border-island-stroke rounded-lg px-3 py-1.5 text-xs" placeholder="邮箱" />
                        <input value={editAdminForm.password} onChange={e => setEditAdminForm({...editAdminForm, password: e.target.value})}
                          type="password" className="w-full border-2 border-island-stroke rounded-lg px-3 py-1.5 text-xs" placeholder="新密码（留空不修改）" />
                        <div className="flex gap-2">
                          <Button onClick={handleEditAdmin} className="text-xs py-1.5 px-3 flex-1">保存</Button>
                          <button onClick={() => setEditingAdminId(null)} className="text-xs font-bold text-island-stroke hover:text-island-dark">取消</button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between bg-island-bg/10 p-3 rounded-xl">
                        <div>
                          <p className="text-sm font-bold text-island-dark">{u.username}</p>
                          <p className="text-[10px] text-island-stroke">{u.email || "未设置邮箱"} · {new Date(u.createdAt).toLocaleDateString("zh-CN")}</p>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => { setEditingAdminId(u.id); setEditAdminForm({ username: u.username, email: u.email || "", password: "" }); }}
                            className="text-xs font-bold text-island-blue hover:underline px-1">编辑</button>
                          {adminUsersList.length > 1 && (
                            <button onClick={() => handleDeleteAdminUser(u.id)} className="text-red-400 hover:text-red-600 text-xs font-bold px-1">删除</button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Team members section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-white">
              <h2 className="text-xl font-black text-island-dark mb-2">{editingTeamId ? "✏️ 编辑成员" : "➕ 添加团队成员"}</h2>
              <p className="text-xs text-island-stroke/70 font-medium mb-4">非管理员的团队角色，显示在 /team 公开页。</p>
              <div className="space-y-3">
                <input type="text" placeholder="姓名" value={teamForm.name} onChange={e => setTeamForm({...teamForm, name: e.target.value})}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm font-bold" />
                <input type="text" placeholder="角色 (如: 开发 / 设计)" value={teamForm.role} onChange={e => setTeamForm({...teamForm, role: e.target.value})}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
                <input type="text" placeholder="头像图片链接 (https://...)" value={teamForm.avatar} onChange={e => setTeamForm({...teamForm, avatar: e.target.value})}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
                <input type="text" placeholder="个人链接 (可选)" value={teamForm.link} onChange={e => setTeamForm({...teamForm, link: e.target.value})}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
                <textarea placeholder="简介 (可选)" rows={2} value={teamForm.bio} onChange={e => setTeamForm({...teamForm, bio: e.target.value})}
                  className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm resize-none" />
                <div className="flex gap-2">
                  <Button onClick={handleSaveTeamMember} className="flex-1 py-3">{editingTeamId ? "更新" : "添加"}</Button>
                  {editingTeamId && <Button variant="secondary" onClick={() => { setEditingTeamId(null); setTeamForm({ name: "", role: "", avatar: "", link: "", bio: "" }); }} className="flex-1 py-3">取消</Button>}
                </div>
              </div>
            </Card>
            <Card className="bg-white">
              <h2 className="text-xl font-black text-island-dark mb-2">👥 全部团队成员</h2>
              <p className="text-xs text-island-stroke/70 font-medium mb-4">包含管理员和非管理员角色。</p>
              <div className="space-y-2">
                {teamList.map(m => (
                  <div key={m.id} className="flex items-center justify-between bg-island-bg/10 p-3 rounded-xl">
                    <div className="flex items-center gap-3">
                      {m.avatar?.startsWith("http") ? <img src={m.avatar} className="w-8 h-8 rounded-full object-cover border-2 border-island-stroke" /> : <span className="text-2xl">{m.avatar || "👤"}</span>}
                      <div>
                        <p className="text-sm font-bold text-island-dark">{m.name} {m.adminId ? <span className="text-[10px] bg-island-yellow px-1 py-0.5 rounded">管理员</span> : ""}</p>
                        <p className="text-[10px] text-island-stroke">{m.role}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {!m.adminId && (
                        <>
                          <button onClick={() => { setEditingTeamId(m.id); setTeamForm({ name: m.name, role: m.role, avatar: m.avatar || "", link: m.link || "", bio: m.bio || "" }); }}
                            className="text-xs font-bold text-island-blue hover:underline px-2">编辑</button>
                          <button onClick={() => handleDeleteTeam(m.id)} className="text-xs font-bold text-red-400 hover:text-red-600 px-2">删除</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ── Email view ── */}
      {viewMode === "email" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-white">
            <h2 className="text-xl font-black text-island-dark mb-2">📧 SMTP 邮件设置</h2>
            <p className="text-xs text-island-stroke/70 font-medium mb-4">配置后用来自动向申请者发送审核结果通知。</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-island-stroke">启用邮件</span>
                <button onClick={() => setEmailCfg({...emailCfg, enabled: !emailCfg.enabled})}
                  className={`w-12 h-6 rounded-full transition-colors ${emailCfg.enabled ? "bg-island-bg" : "bg-gray-300"}`}>
                  <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${emailCfg.enabled ? "translate-x-6" : "translate-x-0.5"}`} />
                </button>
              </div>
              <input type="text" placeholder="SMTP 主机 (smtp.example.com)" value={emailCfg.host}
                onChange={e => setEmailCfg({...emailCfg, host: e.target.value})}
                className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
              <div className="flex gap-2">
                <input type="number" placeholder="端口" value={emailCfg.port}
                  onChange={e => setEmailCfg({...emailCfg, port: parseInt(e.target.value) || 587})}
                  className="w-24 border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
                <label className="flex items-center gap-1 text-xs font-bold text-island-stroke">
                  <input type="checkbox" checked={emailCfg.secure} onChange={e => setEmailCfg({...emailCfg, secure: e.target.checked})} /> SSL
                </label>
              </div>
              <input type="text" placeholder="用户名" value={emailCfg.user}
                onChange={e => setEmailCfg({...emailCfg, user: e.target.value})}
                className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
              <input type="password" placeholder="密码 / 授权码" value={emailCfg.pass}
                onChange={e => setEmailCfg({...emailCfg, pass: e.target.value})}
                className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
              <input type="text" placeholder="发件地址 (noreply@example.com)" value={emailCfg.from}
                onChange={e => setEmailCfg({...emailCfg, from: e.target.value})}
                className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
              <Button onClick={handleSaveEmailConfig} disabled={emailCfgSaving} className="w-full py-3">
                {emailCfgSaving ? "保存中..." : "保存邮件设置"}
              </Button>
            </div>
          </Card>
          <Card className="bg-white">
            <h2 className="text-xl font-black text-island-dark mb-2">🧪 发送测试邮件</h2>
            <p className="text-xs text-island-stroke/70 font-medium mb-4">验证邮件配置是否正确。</p>
            <div className="space-y-3">
              <input type="email" placeholder="测试接收邮箱" value={testEmail} onChange={e => setTestEmail(e.target.value)}
                className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
              <Button onClick={handleTestEmail} disabled={testEmailSending} className="w-full py-3">
                {testEmailSending ? "发送中..." : "发送测试邮件"}
              </Button>
              <div className="p-3 bg-island-yellow/30 rounded-xl text-xs font-medium text-island-stroke">
                💡 提示：邮件未启用时，通知内容会输出到服务器控制台。
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Modals */}
      {editingBlog && (
        <EditModal
          blog={editingBlog}
          token={token}
          onClose={() => setEditingBlog(null)}
          onSaved={fetchBlogs}
        />
      )}
      {confirmAction && (
        <ConfirmDialog
          title={confirmAction.title}
          message={confirmAction.message}
          onConfirm={() => {
            confirmAction.action();
            setConfirmAction(null);
          }}
          onCancel={() => setConfirmAction(null)}
        />
      )}

      {/* Toasts */}
      <div className="fixed bottom-6 right-6 z-[70] flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-5 py-3 rounded-2xl border-2 shadow-hard-md font-bold text-sm animate-bounce ${
              t.type === "success"
                ? "bg-[#87CD9B] border-island-stroke text-island-dark"
                : "bg-red-100 border-red-300 text-red-900"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
