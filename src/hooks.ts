import { useEffect, useState } from "react";

export type Blog = {
  id: number;
  name: string;
  author: string;
  url: string;
  feed: string;
  intro: string;
  engine: string;
  days: number;
};

export type Article = {
  id: number;
  blogId: number;
  title: string;
  link: string;
  pubDate: string;
  contentSnippet: string;
  categories: string[];
  blogName?: string;
  blogAuthor?: string;
};

export function useBlogs() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/blogs")
      .then(r => r.json())
      .then(d => { setBlogs(d); setLoading(false); })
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
      .then(r => r.json())
      .then(d => { setArticles(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  return { articles, loading, refetch: fetchArticles };
}
