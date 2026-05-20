import { useState, useEffect, FormEvent } from "react";
import { Card, Button } from "../components/ui";

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchBlogs = async (currentToken: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blogs", {
        headers: { "Authorization": `Bearer ${currentToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBlogs(data);
      } else {
         setLoggedIn(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success) {
        setToken(data.token);
        setLoggedIn(true);
        fetchBlogs(data.token);
      } else {
        alert(data.error);
      }
    } catch (e) {
      alert("Login error");
    }
  };

  const handleStatusUpdate = async (id: number, status: string) => {
    try {
      const res = await fetch(`/api/admin/blogs/${id}/status`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchBlogs(token);
      }
    } catch (e) {
      alert("Error updating status");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this blog?")) return;
    try {
      const res = await fetch(`/api/admin/blogs/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) fetchBlogs(token);
    } catch (e) {
      alert("Error deleting blog");
    }
  };

  const EditModal = ({ blog, onClose }: { blog: any, onClose: () => void }) => {
    const [formData, setFormData] = useState({ ...blog });
    const handleSave = async () => {
      try {
        const res = await fetch(`/api/admin/blogs/${blog.id}`, {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}` 
          },
          body: JSON.stringify(formData)
        });
        if (res.ok) {
          fetchBlogs(token);
          onClose();
        }
      } catch (e) {
         alert("Error saving blog");
      }
    };
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <Card className="bg-white w-full max-w-md max-h-[90vh] overflow-auto">
          <h2 className="text-xl font-bold mb-4">编辑岛屿信息</h2>
          <div className="space-y-4">
            <input className="w-full border-2 border-island-stroke rounded px-3 py-2" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="名称" />
            <input className="w-full border-2 border-island-stroke rounded px-3 py-2" value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} placeholder="作者" />
            <input className="w-full border-2 border-island-stroke rounded px-3 py-2" value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} placeholder="URL" />
            <input className="w-full border-2 border-island-stroke rounded px-3 py-2" value={formData.feed} onChange={e => setFormData({...formData, feed: e.target.value})} placeholder="Feed" />
            <textarea className="w-full border-2 border-island-stroke rounded px-3 py-2" value={formData.intro} onChange={e => setFormData({...formData, intro: e.target.value})} placeholder="简介" />
          </div>
          <div className="flex gap-2 mt-6">
            <Button onClick={handleSave} className="flex-1 py-2 text-sm shadow-sm">保存</Button>
            <Button variant="secondary" onClick={onClose} className="flex-1 py-2 text-sm">取消</Button>
          </div>
        </Card>
      </div>
    );
  };

  const [editingBlog, setEditingBlog] = useState<any>(null);

  if (!loggedIn) {
    return (
      <div className="max-w-md mx-auto py-20 relative z-10">
        <Card className="bg-white/95 backdrop-blur-sm shadow-hard-lg">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-island-dark mb-2">👑 村长室密码</h1>
            <p className="text-sm font-medium text-island-stroke">仅限管理人员访问</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="text" 
              placeholder="Username" 
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full bg-island-bg/10 border-2 border-island-stroke px-5 py-3 rounded-2xl outline-none font-bold text-island-dark focus:bg-white"
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-island-bg/10 border-2 border-island-stroke px-5 py-3 rounded-2xl outline-none font-bold text-island-dark focus:bg-white"
            />
            <Button type="submit" className="w-full mt-4 py-4 text-xl shadow-hard-md">进入</Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-island-dark flex items-center gap-3">
            <span className="bg-[#81C7D4] p-2 rounded-xl shadow-hard-sm border-2 border-island-stroke text-white">👑</span>
            待审批的岛屿
          </h1>
          <p className="text-island-ink/80 mt-2 font-medium">这里可以查看所有申请并进行批准或驳回操作。</p>
        </div>
        <Button variant="secondary" onClick={() => fetchBlogs(token)}>刷新</Button>
      </div>

      {loading ? (
         <div className="py-20 text-center text-island-stroke font-bold">加载中...</div>
      ) : (
        <div className="space-y-4">
          {blogs.filter(b => b.status === 'pending').map(blog => (
            <Card key={blog.id} className="bg-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-6">
              <div className="space-y-1 w-full md:w-3/4">
                <div className="flex items-center gap-2">
                  <span className="bg-island-yellow text-island-dark text-[10px] font-bold px-2 py-0.5 rounded-md border border-island-stroke shadow-sm">
                     {blog.status.toUpperCase()}
                  </span>
                  <h3 className="text-xl font-black text-island-dark">{blog.name}</h3>
                </div>
                <p className="text-sm font-bold text-island-stroke">👤 {blog.author}  |  🌐 {blog.url}</p>
                <p className="text-xs text-island-ink bg-island-bg/10 p-2 rounded-lg border border-island-stroke/20 font-mono break-all">
                  📡 {blog.feed}
                </p>
                <p className="text-sm font-medium text-island-ink pt-2">{blog.intro}</p>
              </div>
              <div className="flex gap-2 w-full md:w-auto shrink-0">
                <Button onClick={() => handleStatusUpdate(blog.id, 'approved')} className="flex-1 px-4 py-2 bg-[#87CD9B] border-island-stroke flex items-center justify-center text-sm shadow-hard-sm">
                  ✅ 批准
                </Button>
                <Button onClick={() => handleStatusUpdate(blog.id, 'rejected')} variant="secondary" className="flex-1 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-900 border-red-300 flex items-center justify-center text-sm shadow-sm hover:shadow-sm">
                  ❌ 驳回
                </Button>
                <Button onClick={() => setEditingBlog(blog)} variant="secondary" className="px-4 py-2 text-sm shadow-sm hover:shadow-sm bg-gray-100 border-gray-300">
                  编辑
                </Button>
                <Button onClick={() => handleDelete(blog.id)} variant="secondary" className="px-4 py-2 text-sm shadow-sm hover:shadow-sm bg-red-50 text-red-600 border-red-200">
                  删除
                </Button>
              </div>
            </Card>
          ))}
          {blogs.filter(b => b.status === 'pending').length === 0 && (
            <div className="py-20 text-center text-[#4A7558] bg-white/50 rounded-3xl border-2 border-dashed border-island-stroke font-bold">
              目前没有待处理的岛屿申请。
            </div>
          )}

          <h2 className="text-xl font-black text-island-dark mt-10 mb-4 pt-4 border-t-2 border-island-stroke border-dashed">
            已加入的岛屿
          </h2>
          <div className="space-y-4 opacity-70 hover:opacity-100 transition-opacity">
            {blogs.filter(b => b.status === 'approved').map(blog => (
              <Card key={blog.id} className="bg-white/50 flex flex-col md:flex-row items-center justify-between p-4 shadow-none">
                <div>
                  <h3 className="text-lg font-black text-island-dark">{blog.name}</h3>
                  <p className="text-xs font-bold text-island-stroke">{blog.url}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-xs font-bold bg-island-bg px-3 py-1 rounded-full border border-island-stroke mr-2">已批准</div>
                  <Button onClick={() => setEditingBlog(blog)} variant="secondary" className="px-3 py-1 text-xs shadow-none border-island-stroke">编辑</Button>
                  <Button onClick={() => handleDelete(blog.id)} variant="secondary" className="px-3 py-1 text-xs shadow-none border-red-300 text-red-600 bg-red-50 hover:bg-red-100">删除</Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
      
      {editingBlog && <EditModal blog={editingBlog} onClose={() => setEditingBlog(null)} />}
    </div>
  );
}
