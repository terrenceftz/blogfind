import { useBlogs } from "../hooks";
import { Card, Button } from "../components/ui";
import { Link } from "react-router-dom";
import { Map } from "lucide-react";
import { motion } from "motion/react";

export default function Islands() {
  const { blogs, loading } = useBlogs();

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-island-dark flex items-center gap-3">
            全部岛屿
          </h1>
          <p className="text-island-ink/80 mt-2 font-medium">这里记录了所有成功连接的独立博客站点。</p>
        </div>
        <div className="bg-white/80 px-4 py-2 rounded-full border-2 border-island-stroke font-bold text-sm text-island-dark shrink-0 self-start md:self-auto">
          已探明岛屿: {blogs.length} 座
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-[#4A7558] font-bold">正在绘制海图...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog, i) => (
            <motion.div
              key={blog.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="h-full"
            >
              <Card className="bg-white hover:bg-white group transition-transform hover:-translate-y-2 h-full flex flex-col p-6">
                <div className="flex justify-between items-start mb-4 gap-2">
                  <div className="w-12 h-12 shrink-0 bg-island-bg rounded-full border-2 border-island-stroke flex items-center justify-center font-black text-xl text-island-dark shadow-hard-sm overflow-hidden">
                    {blog.avatar?.startsWith("http") ? (
                      <img src={blog.avatar} alt={blog.name} className="w-full h-full object-cover" />
                    ) : (
                      blog.author[0]?.toUpperCase()
                    )}
                  </div>
                  <span className="bg-island-bg text-white text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-tighter shrink-0">
                    登岛 {blog.days} 天
                  </span>
                </div>
                
                <h3 className="text-xl font-black text-island-dark mb-2 group-hover:text-island-blue transition-colors leading-tight">
                  {blog.name}
                </h3>
                
                <p className="text-sm text-island-ink/70 font-medium mb-6 line-clamp-2 flex-1">
                  {blog.intro}
                </p>

                <div className="flex items-center justify-between pt-4 border-t-2 border-dashed border-island-stroke/30">
                  <span className="text-xs font-bold text-island-stroke">👤 {blog.author}</span>
                  <Link to={`/island/${blog.id}`}>
                    <Button variant="secondary" className="px-4 py-2 text-xs">
                       <Map size={14} /> 登岛档案
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          ))}

          {blogs.length === 0 && (
            <div className="col-span-full py-20 text-center text-[#4A7558] bg-white/50 rounded-3xl border-2 border-dashed border-island-stroke">
               <p>还没有小岛入驻哦。</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
