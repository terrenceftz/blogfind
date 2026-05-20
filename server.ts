import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Parser from "rss-parser";

// Mock Database for Blogs
const blogs = [
  {
    id: 1,
    name: "蜉蝣手札",
    author: "Terrence",
    url: "https://terrence.log",
    feed: "https://terrence.log/feed.xml",
    intro: "记录一些技术与生活的碎片。",
    engine: "Halo",
    days: 342,
    status: "approved"
  },
  {
    id: 2,
    name: "向日葵的夏天",
    author: "Sunflower",
    url: "https://sunflower.moe",
    feed: "https://sunflower.moe/atom.xml",
    intro: "关于绘画、旅行与日常发呆。",
    engine: "Hexo",
    days: 1024,
    status: "approved"
  }
];

// Mock database for Articles
let articles = [
  {
    id: 101,
    blogId: 1,
    title: "如何在 Docker 中优雅部署 Halo 2.x",
    link: "https://terrence.log/docker-halo/",
    pubDate: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    contentSnippet: "本文详细介绍了通过 1Panel 面板和 Docker-compose 快速搭建并配置 Halo 博客系统的完整流程...",
    categories: ["技术深海"],
    views: 1250,
    featured: true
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
    featured: false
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
    featured: true
  }
];

const parser = new Parser();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/blogs", (req, res) => {
    res.json(blogs.filter(b => b.status === "approved"));
  });

  app.get("/api/blogs/:id", (req, res) => {
    const blog = blogs.find(b => b.id === parseInt(req.params.id) && b.status === "approved");
    if (blog) res.json(blog);
    else res.status(404).json({ error: "Blog not found" });
  });

  app.get("/api/articles", (req, res) => {
    const approvedBlogIds = new Set(blogs.filter(b => b.status === "approved").map(b => b.id));
    const joined = articles
      .filter(a => approvedBlogIds.has(a.blogId))
      .map(a => {
        const b = blogs.find(bg => bg.id === a.blogId);
        return { ...a, blogName: b?.name, blogAuthor: b?.author };
      })
      .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
    res.json(joined);
  });

  app.post("/api/apply", async (req, res) => {
    const { name, author, url, feed, intro } = req.body;
    try {
      // Basic validation
      if (!name || !author || !url || !feed || !intro) {
        return res.status(400).json({ error: "请填写完整信息" });
      }

      // Validate RSS (simple check, don't fail hard if it times out for mock purposes, but let's try)
      let feedData;
      try {
        feedData = await parser.parseURL(feed);
      } catch (e) {
        console.warn("RSS parsing fail in apply, proceeding to pending anyway for mock", e);
      }
      
      const newBlog = {
        id: Date.now(),
        name,
        author,
        url,
        feed,
        intro,
        engine: "Unknown",
        days: 1,
        status: "pending"
      };
      blogs.push(newBlog);

      // If feedData is available, add recent articles silently
      if (feedData && feedData.items) {
        const newArticles = feedData.items.slice(0, 5).map((item: any) => ({
          id: Date.now() + Math.random(),
          blogId: newBlog.id,
          title: item.title,
          link: item.link,
          pubDate: item.pubDate || new Date().toISOString(),
          contentSnippet: (item.contentSnippet || item.content || "").substring(0, 150) + "...",
          categories: ["生活旷野"]
        }));
        articles.push(...newArticles);
      }

      res.json({ success: true, blog: newBlog });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "服务器内部错误" });
    }
  });

  // Query Application Status
  app.get("/api/status", (req, res) => {
    const query = req.query.q as string;
    if (!query) res.json([]);
    else {
      const results = blogs.filter(b => b.name.includes(query) || b.url.includes(query) || (b.id.toString() === query));
      res.json(results);
    }
  });

  // Admin Login
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    if (username === "admin" && password === "admin1990") {
      res.json({ success: true, token: "admin_secret_token_123" });
    } else {
      res.status(401).json({ error: "凭证错误" });
    }
  });

  // Middleware for Admin Routes
  const adminAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (token === "admin_secret_token_123") {
      next();
    } else {
      res.status(401).json({ error: "未授权" });
    }
  };

  // Get all blogs (including pending/rejected)
  app.get("/api/admin/blogs", adminAuth, (req, res) => {
    res.json(blogs);
  });

  // Update blog details
  app.put("/api/admin/blogs/:id", adminAuth, (req, res) => {
    const id = parseInt(req.params.id);
    const index = blogs.findIndex(b => b.id === id);
    if (index !== -1) {
      blogs[index] = { ...blogs[index], ...req.body };
      res.json({ success: true, blog: blogs[index] });
    } else {
      res.status(404).json({ error: "Blog not found" });
    }
  });

  // Delete blog
  app.delete("/api/admin/blogs/:id", adminAuth, (req, res) => {
    const id = parseInt(req.params.id);
    const index = blogs.findIndex(b => b.id === id);
    if (index !== -1) {
      blogs.splice(index, 1);
      // Remove associated articles
      articles = articles.filter(a => a.blogId !== id);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Blog not found" });
    }
  });

  // Update blog status
  app.put("/api/admin/blogs/:id/status", adminAuth, (req, res) => {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const blog = blogs.find(b => b.id === id);
    if (blog && ["approved", "pending", "rejected"].includes(status)) {
      blog.status = status as any;
      res.json({ success: true, blog });
    } else {
      res.status(400).json({ error: "无效的请求" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
