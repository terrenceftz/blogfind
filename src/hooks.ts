import { useEffect, useState } from "react";

// ── Track article view ──
export function trackView(id: number) {
  fetch(`/api/articles/${id}/view`, { method: "POST" }).catch(() => {});
}

// ── Shared types ──
export type BlogStatus = "approved" | "pending" | "rejected";

export interface Blog {
  id: number;
  name: string;
  author: string;
  avatar: string;
  email?: string;
  url: string;
  feed: string;
  intro: string;
  engine: string;
  days: number;
  joinedAt: string;
  status?: BlogStatus;
  tags?: string[];
}

export interface Article {
  id: number;
  blogId: number;
  title: string;
  link: string;
  pubDate: string;
  contentSnippet: string;
  categories: string[];
  views?: number;
  featured?: boolean;
  blogName?: string;
  blogAuthor?: string;
}

// ── Public hooks ──
export function useBlogs() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/blogs")
      .then((r) => r.json())
      .then((d) => {
        setBlogs(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return { blogs, loading };
}

export function useArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchArticles = () => {
    setLoading(true);
    fetch("/api/articles")
      .then((r) => r.json())
      .then((d) => {
        setArticles(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  return { articles, loading, refetch: fetchArticles };
}

// ── Admin hook ──
export function useAdmin(token: string) {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchBlogs = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blogs", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setBlogs(await res.json());
      }
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: BlogStatus) => {
    const res = await fetch(`/api/admin/blogs/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Unknown error" }));
      throw new Error(err.error || "Failed to update status");
    }
    setBlogs((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b)),
    );
  };

  const updateBlog = async (id: number, data: Partial<Blog>) => {
    const res = await fetch(`/api/admin/blogs/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Unknown error" }));
      throw new Error(err.error || "Failed to update blog");
    }
    setBlogs((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...data } : b)),
    );
  };

  const deleteBlog = async (id: number) => {
    const res = await fetch(`/api/admin/blogs/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to delete blog");
    setBlogs((prev) => prev.filter((b) => b.id !== id));
  };

  return { blogs, loading, fetchBlogs, updateStatus, updateBlog, deleteBlog };
}
