import { useState } from "react";
import { Card, Button } from "../components/ui";
import { type Blog } from "../hooks";
import { Search } from "lucide-react";

export default function Status() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/status?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data);
    } catch (e) {
      console.error(e);
      setResults([]);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-10">
      <div className="text-center mb-10">
        <div className="w-20 h-20 bg-island-bg rounded-[2rem] border-4 border-island-stroke shadow-hard-md mx-auto flex items-center justify-center text-4xl mb-6">
          🔍
        </div>
        <h1 className="text-4xl font-black text-island-dark mb-4">入驻进度查询</h1>
        <p className="text-island-ink/80 font-medium max-w-md mx-auto">
          输入您的岛屿名称、或域名 URL 即可查询审核进度。
        </p>
      </div>

      <div className="flex gap-3 mb-10 relative z-10">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder="例如：向日葵的夏天 或 sunflower.moe"
          className="flex-1 bg-white/95 backdrop-blur-sm shadow-hard-md border-2 border-island-stroke rounded-2xl px-5 py-4 outline-none text-island-dark font-bold placeholder:text-island-stroke/50 focus:shadow-hard-lg transition-all"
        />
        <Button onClick={handleSearch} disabled={loading} className="px-8 shadow-hard-md">
          <Search size={20} /> 查询
        </Button>
      </div>

      {loading && <div className="text-center text-island-stroke font-bold">查询中...</div>}

      {!loading && searched && (
        <div className="space-y-4">
          {results.length === 0 ? (
            <div className="text-center py-10 text-island-stroke bg-white/40 rounded-3xl border-2 border-dashed border-island-stroke font-bold">
               未找到匹配的岛屿申请记录。
            </div>
          ) : (
            results.map((r, i) => (
              <Card key={i} className="bg-white flex flex-row items-center justify-between p-6">
                <div>
                  <h3 className="text-xl font-black text-island-dark mb-1">{r.name}</h3>
                  <p className="text-xs text-island-stroke font-mono font-bold">{r.url}</p>
                </div>
                <div>
                  <span className={`px-4 py-2 rounded-xl text-xs font-bold border-2 shadow-hard-sm ${
                    r.status === 'approved' ? 'bg-[#87CD9B] border-island-stroke text-island-dark' :
                    r.status === 'pending' ? 'bg-[#F9E5A7] border-island-stroke text-island-dark' :
                    'bg-red-300 border-red-800 text-red-900'
                  }`}>
                    {r.status === 'approved' ? '✅ 已批准' : r.status === 'pending' ? '⏳ 审核中' : '❌ 未通过'}
                  </span>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
