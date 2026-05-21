import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Parser from "rss-parser";
import crypto from "node:crypto";
import fs from "node:fs";
import nodemailer from "nodemailer";

// ── Types ──
type BlogStatus = "approved" | "pending" | "rejected";

interface Blog {
  id: number;
  name: string;
  author: string;
  email: string;
  avatar: string;
  url: string;
  feed: string;
  intro: string;
  engine: string;
  days: number;
  joinedAt: string;
  tags: string[];
  status: BlogStatus;
}

interface Article {
  id: number;
  blogId: number;
  title: string;
  link: string;
  pubDate: string;
  contentSnippet: string;
  categories: string[];
  views: number;
  featured: boolean;
  blogName?: string;
  blogAuthor?: string;
}

interface AdminUser {
  id: number;
  username: string;
  password: string;
  email: string;
  createdAt: string;
}

interface TeamMember {
  id: number;
  name: string;
  role: string;
  avatar: string;
  link?: string;
  bio?: string;
  adminId?: number;
}

// ── Admin users ──
const adminUsers: AdminUser[] = [
  {
    id: 1,
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "admin1990",
    email: "admin@example.com",
    createdAt: new Date().toISOString(),
  },
];

const ADMIN_TOKEN = crypto.randomBytes(32).toString("hex");
if (process.env.NODE_ENV === "development") console.log("Admin token:", ADMIN_TOKEN);

// ── Site config ──
const siteConfig = {
  siteName: "博客群岛",
  tagline: "Blog Archipelago",
  footerLeft: "Blog Archipelago Ecosystem",
  footerRight: "Built with Warmth for Decentralized Web",
  rssRefreshInterval: 0,
};

// ── Categories (global taxonomy) ──
const categories: string[] = ["技术深海", "生活旷野", "文学森林", "艺术沙滩"];

// ── Email config ──
const emailConfig = {
  host: "smtp.qq.com",
  port: 587,
  secure: false,
  user: "",
  pass: "",
  from: "",
  enabled: false,
};

function createTransporter() {
  if (!emailConfig.host || !emailConfig.user || !emailConfig.pass) return null;
  return nodemailer.createTransport({
    host: emailConfig.host,
    port: emailConfig.port,
    secure: emailConfig.secure,
    family: 4,
    auth: { user: emailConfig.user, pass: emailConfig.pass },
    tls: emailConfig.host === "smtp.qq.com" ? { ciphers: "SSLv3" } : undefined,
  } as nodemailer.TransportOptions);
}

async function sendEmail(to: string, subject: string, html: string) {
  if (!emailConfig.enabled) {
    console.log(`[Email disabled] Would send to ${to}: ${subject}`);
    return;
  }
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[Email config incomplete] To: ${to}, Subject: ${subject}`);
    return;
  }
  const info = await transporter.sendMail({
    from: emailConfig.from || emailConfig.user,
    to,
    subject,
    html,
  });
  console.log(`[Email sent] To: ${to}, Subject: ${subject}, MessageId: ${info.messageId}`);
}

// ── Email template wrapper ──
function emailTemplate(title: string, body: string) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#e8f5e9;font-family:'PingFang SC','Microsoft YaHei','Helvetica Neue',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#e8f5e9;padding:40px 0;">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;border:2px solid #5d8e6f;box-shadow:4px 4px 0 0 #5d8e6f;">
  <!-- Header -->
  <tr><td style="background:#87cd9b;padding:28px 32px;border-radius:18px 18px 0 0;text-align:center;">
    <p style="margin:0;font-size:32px;">🏝️</p>
    <h1 style="margin:8px 0 0;font-size:22px;font-weight:900;color:#2d4f37;">${siteConfig.siteName}</h1>
    <p style="margin:4px 0 0;font-size:12px;color:#4a7558;font-weight:600;">${siteConfig.tagline}</p>
  </td></tr>
  <!-- Body -->
  <tr><td style="padding:32px;">
    <h2 style="margin:0 0 16px;font-size:18px;font-weight:900;color:#2d4f37;">${title}</h2>
    ${body}
  </td></tr>
  <!-- Footer -->
  <tr><td style="background:#f9f8f4;padding:20px 32px;border-radius:0 0 18px 18px;border-top:2px dashed #5d8e6f;text-align:center;">
    <p style="margin:0;font-size:11px;color:#5d8e6f;font-weight:600;">Blog Archipelago · ${siteConfig.siteName}</p>
    <p style="margin:4px 0 0;font-size:10px;color:#87cd9b;">此邮件由系统自动发送，请勿回复</p>
  </td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

function emailRow(label: string, value: string) {
  return `<tr><td style="padding:10px 0;border-bottom:1px solid #e8f5e9;">
    <span style="font-size:12px;font-weight:700;color:#5d8e6f;">${label}</span>
    <p style="margin:4px 0 0;font-size:14px;font-weight:600;color:#2d4f37;word-break:break-all;">${value}</p>
  </td></tr>`;
}

function emailButton(text: string, href: string) {
  return `<a href="${href}" style="display:inline-block;margin:16px 0;padding:12px 28px;background:#f9e5a7;color:#2d4f37;font-size:14px;font-weight:900;text-decoration:none;border-radius:14px;border:2px solid #5d8e6f;box-shadow:3px 3px 0 0 #5d8e6f;">${text}</a>`;
}

function emailBadge(text: string, color: string) {
  return `<span style="display:inline-block;padding:4px 12px;background:${color};color:#2d4f37;font-size:11px;font-weight:900;border-radius:8px;border:1px solid #5d8e6f;">${text}</span>`;
}

async function sendTestEmail(to: string) {
  const transporter = createTransporter();
  if (!transporter) {
    throw new Error("SMTP 配置不完整，请检查主机、用户名和密码/授权码是否已填写。\nQQ邮箱请使用授权码而非QQ密码。");
  }
  const info = await transporter.sendMail({
    from: emailConfig.from || emailConfig.user,
    to,
    subject: `[${siteConfig.siteName}] 邮件测试`,
    html: emailTemplate("🧪 邮件测试", `
      <p style="margin:0 0 16px;font-size:14px;color:#4a5d4e;line-height:1.8;">
        这是一封测试邮件。如果你收到此邮件，说明 <b>邮件配置正常</b> 🎉
      </p>
      <table width="100%" cellpadding="0" cellspacing="0">
        ${emailRow("发送时间", new Date().toLocaleString("zh-CN"))}
        ${emailRow("SMTP 主机", emailConfig.host)}
      </table>
    `),
  });
  return info;
}

// ── Team members ──
// ── Helper: sync admin to team ──
function syncAdminToTeam(admin: AdminUser) {
  const existing = teamMembers.find((m) => m.adminId === admin.id);
  const data = {
    name: admin.username,
    role: "管理员",
    avatar: "",
    link: "",
    bio: "",
  };
  if (existing) {
    Object.assign(existing, data);
  } else {
    teamMembers.push({ id: Date.now(), ...data, adminId: admin.id });
  }
}

function removeAdminFromTeam(adminId: number) {
  const index = teamMembers.findIndex((m) => m.adminId === adminId);
  if (index !== -1) teamMembers.splice(index, 1);
}

// ── Team members (seeded with admins) ──
const teamMembers: TeamMember[] = [];

// Seed initial team from admins
for (const admin of adminUsers) {
  syncAdminToTeam(admin);
}

// Add non-admin team members
teamMembers.push(
  { id: 101, name: "Terrence", role: "创始人 / 开发", avatar: "🏝️", link: "https://terrence.log", bio: "热爱独立博客与去中心化网络。" },
  { id: 102, name: "Sunflower", role: "设计 / 内容审核", avatar: "🌻", link: "https://sunflower.moe", bio: "用画笔记录生活，用文字温暖世界。" },
);

// ── Mock data ──
function computeDays(joinedAt: string): number {
  return Math.max(1, Math.floor((Date.now() - new Date(joinedAt).getTime()) / 86400000));
}

function withDays<T extends { joinedAt: string }>(b: T): T & { days: number } {
  return { ...b, days: computeDays(b.joinedAt) };
}

const blogs: Blog[] = [
  {
    id: 1,
    name: "蜉蝣手札",
    author: "Terrence",
    email: "terrence@example.com",
    avatar: "",
    url: "https://terrence.log",
    feed: "https://terrence.log/feed.xml",
    intro: "记录一些技术与生活的碎片。",
    engine: "Halo",
    days: 342,
    joinedAt: "2025-06-13T00:00:00.000Z",
    tags: ["技术深海"],
    status: "approved",
  },
  {
    id: 2,
    name: "向日葵的夏天",
    author: "Sunflower",
    email: "sunflower@example.com",
    avatar: "",
    url: "https://sunflower.moe",
    feed: "https://sunflower.moe/atom.xml",
    intro: "关于绘画、旅行与日常发呆。",
    engine: "Hexo",
    days: 1024,
    joinedAt: "2023-08-01T00:00:00.000Z",
    tags: ["生活旷野", "文学森林"],
    status: "approved",
  },
];

let articles: Article[] = [
  {
    id: 101,
    blogId: 1,
    title: "如何在 Docker 中优雅部署 Halo 2.x",
    link: "https://terrence.log/docker-halo/",
    pubDate: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    contentSnippet: "本文详细介绍了通过 1Panel 面板和 Docker-compose 快速搭建并配置 Halo 博客系统的完整流程...",
    categories: ["技术深海"],
    views: 1250,
    featured: true,
  },
  {
    id: 102,
    blogId: 2,
    title: "镰仓一日游纪实",
    link: "https://sunflower.moe/kamakura-trip/",
    pubDate: new Date(Date.now() - 3600 * 1000).toISOString(),
    contentSnippet: "乘坐江之电，看着窗外掠过的海景，仿佛进入了青春电影的镜头里。",
    categories: ["生活旷野"],
    views: 342,
    featured: false,
  },
  {
    id: 103,
    blogId: 2,
    title: "秋日书单：在凋零中寻找生命的韧性",
    link: "https://sunflower.moe/autumn-books/",
    pubDate: new Date(Date.now() - 7200 * 1000).toISOString(),
    contentSnippet: "在这个收获的季节，我整理了五本关于生命与自然的著作。它们不仅是文字的堆砌，更是对这个变幻世界的一份深沉告白...",
    categories: ["文学森林"],
    views: 890,
    featured: true,
  },
];

// ── Validation ──
const validStatuses: BlogStatus[] = ["approved", "pending", "rejected"];

type BlogBodyData = Omit<Blog, "id" | "engine" | "days" | "joinedAt" | "status">;

function validateBlogBody(body: any): BlogBodyData | string {
  const { name, author, email, avatar, url, feed, intro, tags } = body;
  if (!name?.trim() || !author?.trim() || !email?.trim() || !url?.trim() || !feed?.trim() || !intro?.trim()) {
    return "请填写完整信息（含邮箱）";
  }
  if (typeof email === "string" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "邮箱格式不正确";
  }
  if (typeof url === "string" && !/^https?:\/\/.+/.test(url)) {
    return "URL 格式不正确";
  }
  if (typeof feed === "string" && !/^https?:\/\/.+/.test(feed)) {
    return "Feed URL 格式不正确";
  }
  return {
    name: name.trim(),
    author: author.trim(),
    email: email.trim(),
    avatar: typeof avatar === "string" ? avatar.trim() : "",
    url: url.trim(),
    feed: feed.trim(),
    intro: intro.trim().slice(0, 200),
    tags: Array.isArray(tags) ? tags.filter((t: any) => typeof t === "string" && t.trim()) : [],
  };
}

type BlogUpdateData = Partial<Pick<Blog, "name" | "author" | "email" | "avatar" | "url" | "feed" | "intro" | "engine" | "days">>;

function validateBlogUpdate(body: any): BlogUpdateData | string {
  const allowed = ["name", "author", "email", "avatar", "url", "feed", "intro", "engine", "days"];
  const updates: any = {};
  for (const key of allowed) {
    if (body[key] !== undefined) {
      if (typeof body[key] === "string" && !body[key].trim()) {
        return `${key} 不能为空`;
      }
      updates[key] = typeof body[key] === "string" ? body[key].trim() : body[key];
    }
  }
  if (updates.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email)) {
    return "邮箱格式不正确";
  }
  if (updates.url && !/^https?:\/\/.+/.test(updates.url)) {
    return "URL 格式不正确";
  }
  if (updates.feed && !/^https?:\/\/.+/.test(updates.feed)) {
    return "Feed URL 格式不正确";
  }
  return updates;
}

function validateStatus(status: any): status is BlogStatus {
  return typeof status === "string" && validStatuses.includes(status as BlogStatus);
}

// ── Parser ──
const parser = new Parser();

async function fetchRSSFeed(blog: Blog) {
  try {
    const feedData = await parser.parseURL(blog.feed);
    const items = feedData.items?.slice(0, 15) || [];
    const blogCat = blog.tags[0] || categories[0] || "生活旷野";

    let added = 0;
    for (const item of items) {
      const link = item.link || blog.url;
      const exists = articles.find((a) => a.blogId === blog.id && a.link === link);
      if (!exists) {
        articles.push({
          id: Math.round(Date.now() + Math.random() * 10000),
          blogId: blog.id,
          title: item.title || "Untitled",
          link,
          pubDate: item.pubDate || new Date().toISOString(),
          contentSnippet: (item.contentSnippet || item.content || "").substring(0, 200) + "...",
          categories: [blogCat],
          views: 0,
          featured: false,
        });
        added++;
      }
    }
    console.log(`[RSS] Refreshed "${blog.name}": ${added} new articles`);
    return added;
  } catch (e) {
    console.warn(`[RSS] Failed for "${blog.name}": ${blog.feed}`, (e as Error).message);
    return 0;
  }
}

// ── Rate limiter ──
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string, maxAttempts = 10, windowMs = 5 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxAttempts) return false;
  entry.count++;
  return true;
}

// ── Find admin by username ──
function findAdmin(username: string): AdminUser | undefined {
  return adminUsers.find((u) => u.username === username);
}

// ── Server ──
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // ═══════════════════════════════════════════
  // Public API
  // ═══════════════════════════════════════════

  app.get("/api/blogs", (_req, res) => {
    res.json(blogs.filter((b) => b.status === "approved").map(withDays));
  });

  app.get("/api/blogs/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });
    const blog = blogs.find((b) => b.id === id && b.status === "approved");
    if (blog) res.json(withDays(blog));
    else res.status(404).json({ error: "Blog not found" });
  });

  app.get("/api/articles", (_req, res) => {
    const approvedIds = new Set(blogs.filter((b) => b.status === "approved").map((b) => b.id));
    const joined = articles
      .filter((a) => approvedIds.has(a.blogId))
      .map((a) => {
        const b = blogs.find((bg) => bg.id === a.blogId);
        return { ...a, blogName: b?.name, blogAuthor: b?.author };
      })
      .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
    res.json(joined);
  });

  app.get("/api/config", (_req, res) => {
    res.json(siteConfig);
  });

  app.get("/api/categories", (_req, res) => {
    res.json(categories);
  });

  app.get("/api/team", (_req, res) => {
    res.json(teamMembers);
  });

  // ── Captcha store (in-memory, expires after 5 min) ──
  const captchaStore = new Map<string, { answer: number; expires: number }>();

  function generateCaptcha() {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const ops = ["+", "-", "×"];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let answer: number;
    if (op === "+") answer = a + b;
    else if (op === "-") answer = a - b;
    else answer = a * b;
    const token = crypto.randomBytes(8).toString("hex");
    captchaStore.set(token, { answer, expires: Date.now() + 5 * 60 * 1000 });
    // Clean expired
    for (const [k, v] of captchaStore) {
      if (Date.now() > v.expires) captchaStore.delete(k);
    }
    return { token, question: `${a} ${op} ${b} = ?` };
  }

  app.get("/api/captcha", (_req, res) => {
    res.json(generateCaptcha());
  });

  app.post("/api/apply", async (req, res) => {
    // Honeypot check
    if (req.body._website) {
      return res.status(400).json({ error: "检测到机器人提交" });
    }

    // Captcha check
    const { captchaToken, captchaAnswer } = req.body;
    const captcha = captchaStore.get(captchaToken || "");
    if (!captcha || Date.now() > captcha.expires) {
      return res.status(400).json({ error: "验证码已过期，请刷新后重试" });
    }
    if (parseInt(captchaAnswer, 10) !== captcha.answer) {
      return res.status(400).json({ error: "验证码错误" });
    }
    captchaStore.delete(captchaToken);
    const result = validateBlogBody(req.body);
    if (typeof result === "string") {
      return res.status(400).json({ error: result });
    }

    const { name, author, email, avatar, url, feed, intro, tags } = result;

    const newBlog: Blog = {
      id: Math.round(Date.now() + Math.random() * 1000),
      name,
      author,
      email,
      avatar,
      url,
      feed,
      intro,
      engine: "Unknown",
      days: 1,
      joinedAt: new Date().toISOString(),
      tags,
      status: "pending",
    };
    blogs.push(newBlog);

    await fetchRSSFeed(newBlog);

    // Notify admins
    const adminEmails = adminUsers.map((u) => u.email).filter((e) => e.includes("@"));
    sendEmail(
      adminEmails.join(",") || emailConfig.from,
      `[${siteConfig.siteName}] 新的登岛申请: ${name}`,
      emailTemplate("📬 新的登岛申请", `
        <table width="100%" cellpadding="0" cellspacing="0">
          ${emailRow("岛屿名称", name)}
          ${emailRow("申请人", `${author} (${email})`)}
          ${emailRow("站点链接", `<a href="${url}" style="color:#2d4f37;">${url}</a>`)}
          ${emailRow("RSS 航线", feed)}
        </table>
        <div style="background:#f9f8f4;padding:14px 16px;border-radius:12px;margin:16px 0;border:1px dashed #5d8e6f;">
          <p style="margin:0;font-size:12px;color:#5d8e6f;font-weight:700;">📝 岛屿简介</p>
          <p style="margin:6px 0 0;font-size:13px;color:#4a5d4e;line-height:1.7;">${intro}</p>
        </div>
        ${emailButton("前往村长室审核", `${process.env.APP_URL || "http://localhost:3000"}/admin`)}
      `),
    );

    res.json({ success: true, blog: newBlog });
  });

  // ── Article view tracking ──
  app.post("/api/articles/:id/view", (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });
    const article = articles.find((a) => a.id === id);
    if (!article) return res.status(404).json({ error: "Article not found" });
    article.views = (article.views || 0) + 1;
    res.json({ views: article.views });
  });

  app.get("/api/status", (req, res) => {
    const query = (req.query.q as string || "").trim();
    if (!query) return res.json([]);
    const q = query.toLowerCase();
    const results = blogs.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.url.toLowerCase().includes(q) ||
        b.id.toString() === query,
    );
    res.json(results);
  });

  // ═══════════════════════════════════════════
  // Guestbook messages (JSON file storage)
  // ═══════════════════════════════════════════

  interface Message {
    id: number;
    nickname: string;
    email: string;
    website: string;
    content: string;
    createdAt: string;
    reply?: string;
    repliedAt?: string;
  }

  const MSG_FILE = path.join(process.cwd(), "messages.json");

  function loadMessages(): Message[] {
    try {
      if (fs.existsSync(MSG_FILE)) return JSON.parse(fs.readFileSync(MSG_FILE, "utf-8"));
    } catch {}
    return [];
  }

  function saveMessages(msgs: Message[]) {
    fs.writeFileSync(MSG_FILE, JSON.stringify(msgs, null, 2), "utf-8");
  }

  app.get("/api/messages", (req, res) => {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const pageSize = 10;
    const all = loadMessages().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const paged = all.slice((page - 1) * pageSize, page * pageSize);
    res.json({ messages: paged, total: all.length, page, totalPages: Math.ceil(all.length / pageSize) });
  });

  app.post("/api/messages", (req, res) => {
    // Honeypot
    if (req.body._website) return res.status(400).json({ error: "检测到机器人提交" });

    // Captcha
    const captcha = captchaStore.get(req.body.captchaToken || "");
    if (!captcha || Date.now() > captcha.expires) return res.status(400).json({ error: "验证码已过期" });
    if (parseInt(req.body.captchaAnswer, 10) !== captcha.answer) return res.status(400).json({ error: "验证码错误" });
    captchaStore.delete(req.body.captchaToken);

    const { nickname, content, email, website } = req.body;
    if (!nickname?.trim() || !content?.trim()) return res.status(400).json({ error: "昵称和内容不能为空" });
    if (content.trim().length > 500) return res.status(400).json({ error: "内容不能超过 500 字" });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "邮箱格式不正确" });

    const msg: Message = {
      id: Date.now(),
      nickname: nickname.trim(),
      email: (email || "").trim(),
      website: (website || "").trim(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    const msgs = loadMessages();
    msgs.push(msg);
    saveMessages(msgs);
    res.json({ success: true, message: msg });
  });

  // ═══════════════════════════════════════════
  // Admin Auth
  // ═══════════════════════════════════════════

  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    const admin = findAdmin(username);
    const credentialsValid = admin && admin.password === password;

    if (credentialsValid) {
      return res.json({ success: true, token: ADMIN_TOKEN });
    }

    const ip = req.ip || req.socket.remoteAddress || "unknown";
    if (!checkRateLimit(ip)) {
      const entry = loginAttempts.get(ip);
      const remainingMs = entry ? Math.ceil((entry.resetAt - Date.now()) / 1000 / 60) : 1;
      return res.status(429).json({ error: `登录尝试过于频繁，请 ${remainingMs} 分钟后再试` });
    }

    res.status(401).json({ error: "凭证错误" });
  });

  // ── Admin middleware ──
  const adminAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (token === ADMIN_TOKEN) {
      next();
    } else {
      res.status(401).json({ error: "未授权" });
    }
  };

  app.get("/api/admin/messages", adminAuth, (_req, res) => {
    const all = loadMessages().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(all);
  });

  app.delete("/api/admin/messages/:id", adminAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });
    const msgs = loadMessages();
    const idx = msgs.findIndex((m) => m.id === id);
    if (idx === -1) return res.status(404).json({ error: "留言不存在" });
    msgs.splice(idx, 1);
    saveMessages(msgs);
    res.json({ success: true });
  });

  app.post("/api/admin/messages/:id/reply", adminAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: "回复内容不能为空" });
    if (content.trim().length > 500) return res.status(400).json({ error: "回复不能超过 500 字" });
    const msgs = loadMessages();
    const msg = msgs.find((m) => m.id === id);
    if (!msg) return res.status(404).json({ error: "留言不存在" });
    msg.reply = content.trim();
    msg.repliedAt = new Date().toISOString();
    saveMessages(msgs);
    res.json({ success: true, message: msg });
  });

  // ═══════════════════════════════════════════
  // Admin: Blog management
  // ═══════════════════════════════════════════

  app.get("/api/admin/blogs", adminAuth, (_req, res) => {
    res.json(blogs.map(withDays));
  });

  app.put("/api/admin/blogs/:id", adminAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });

    const result = validateBlogUpdate(req.body);
    if (typeof result === "string") return res.status(400).json({ error: result });

    const index = blogs.findIndex((b) => b.id === id);
    if (index === -1) return res.status(404).json({ error: "Blog not found" });

    blogs[index] = { ...blogs[index], ...result };
    res.json({ success: true, blog: blogs[index] });
  });

  // ── Refresh RSS for a blog ──
  app.post("/api/admin/blogs/:id/refresh", adminAuth, async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });
    const blog = blogs.find((b) => b.id === id);
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    const added = await fetchRSSFeed(blog);
    res.json({ success: true, added, message: `成功抓取 ${added} 篇新文章` });
  });

  // ── Refresh all approved blogs RSS ──
  app.post("/api/admin/blogs/refresh-all", adminAuth, async (_req, res) => {
    const approved = blogs.filter((b) => b.status === "approved");
    let total = 0;
    for (const blog of approved) {
      total += await fetchRSSFeed(blog);
    }
    res.json({ success: true, total, message: `共从 ${approved.length} 个岛屿抓取 ${total} 篇新文章` });
  });

  app.delete("/api/admin/blogs/:id", adminAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });

    const index = blogs.findIndex((b) => b.id === id);
    if (index === -1) return res.status(404).json({ error: "Blog not found" });

    blogs.splice(index, 1);
    articles = articles.filter((a) => a.blogId !== id);
    res.json({ success: true });
  });

  app.put("/api/admin/blogs/:id/status", adminAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });

    const { status } = req.body;
    if (!validateStatus(status)) {
      return res.status(400).json({ error: "无效的状态，支持的值为: approved, pending, rejected" });
    }

    const blog = blogs.find((b) => b.id === id);
    if (!blog) return res.status(404).json({ error: "Blog not found" });

    blog.status = status;

    // Send email notification
    const isApproved = status === "approved";
    const emoji = isApproved ? "🎉" : "💬";
    const title = isApproved ? "登岛申请已通过" : "登岛申请未通过";
    const badge = isApproved
      ? emailBadge("✅ 已批准", "#87cd9b")
      : emailBadge("❌ 未通过", "#f9a8a8");

    sendEmail(
      blog.email,
      `[${siteConfig.siteName}] ${title}: ${blog.name}`,
      emailTemplate(`${emoji} ${title}`, `
        ${badge}
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
          ${emailRow("岛屿名称", blog.name)}
          ${emailRow("站点链接", `<a href="${blog.url}" style="color:#2d4f37;">${blog.url}</a>`)}
        </table>
        ${isApproved ? `
        <div style="background:#f9f8f4;padding:16px;border-radius:12px;margin:16px 0;border:2px solid #87cd9b;">
          <p style="margin:0;font-size:14px;color:#2d4f37;font-weight:700;">🎉 恭喜！你的博客已正式加入${siteConfig.siteName}</p>
          <p style="margin:8px 0 0;font-size:12px;color:#4a7558;">从此，你的每篇新文章都会被群岛的信鸽捕获，展现在所有访客面前。</p>
        </div>
        ${emailButton("前往我的岛屿", blog.url)}
        ` : `
        <div style="background:#fff5f5;padding:16px;border-radius:12px;margin:16px 0;border:1px solid #f9a8a8;">
          <p style="margin:0;font-size:14px;color:#8b0000;font-weight:700;">很遗憾</p>
          <p style="margin:8px 0 0;font-size:12px;color:#666;">本次申请暂未通过审核。如果你认为这可能是误判，欢迎通过站点联系方式与我们沟通。</p>
        </div>
        `}
      `),
    );

    res.json({ success: true, blog });
  });

  // ═══════════════════════════════════════════
  // Admin: Category management
  // ═══════════════════════════════════════════

  app.get("/api/admin/categories", adminAuth, (_req, res) => {
    res.json(categories);
  });

  app.post("/api/admin/categories", adminAuth, (req, res) => {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "分类名不能为空" });
    const trimmed = name.trim();
    if (categories.includes(trimmed)) return res.status(400).json({ error: "分类已存在" });
    categories.push(trimmed);
    res.json({ success: true, categories });
  });

  app.delete("/api/admin/categories/:name", adminAuth, (req, res) => {
    let name: string;
    try { name = decodeURIComponent(req.params.name); } catch { return res.status(400).json({ error: "无效的分类名" }); }
    const idx = categories.indexOf(name);
    if (idx === -1) return res.status(404).json({ error: "分类不存在" });
    categories.splice(idx, 1);
    res.json({ success: true, categories });
  });

  // ═══════════════════════════════════════════
  // Admin: Article management
  // ═══════════════════════════════════════════

  app.get("/api/admin/articles", adminAuth, (_req, res) => {
    const all = articles.map((a) => {
      const b = blogs.find((bg) => bg.id === a.blogId);
      return { ...a, blogName: b?.name };
    }).sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
    res.json(all);
  });

  app.put("/api/admin/articles/:id/featured", adminAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });
    const article = articles.find((a) => a.id === id);
    if (!article) return res.status(404).json({ error: "Article not found" });
    article.featured = !article.featured;
    res.json({ success: true, featured: article.featured });
  });

  // ═══════════════════════════════════════════
  // Admin: Site config
  // ═══════════════════════════════════════════

  app.put("/api/admin/config", adminAuth, (req, res) => {
    const { siteName, tagline, footerLeft, footerRight, rssRefreshInterval } = req.body;
    if (siteName && typeof siteName === "string" && siteName.trim()) {
      siteConfig.siteName = siteName.trim();
    }
    if (tagline !== undefined && typeof tagline === "string") {
      siteConfig.tagline = tagline.trim();
    }
    if (footerLeft !== undefined && typeof footerLeft === "string") {
      siteConfig.footerLeft = footerLeft.trim();
    }
    if (footerRight !== undefined && typeof footerRight === "string") {
      siteConfig.footerRight = footerRight.trim();
    }
    if (rssRefreshInterval !== undefined) {
      const val = parseInt(rssRefreshInterval, 10);
      siteConfig.rssRefreshInterval = isNaN(val) || val < 0 ? 0 : val;
      restartRSSInterval();
    }
    res.json({ success: true, config: siteConfig });
  });

  // ═══════════════════════════════════════════
  // Admin: Account (update current admin)
  // ═══════════════════════════════════════════

  app.put("/api/admin/account", adminAuth, (req, res) => {
    const { username, password } = req.body;
    if (!username?.trim() || !password?.trim()) {
      return res.status(400).json({ error: "用户名和密码不能为空" });
    }
    if (password.trim().length < 4) {
      return res.status(400).json({ error: "密码长度不能少于 4 位" });
    }
    adminUsers[0].username = username.trim();
    adminUsers[0].password = password.trim();
    res.json({ success: true });
  });

  // ═══════════════════════════════════════════
  // Admin: User management
  // ═══════════════════════════════════════════

  app.get("/api/admin/users", adminAuth, (_req, res) => {
    res.json(adminUsers.map((u) => ({ id: u.id, username: u.username, email: u.email, createdAt: u.createdAt })));
  });

  app.post("/api/admin/users", adminAuth, (req, res) => {
    const { username, password, email } = req.body;
    if (!username?.trim() || !password?.trim()) {
      return res.status(400).json({ error: "用户名和密码不能为空" });
    }
    if (password.trim().length < 4) {
      return res.status(400).json({ error: "密码长度不能少于 4 位" });
    }
    if (adminUsers.find((u) => u.username === username.trim())) {
      return res.status(400).json({ error: "用户名已存在" });
    }
    const user: AdminUser = {
      id: Date.now(),
      username: username.trim(),
      password: password.trim(),
      email: email?.trim() || "",
      createdAt: new Date().toISOString(),
    };
    adminUsers.push(user);
    syncAdminToTeam(user);
    res.json({ success: true, user: { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt } });
  });

  app.delete("/api/admin/users/:id", adminAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });
    if (adminUsers.length <= 1) {
      return res.status(400).json({ error: "至少保留一个管理员账号" });
    }
    const index = adminUsers.findIndex((u) => u.id === id);
    if (index === -1) return res.status(404).json({ error: "用户不存在" });
    removeAdminFromTeam(adminUsers[index].id);
    adminUsers.splice(index, 1);
    res.json({ success: true });
  });

  app.put("/api/admin/users/:id", adminAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });
    const { username, password, email } = req.body;
    const admin = adminUsers.find((u) => u.id === id);
    if (!admin) return res.status(404).json({ error: "用户不存在" });
    if (username?.trim()) admin.username = username.trim();
    if (email !== undefined) admin.email = (email || "").trim();
    if (password?.trim()) {
      if (password.trim().length < 4) return res.status(400).json({ error: "密码长度不能少于 4 位" });
      admin.password = password.trim();
    }
    res.json({ success: true });
  });

  // ═══════════════════════════════════════════
  // Admin: Team management
  // ═══════════════════════════════════════════

  app.get("/api/admin/team", adminAuth, (_req, res) => {
    res.json(teamMembers);
  });

  app.post("/api/admin/team", adminAuth, (req, res) => {
    const { name, role, avatar, link, bio } = req.body;
    if (!name?.trim() || !role?.trim()) {
      return res.status(400).json({ error: "姓名和角色不能为空" });
    }
    const member: TeamMember = {
      id: Date.now(),
      name: name.trim(),
      role: role.trim(),
      avatar: avatar?.trim() || "👤",
      link: link?.trim() || "",
      bio: bio?.trim() || "",
    };
    teamMembers.push(member);
    res.json({ success: true, member });
  });

  app.put("/api/admin/team/:id", adminAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });
    const index = teamMembers.findIndex((m) => m.id === id);
    if (index === -1) return res.status(404).json({ error: "成员不存在" });
    const { name, role, avatar, link, bio } = req.body;
    if (name?.trim()) teamMembers[index].name = name.trim();
    if (role?.trim()) teamMembers[index].role = role.trim();
    if (avatar?.trim()) teamMembers[index].avatar = avatar.trim();
    if (link !== undefined) teamMembers[index].link = link.trim();
    if (bio !== undefined) teamMembers[index].bio = bio.trim();
    res.json({ success: true, member: teamMembers[index] });
  });

  app.delete("/api/admin/team/:id", adminAuth, (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "无效的 ID" });
    const index = teamMembers.findIndex((m) => m.id === id);
    if (index === -1) return res.status(404).json({ error: "成员不存在" });
    teamMembers.splice(index, 1);
    res.json({ success: true });
  });

  // ═══════════════════════════════════════════
  // Admin: Email config
  // ═══════════════════════════════════════════

  app.get("/api/admin/email-config", adminAuth, (_req, res) => {
    res.json(emailConfig);
  });

  app.put("/api/admin/email-config", adminAuth, (req, res) => {
    const { host, port, secure, user, pass, from, enabled } = req.body;
    if (host !== undefined) emailConfig.host = host;
    if (port !== undefined) emailConfig.port = port;
    if (secure !== undefined) emailConfig.secure = secure;
    if (user !== undefined) emailConfig.user = user;
    if (pass !== undefined) emailConfig.pass = pass;
    if (from !== undefined) emailConfig.from = from;
    if (enabled !== undefined) emailConfig.enabled = enabled;
    res.json({ success: true, config: { ...emailConfig, pass: emailConfig.pass ? "***" : "" } });
  });

  app.post("/api/admin/email-test", adminAuth, async (req, res) => {
    const { to } = req.body;
    if (!to?.trim()) return res.status(400).json({ error: "请输入测试邮箱地址" });
    try {
      const info = await sendTestEmail(to.trim());
      res.json({ success: true, message: `测试邮件已发送至 ${to}`, messageId: info.messageId });
    } catch (e: any) {
      const msg = e.message || String(e);
      console.error("[Email test failed]", msg);
      res.status(500).json({ error: msg });
    }
  });

  // ═══════════════════════════════════════════
  // Static / Vite
  // ═══════════════════════════════════════════

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // ── RSS auto-refresh interval ──
  let rssInterval: ReturnType<typeof setInterval> | null = null;

  async function runRSSRefresh() {
    const approved = blogs.filter((b) => b.status === "approved");
    let total = 0;
    for (const blog of approved) total += await fetchRSSFeed(blog);
    if (total > 0) console.log(`[RSS Auto] Refreshed ${total} new articles from ${approved.length} blogs`);
  }

  function restartRSSInterval() {
    if (rssInterval) { clearInterval(rssInterval); rssInterval = null; }
    const mins = siteConfig.rssRefreshInterval;
    if (mins > 0) {
      rssInterval = setInterval(runRSSRefresh, mins * 60 * 1000);
      console.log(`[RSS Auto] Scheduled every ${mins} minutes`);
    } else {
      console.log("[RSS Auto] Disabled (interval = 0)");
    }
  }

  restartRSSInterval();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
