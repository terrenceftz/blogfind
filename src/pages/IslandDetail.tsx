import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useArticles, trackView, type Blog } from "../hooks";
import { Card, Button } from "../components/ui";
import { formatDate } from "../utils";
import { Anchor, CalendarDays, Code, Compass, ExternalLink } from "lucide-react";
import { motion } from "motion/react";

export default function IslandDetail() {
  const { id } = useParams();
  const [blog, setBlog] = useState<(Blog & { error?: string }) | null>(null);
  const [loading, setLoading] = useState(true);
  const { articles } = useArticles();

  useEffect(() => {
    fetch(`/api/blogs/${id}`)
      .then(r => r.json())
      .then(d => { setBlog(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="text-center py-20 text-island-muted">登陆中...</div>;
  }

  if (!blog || blog.error) {
    return (
      <div className="text-center py-20 text-island-muted text-xl font-bold">
        似乎迷失在迷雾之海... 未找到该岛屿。
      </div>
    );
  }

  const blogArticles = articles.filter(a => a.blogId === blog.id);

  return (
    <div>
      {/* Namecard */}
      <Card className="mb-12 bg-white pb-0 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-48 h-48 bg-island-yellow/20 rounded-bl-full -z-10" />
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start pb-8">
          <div className="w-32 h-32 bg-island-yellow rounded-[2rem] rotate-3 shadow-hard-md border-4 border-island-stroke flex items-center justify-center shrink-0 overflow-hidden">
             {blog.avatar?.startsWith("http") ? (
               <img src={blog.avatar} alt={blog.name} className="w-full h-full object-cover" />
             ) : (
               <span className="text-5xl text-island-dark font-black uppercase">{blog.author[0]}</span>
             )}
          </div>
          
          <div className="text-center md:text-left flex-1">
            <h1 className="font-display text-4xl font-black text-island-dark mb-2">{blog.name}</h1>
            <p className="text-island-ink/80 font-medium mb-6">{blog.intro}</p>
            
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold font-mono justify-center md:justify-start text-island-dark">
              <span className="flex items-center gap-1.5 bg-island-yellow px-4 py-2 rounded-2xl border-2 border-island-stroke shadow-hard-sm">
                <CalendarDays size={14} />
                登岛 {blog.days} 天
              </span>
              <span className="flex items-center gap-1.5 bg-white px-4 py-2 rounded-2xl border-2 border-island-stroke shadow-hard-sm text-xs">
                <CalendarDays size={14} />
                加入于 {new Date(blog.joinedAt).toLocaleDateString("zh-CN")}
              </span>
              <span className="flex items-center gap-1.5 bg-[#81C7D4] text-white px-4 py-2 rounded-2xl border-2 border-island-stroke shadow-hard-sm">
                <Code size={14} />
                {blog.engine}
              </span>
              <span className="flex items-center gap-1.5 bg-white px-4 py-2 rounded-2xl border-2 border-island-stroke shadow-hard-sm">
                <Anchor size={14} className="text-orange-400" />
                {blog.author}
              </span>
            </div>
          </div>
          
          <div className="shrink-0 flex items-center md:items-start pt-2">
             <a href={blog.url} target="_blank" rel="noreferrer">
               <Button className="px-8 shadow-hard-sm hover:!bg-[#ffefc2]">
                  <Compass size={18} /> 乘船前往
               </Button>
             </a>
          </div>
        </div>
        
        {/* Decorative Wave border at bottom of card */}
        <div className="h-4 w-[110%] -ml-[5%] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMCIgaGVpZ2h0PSIxMCI+PHBhdGggZD0iTTAgNWgxNXY1SDB6TTE1IDBIMzB2NUgxNXoiIGZpbGw9IiNmOWU1YTciIGZpbGwtb3BhY2l0eT0iMSIvPjwvc3ZnPg==')] bg-repeat-x mt-auto border-t-2 border-island-stroke"></div>
      </Card>

      {/* Time Machine */}
      <h2 className="font-display text-2xl font-black flex items-center gap-3 mb-8 text-island-dark">
        <span className="text-3xl">🕰️</span>
        时光机 <span className="font-sans text-sm font-bold text-island-stroke">(RSS 归档)</span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        {/* Timeline decorative line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-island-stroke -translate-x-1/2 hidden md:block rounded-full"></div>
        
        {blogArticles.length === 0 && (
           <p className="col-span-full py-10 text-center text-island-stroke bg-white/40 rounded-3xl border-2 border-dashed border-island-stroke font-bold">
             信号微弱，暂未捕捉到岛上的日志。
           </p>
        )}

        {blogArticles.map((article, i) => (
          <motion.div 
            key={article.id}
            className={`md:col-span-1 ${i % 2 === 0 ? 'md:pr-8' : 'md:pl-8 md:mt-24'}`}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
          >
            <div className="relative group">
              <div className="absolute top-8 w-6 h-6 rounded-full bg-island-yellow border-4 border-white shadow-hard-sm z-10 hidden md:block" 
                   style={{ [i % 2 === 0 ? 'right' : 'left']: '-42px' }}
              />
              <a href={article.link} target="_blank" rel="noreferrer" onClick={() => trackView(article.id)} className="block">
                <Card className="bg-white hover:bg-[#F9E5A7] transition-colors relative overflow-hidden group-hover:-translate-y-2 group-hover:rotate-1">
                  <div className="text-island-stroke text-[10px] font-black italic uppercase tracking-widest mb-3 flex items-center gap-1.5 font-mono">
                    {formatDate(article.pubDate)}
                  </div>
                  <h3 className="text-xl font-black mb-3 leading-snug group-hover:text-island-blue transition-colors text-island-dark">
                    {article.title}
                  </h3>
                  <p className="text-island-ink/80 text-sm leading-relaxed mb-4 line-clamp-3 font-medium">
                    {article.contentSnippet}
                  </p>
                  <div className="flex justify-end text-island-blue opacity-0 group-hover:opacity-100 transition-opacity">
                    <ExternalLink size={20} className="stroke-[3px]" />
                  </div>
                </Card>
              </a>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
