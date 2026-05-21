import { useArticles, useBlogs, trackView } from "../hooks";
import { Card, Button } from "../components/ui";
import { formatDate } from "../utils";
import { RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";

function HotSlider({ articles }: { articles: any[] }) {
  const [idx, setIdx] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (articles.length <= 1) return;
    const t = setInterval(() => {
      setLeaving(true);
      setTimeout(() => { setIdx((i) => (i + 1) % articles.length); setLeaving(false); }, 400);
    }, 4000);
    return () => clearInterval(t);
  }, [articles.length]);

  const a = articles[idx];

  return (
    <section>
      <h2 className="font-display text-2xl font-black mb-4 flex items-center gap-2 text-island-dark">
         <span className="text-2xl pt-1">🔥</span> 最热访问
      </h2>
      <a href={a.link} target="_blank" rel="noreferrer" onClick={() => trackView(a.id)}
         className="block bg-white/40 rounded-2xl border-2 border-dashed border-island-stroke overflow-hidden">
        <div className="relative h-10 overflow-hidden">
          <div className={`flex items-center h-10 px-4 gap-3 transition-all duration-400 ${leaving ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"}`}>
            <span className="text-xs font-black text-orange-500 w-5 shrink-0">#{idx + 1}</span>
            <span className="text-sm font-bold text-island-dark truncate flex-1">{a.title}</span>
            <span className="text-[10px] text-island-stroke/60 shrink-0">— {a.blogName}</span>
            <span className="text-[10px] text-island-ink/50 shrink-0">👁️ {a.views || 0}</span>
          </div>
        </div>
      </a>
    </section>
  );
}

export default function Home() {
  const { articles, loading, refetch } = useArticles();
  const { blogs } = useBlogs();
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCat, setActiveCat] = useState("全部生态");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [displayCount, setDisplayCount] = useState(12);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d))
      .catch(() => {});
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 800); // UI feel
  };

  const filtered = activeCat === "全部生态"
    ? articles
    : articles.filter(a => a.categories?.includes(activeCat));

  const displayed = filtered.slice(0, Math.min(displayCount, 60));
  const hasMore = displayCount < Math.min(filtered.length, 60);

  const randomBlogs = useMemo(() => {
    return [...blogs].sort(() => 0.5 - Math.random()).slice(0, 10);
  }, [blogs]);

  const featuredArticles = useMemo(() => {
    // Note: TypeScript might complain if `featured` isn't clearly typed in Article, 
    // but the mock has `featured` added to the articles, we can handle it safely.
    return [...articles].filter((a) => a.featured).slice(0, 3);
  }, [articles]);

  const hotArticles = useMemo(() => {
    return [...articles].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);
  }, [articles]);

  return (
    <div className="flex flex-col gap-10">

      {/* Categories & Refresh */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-sm p-4 rounded-[32px] border-2 border-island-stroke shadow-sm px-6">
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="text-sm font-bold uppercase tracking-widest text-island-stroke shrink-0 mr-3">🔍 探索</span>
          <button onClick={() => { setActiveCat("全部生态"); setDisplayCount(12); }}
            className={`px-4 py-2 shrink-0 rounded-xl transition-colors font-bold text-sm border-2 ${activeCat === "全部生态" ? 'bg-island-bg/30 border-dashed border-island-stroke text-island-dark' : 'bg-white/50 border-transparent text-island-ink/70 hover:border-island-stroke/30'}`}>全部生态</button>
          {categories.map((cat: string) => (
             <button
              key={cat}
              onClick={() => { setActiveCat(cat); setDisplayCount(12); }}
              className={`px-4 py-2 shrink-0 rounded-xl transition-colors font-bold text-sm border-2 ${
                activeCat === cat
                ? 'bg-island-bg/30 border-dashed border-island-stroke text-island-dark'
                : 'bg-white/50 border-transparent text-island-ink/70 hover:border-island-stroke/30'
              }`}
             >
               {cat}
             </button>
          ))}
        </div>
        <button 
          onClick={handleRefresh}
          className="shrink-0 flex items-center justify-center gap-2 text-island-stroke font-bold px-5 py-2 rounded-xl hover:bg-island-stroke hover:text-white border-2 border-island-stroke transition-colors disabled:opacity-50 text-sm"
          disabled={isRefreshing}
        >
          <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
          {isRefreshing ? '观测中...' : '观测最新信号'}
        </button>
      </section>

      {/* Hot Section - horizontal scroll marquee */}
      {hotArticles.length > 0 && (
        <HotSlider articles={hotArticles} />
      )}

      {/* Featured Section */}
      {featuredArticles.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-black mb-4 flex items-center gap-2 text-island-dark">
             <span className="text-2xl">🍾</span> 发现漂流瓶
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredArticles.map((article, i) => (
              <motion.div key={article.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <a href={article.link} target="_blank" rel="noreferrer" onClick={() => trackView(article.id)} className="block h-full group">
                  <Card className="h-full bg-white hover:bg-island-yellow transition-colors border-dashed p-5 flex flex-col">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[10px] text-white bg-island-stroke px-2 py-1 rounded-md font-bold uppercase shadow-sm">
                        {article.categories?.[0] || "漂流瓶"}
                      </span>
                      <span className="text-[10px] text-island-stroke/60 ml-auto font-medium">{formatDate(article.pubDate)}</span>
                    </div>
                    <h3 className="font-black text-island-dark text-sm leading-snug group-hover:text-island-stroke transition-colors line-clamp-2 mb-3 flex-1">
                      {article.title}
                    </h3>
                    <div className="flex items-center justify-between text-[10px] font-bold text-island-stroke/70 pt-3 border-t border-dashed border-island-stroke/30">
                      <span>{article.blogName}</span>
                      <span>👁️ {article.views || 0}</span>
                    </div>
                  </Card>
                </a>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Latest Section */}
      <section>
        <h2 className="font-display text-2xl font-black mb-4 flex items-center gap-2 text-island-dark">
           <span className="text-2xl">🌊</span> 最新动态
        </h2>
        {loading ? (
          <div className="py-20 text-center text-[#4A7558] flex flex-col items-center">
            <RefreshCw size={32} className="animate-spin mb-4 text-island-stroke" />
            <p>正在接收来自群岛的电波信号...</p>
          </div>
        ) : (
          <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            initial="hidden" animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}>
            {displayed.map((article) => (
                <motion.div
                  key={article.id}
                  variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }}
                  className="h-full"
                >
                  <Card className="h-full flex flex-col relative overflow-hidden group p-5 bg-white hover:bg-island-yellow transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-[10px] text-white bg-island-stroke px-2 py-1 rounded-md font-bold uppercase shadow-sm">
                        {article.categories?.[0] || "漫游"}
                      </span>
                      <span className="text-[10px] text-island-stroke/60 font-medium">
                         {formatDate(article.pubDate)}
                      </span>
                    </div>

                    <h3 className="text-base font-black leading-snug mb-2 text-island-dark group-hover:text-island-stroke transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                    
                    <p className="text-sm leading-relaxed text-island-ink/80 line-clamp-3 mb-6 flex-1">
                      {article.contentSnippet}
                    </p>

                    <div className="mt-auto flex justify-between items-center border-t-2 border-island-stroke/20 pt-4">
                       <div className="font-bold text-sm text-island-dark truncate pr-2 max-w-[60%]">
                         {article.blogName}
                       </div>
                       <div className="flex items-center gap-3">
                         <a href={article.link} target="_blank" rel="noreferrer" onClick={() => trackView(article.id)}>
                           <Button variant="secondary" className="px-4 py-2 shadow-none hover:bg-island-yellow border-island-stroke text-xs">
                             阅读
                           </Button>
                         </a>
                         <Link to={`/island/${article.blogId}`} className="text-xl hover:scale-110 transition-transform" title="查看小岛">
                           🐚
                         </Link>
                       </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
              
              {displayed.length === 0 && (
                <div className="col-span-full py-20 text-center text-[#4A7558] bg-white/50 rounded-3xl border-2 border-dashed border-island-stroke">
                   <span className="text-4xl block mb-3">🪹</span>
                   <p className="text-base font-bold">这片生态区似乎很安静呢...</p>
                </div>
              )}
            </motion.div>
          )}
          {hasMore && (
            <div className="text-center mt-6">
              <button onClick={() => setDisplayCount(c => Math.min(c + 12, 60))}
                className="px-6 py-3 bg-island-yellow rounded-2xl border-2 border-island-stroke shadow-hard-sm font-black text-island-dark text-sm hover:bg-[#ffefc2] transition-colors">
                加载更多 ({Math.min(filtered.length, 60) - displayCount} 篇)
              </button>
            </div>
          )}
      </section>

      {/* Bottom: Random Dwellers */}
      <section className="bg-[#f0ece1]/50 p-6 rounded-[32px] border-2 border-dashed border-island-stroke shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-widest text-island-stroke mb-4">👥 随机串门</h3>
        <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
          {randomBlogs.map(blog => (
            <Link to={`/island/${blog.id}`} key={blog.id} className="snap-start shrink-0 w-56 flex items-center gap-3 bg-white p-3 rounded-[20px] hover:-translate-y-1 hover:shadow-hard-sm border-2 border-island-stroke transition-all group">
              <div className="w-12 h-12 shrink-0 bg-island-yellow rounded-xl flex items-center justify-center text-island-dark font-black text-xl border-2 border-island-stroke shadow-sm group-hover:rotate-[10deg] transition-transform overflow-hidden">
                 {blog.avatar?.startsWith("http") ? (
                   <img src={blog.avatar} alt={blog.name} className="w-full h-full object-cover" />
                 ) : (
                   blog.author[0]?.toUpperCase()
                 )}
              </div>
              <div className="overflow-hidden">
                <h4 className="font-bold text-island-dark text-sm truncate group-hover:text-island-blue">{blog.name}</h4>
                <p className="text-xs text-island-ink/70 font-mono truncate font-medium">{blog.author}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
