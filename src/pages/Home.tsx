import { useArticles, useBlogs } from "../hooks";
import { Card, Button } from "../components/ui";
import { cn, formatDate } from "../utils";
import { ExternalLink, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useMemo } from "react";
import { motion } from "motion/react";

const CATEGORIES = ["全部生态", "技术深海", "生活旷野", "文学森林", "艺术沙滩"];

export default function Home() {
  const { articles, loading, refetch } = useArticles();
  const { blogs } = useBlogs();
  const [activeCat, setActiveCat] = useState("全部生态");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 800); // UI feel
  };

  const filtered = activeCat === "全部生态" 
    ? articles 
    : articles.filter(a => a.categories?.includes(activeCat));

  const randomBlogs = useMemo(() => {
    return [...blogs].sort(() => 0.5 - Math.random()).slice(0, 10);
  }, [blogs]);

  const featuredArticles = useMemo(() => {
    // Note: TypeScript might complain if `featured` isn't clearly typed in Article, 
    // but the mock has `featured` added to the articles, we can handle it safely.
    return [...articles].filter((a: any) => a.featured).slice(0, 3);
  }, [articles]);

  const hotArticles = useMemo(() => {
    return [...articles].sort((a: any, b: any) => (b.views || 0) - (a.views || 0)).slice(0, 5);
  }, [articles]);

  return (
    <div className="flex flex-col gap-10">
      
      {/* Top Section: Random Dwellers */}
      <section className="bg-[#f0ece1]/50 p-6 rounded-[32px] border-2 border-dashed border-island-stroke shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-widest text-island-stroke mb-4">👥 随机串门</h3>
        <div className="flex gap-4 overflow-x-auto pb-2 snap-x">
          {randomBlogs.map(blog => (
            <Link to={`/island/${blog.id}`} key={blog.id} className="snap-start shrink-0 w-56 flex items-center gap-3 bg-white p-3 rounded-[20px] hover:-translate-y-1 hover:shadow-hard-sm border-2 border-island-stroke transition-all group">
              <div className="w-12 h-12 shrink-0 bg-island-yellow rounded-xl flex items-center justify-center text-island-dark font-black text-xl border-2 border-island-stroke shadow-sm group-hover:rotate-[10deg] transition-transform">
                 {blog.author[0]?.toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <h4 className="font-bold text-island-dark text-sm truncate group-hover:text-island-blue">{blog.name}</h4>
                <p className="text-xs text-island-ink/70 font-mono truncate font-medium">{blog.author}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Categories & Refresh */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-sm p-4 rounded-[32px] border-2 border-island-stroke shadow-sm px-6">
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="text-sm font-bold uppercase tracking-widest text-island-stroke shrink-0 mr-3">🔍 探索</span>
          {CATEGORIES.map(cat => (
             <button
              key={cat}
              onClick={() => setActiveCat(cat)}
              className={`px-4 py-2 shrink-0 rounded-xl transition-colors border font-bold text-sm ${
                activeCat === cat 
                ? 'bg-island-bg/20 border-dashed border-island-stroke text-island-dark' 
                : 'hover:bg-white border-transparent text-island-ink/70'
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

      {/* Featured Section */}
      {featuredArticles.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-black mb-4 flex items-center gap-2 text-island-dark">
             <span className="text-2xl">🌟</span> 精选漂流瓶
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
             {featuredArticles.map((article: any, i) => (
               <motion.div key={article.id} className={i === 0 ? "xl:col-span-2" : ""} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }}>
                 <a href={article.link} target="_blank" rel="noreferrer" className="block h-full">
                   <Card className="h-full bg-white hover:bg-island-yellow transition-colors border-dashed p-6 group flex flex-col">
                     <span className="bg-island-stroke w-fit text-white text-[10px] font-bold px-2 py-1 rounded-md mb-3">精选内容</span>
                     <h3 className="font-black text-island-dark text-xl leading-snug group-hover:text-island-blue transition-colors flex-1 mb-2">{article.title}</h3>
                     <p className="text-sm text-island-ink/80 mt-2 font-mono flex items-center justify-between font-bold">
                       <span>{article.blogName}</span>
                       <span>👁️ {article.views || 0}</span>
                     </p>
                   </Card>
                 </a>
               </motion.div>
             ))}
          </div>
        </section>
      )}

      {/* Latest & Hot Layout using Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Latest */}
        <div className="xl:col-span-8 flex flex-col h-full">
          <h2 className="font-display text-2xl font-black mb-4 flex items-center gap-2 text-island-dark">
             <span className="text-2xl">🌊</span> 最新动态
          </h2>
          {loading ? (
            <div className="py-20 text-center text-[#4A7558] flex flex-col items-center">
              <RefreshCw size={32} className="animate-spin mb-4 text-island-stroke" />
              <p>正在接收来自群岛的电波信号...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((article, i) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="h-full"
                >
                  <Card className={cn("h-full flex flex-col relative overflow-hidden group p-6", i % 2 === 0 ? "bg-[#f2efe6]" : "bg-white")}>
                    <div className="flex items-start justify-between mb-4">
                      <span className={cn(
                        "text-white text-xs font-bold px-3 py-1 rounded-md uppercase tracking-tighter shadow-sm",
                        i % 2 === 0 ? "bg-island-stroke" : "bg-island-bg text-island-dark"
                      )}>
                        {article.categories?.[0] || "漫游"}
                      </span>
                      <span className="text-xs opacity-60 font-bold italic">
                         {formatDate(article.pubDate)}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-black leading-tight mb-3 text-island-dark group-hover:text-island-blue transition-colors">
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
                         <a href={article.link} target="_blank" rel="noreferrer">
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
              
              {filtered.length === 0 && (
                <div className="col-span-full py-20 text-center text-[#4A7558] bg-white/50 rounded-3xl border-2 border-dashed border-island-stroke">
                   <span className="text-4xl block mb-3">🪹</span>
                   <p className="text-base font-bold">这片生态区似乎很安静呢...</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Hot */}
        <div className="xl:col-span-4">
          <h2 className="font-display text-2xl font-black mb-4 flex items-center gap-2 text-island-dark">
             <span className="text-2xl pt-1">🔥</span> 最热访问
          </h2>
          <div className="bg-white p-6 rounded-[32px] border-2 border-island-stroke shadow-hard-sm space-y-5">
             {hotArticles.map((article: any, i) => (
               <a href={article.link} target="_blank" rel="noreferrer" key={article.id} className="group block border-b-2 border-dashed border-island-stroke/20 pb-5 last:border-0 last:pb-0">
                  <div className="text-xs font-bold text-island-stroke mb-2 flex justify-between items-center bg-[#f0ece1]/50 p-2 rounded-xl px-3">
                     <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-island-yellow border border-island-stroke"></span>{article.blogName}</span>
                     <span className="text-island-ink/60 font-mono">👁️ {article.views || 0}</span>
                  </div>
                  <h4 className="font-black text-island-dark text-base group-hover:text-island-blue leading-snug">
                    {i < 3 ? <span className="text-orange-500 mr-1 italic">#{i + 1}</span> : <span className="text-island-stroke mr-1 italic">#{i + 1}</span>}
                    {article.title}
                  </h4>
               </a>
             ))}
             {hotArticles.length === 0 && (
               <div className="text-center text-island-stroke text-sm py-4 font-bold">暂无数据</div>
             )}
          </div>
        </div>

      </section>
    </div>
  );
}
