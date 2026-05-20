import { useState } from "react";
import { useArticles, trackView } from "../hooks";
import { Card, Button } from "../components/ui";
import { formatDate } from "../utils";
import { ExternalLink, Rss, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

const PAGE_SIZE = 20;

export default function Feeds() {
  const { articles, loading } = useArticles();
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  const paged = articles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-island-dark flex items-center gap-3">
            <span className="bg-[#81C7D4] p-2 rounded-xl shadow-hard-sm border-2 border-island-stroke text-white">📡</span>
            全部航线
          </h1>
          <p className="text-island-ink/80 mt-2 font-medium">
            来自所有群岛的最新日志聚合，共 {articles.length} 篇，第 {page}/{totalPages} 页
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-[#4A7558] font-bold">正在接收信号...</div>
      ) : (
        <>
          <div className="space-y-6">
            {paged.map((article, i) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: (i % PAGE_SIZE) * 0.03 }}
              >
                <Card className="bg-white hover:bg-island-yellow transition-colors flex flex-col md:flex-row gap-6 items-start md:items-center">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-[10px] text-white bg-island-stroke px-2 py-1 rounded-md font-bold uppercase shadow-sm">
                        {article.categories?.[0] || "漫游"}
                      </span>
                      <span className="text-xs font-bold text-island-stroke italic flex items-center gap-1">
                         <Rss size={12} /> {formatDate(article.pubDate)}
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-island-dark mb-2">{article.title}</h3>
                    <div className="flex items-center gap-2 mb-3">
                       <span className="text-sm font-bold text-island-dark underline decoration-2 decoration-island-bg underline-offset-4 pointer-events-none">
                         {article.blogName}
                       </span>
                    </div>
                    <p className="text-sm text-island-ink/80 leading-relaxed line-clamp-2">
                      {article.contentSnippet}
                    </p>
                  </div>
                  <div className="shrink-0 w-full md:w-auto text-right">
                    <a href={article.link} target="_blank" rel="noreferrer" onClick={() => trackView(article.id)}>
                      <Button variant="secondary" className="w-full md:w-auto group border-island-stroke">
                        登岛阅读 <ExternalLink size={16} className="group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </a>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <Button variant="secondary" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>
                <ChevronLeft size={16} /> 上一页
              </Button>
              <span className="text-sm font-bold text-island-stroke">
                {page} / {totalPages}
              </span>
              <Button variant="secondary" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
                下一页 <ChevronRight size={16} />
              </Button>
            </div>
          )}
        </>
      )}

      {!loading && articles.length === 0 && (
         <div className="py-20 text-center text-[#4A7558] bg-white/50 rounded-3xl border-2 border-dashed border-island-stroke">
           <p>暂无任何接收到的文章。</p>
         </div>
      )}
    </div>
  );
}
