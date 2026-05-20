import { useState, useEffect, FormEvent } from "react";
import { Card, Button } from "../components/ui";
import { Map } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

export default function Apply() {
  const [formData, setFormData] = useState({
    name: "",
    author: "",
    email: "",
    avatar: "",
    url: "",
    feed: "",
    intro: "",
    tags: [] as string[],
  });
  const [captcha, setCaptcha] = useState({ token: "", question: "" });
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const fetchCaptcha = () => {
    fetch("/api/captcha")
      .then((r) => r.json())
      .then((d) => { setCaptcha(d); setCaptchaAnswer(""); })
      .catch(() => {});
  };

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d))
      .catch(() => {});
    fetchCaptcha();
  }, []);

  const toggleTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          captchaToken: captcha.token,
          captchaAnswer: captchaAnswer,
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("success");
      } else {
         setStatus("error");
         setErrorMsg(data.error || "发生了未知错误");
      }
    } catch {
       setStatus("error");
       setErrorMsg("网络错误，信鸽迷路了！");
    }
  };

  if (status === "success") {
    return (
      <div className="max-w-xl mx-auto py-20 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="w-24 h-24 bg-[#87CD9B] rounded-full mx-auto flex items-center justify-center border-4 border-island-stroke shadow-hard-md mb-6">
            <span className="text-4xl">🎉</span>
          </div>
          <h2 className="text-3xl font-black text-island-dark mb-4">登岛申请已批准！</h2>
          <p className="text-island-ink/80 mb-8 leading-relaxed font-medium">
            欢迎来到博客群岛，您的岛屿记录已刻录在海图上。<br/>
            我们的观察员会定期乘坐热气球去您的岛上收集新的信件。
          </p>
          <Button onClick={() => navigate("/")}>
             <Map size={18} /> 返回全景地图
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
       <div className="mb-10 text-center">
         <div className="w-20 h-20 bg-island-yellow border-2 border-island-stroke shadow-hard-sm rounded-3xl mx-auto flex items-center justify-center text-4xl mb-6 rotate-3">
            ⚓️
         </div>
         <h1 className="text-4xl font-black text-island-dark mb-4">申请停泊新岛屿</h1>
         <p className="text-island-ink/80 text-sm max-w-sm mx-auto leading-relaxed font-medium">
            填写下方的信息，即可将你的独立博客接入群岛。<br/>
            村公所的系统会自动验证 RSS 航线的畅通性。
         </p>
       </div>

       <Card className="bg-white/95 backdrop-blur-sm shadow-hard-lg">
         <form onSubmit={handleSubmit} className="space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="space-y-2">
               <label className="text-xs font-bold uppercase tracking-widest text-island-stroke block">
                 🏷️ 岛屿名称
               </label>
               <input 
                 required
                 type="text" 
                 placeholder="例如：向日葵的夏天" 
                 value={formData.name}
                 onChange={e => setFormData({ ...formData, name: e.target.value })}
                 className="w-full bg-island-bg/10 border-2 border-island-stroke focus:bg-white focus:shadow-hard-sm px-5 py-3 rounded-2xl outline-none transition-all text-island-dark font-medium"
               />
             </div>
             
             <div className="space-y-2">
               <label className="text-xs font-bold uppercase tracking-widest text-island-stroke block">
                 👤 岛主昵称
               </label>
               <input 
                 required
                 type="text" 
                 placeholder="例如：Sunflower" 
                 value={formData.author}
                 onChange={e => setFormData({ ...formData, author: e.target.value })}
                 className="w-full bg-island-bg/10 border-2 border-island-stroke focus:bg-white focus:shadow-hard-sm px-5 py-3 rounded-2xl outline-none transition-all text-island-dark font-medium"
               />
             </div>
           </div>

           <div className="space-y-2">
             <label className="text-xs font-bold uppercase tracking-widest text-island-stroke block">
               📧 联络邮箱
             </label>
             <input
               required
               type="email"
               placeholder="you@example.com"
               value={formData.email}
               onChange={e => setFormData({ ...formData, email: e.target.value })}
               className="w-full bg-island-bg/10 border-2 border-island-stroke focus:bg-white focus:shadow-hard-sm px-5 py-3 rounded-2xl outline-none transition-all text-island-dark font-medium"
             />
           </div>

           <div className="space-y-2">
             <label className="text-xs font-bold uppercase tracking-widest text-island-stroke block">
               🌐 航线起锚点 (URL)
             </label>
             <input 
               required
               type="url" 
               placeholder="https://sunflower.moe" 
               value={formData.url}
               onChange={e => setFormData({ ...formData, url: e.target.value })}
               className="w-full bg-island-bg/10 border-2 border-island-stroke focus:bg-white focus:shadow-hard-sm px-5 py-3 rounded-2xl outline-none transition-all text-island-dark font-mono text-sm"
             />
           </div>

           <div className="space-y-2">
             <label className="text-xs font-bold uppercase tracking-widest text-island-stroke block">
               🖼️ 岛屿头像链接
             </label>
             <input
               type="url"
               placeholder="https://example.com/avatar.png（可选）"
               value={formData.avatar}
               onChange={e => setFormData({ ...formData, avatar: e.target.value })}
               className="w-full bg-island-bg/10 border-2 border-island-stroke focus:bg-white focus:shadow-hard-sm px-5 py-3 rounded-2xl outline-none transition-all text-island-dark font-mono text-sm"
             />
           </div>

           <div className="space-y-2 flex-1">
             <div className="flex justify-between items-center mb-2">
               <label className="text-xs font-bold uppercase tracking-widest text-island-stroke block">
                 📡 信鸽通道 (RSS Feed)
               </label>
               <span className="text-[10px] text-white bg-island-stroke px-2 py-0.5 rounded-md font-bold">/feed.xml</span>
             </div>
             <input 
               required
               type="url" 
               placeholder="https://sunflower.moe/atom.xml" 
               value={formData.feed}
               onChange={e => setFormData({ ...formData, feed: e.target.value })}
               className="w-full bg-island-bg/10 border-2 border-island-stroke focus:bg-white focus:shadow-hard-sm px-5 py-3 rounded-2xl outline-none transition-all text-island-dark font-mono text-sm"
             />
           </div>

           <div className="space-y-2">
             <label className="text-xs font-bold uppercase tracking-widest text-island-stroke block">🏷️ 岛屿分类（可多选）</label>
             <div className="flex flex-wrap gap-2">
               {categories.map((cat) => (
                 <button
                   key={cat}
                   type="button"
                   onClick={() => toggleTag(cat)}
                   className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition-colors ${
                     formData.tags.includes(cat)
                       ? "bg-island-dark text-white border-island-dark"
                       : "bg-white text-island-stroke border-island-stroke hover:bg-island-bg/20"
                   }`}
                 >
                   {cat}
                 </button>
               ))}
               {categories.length === 0 && <span className="text-xs text-island-stroke">加载分类中...</span>}
             </div>
           </div>

           <div className="space-y-2">
             <label className="text-xs font-bold uppercase tracking-widest text-island-stroke block">📝 岛屿简介</label>
             <textarea 
               required
               placeholder="一句话介绍你的小岛，限 50 字以内..." 
               maxLength={50}
               rows={3}
               value={formData.intro}
               onChange={e => setFormData({ ...formData, intro: e.target.value })}
               className="w-full bg-island-bg/10 border-2 border-island-stroke focus:bg-white focus:shadow-hard-sm px-5 py-3 rounded-2xl outline-none transition-all text-island-dark font-medium resize-none"
             />
           </div>

           {/* Captcha */}
           <div className="space-y-2">
             <label className="text-xs font-bold uppercase tracking-widest text-island-stroke block">
               🔢 验证码
             </label>
             <div className="flex items-center gap-3">
               <span className="text-lg font-black text-island-dark bg-island-yellow px-4 py-2 rounded-xl border-2 border-island-stroke shadow-hard-sm select-none shrink-0">
                 {captcha.question}
               </span>
               <input
                 required
                 type="number"
                 placeholder="输入结果"
                 value={captchaAnswer}
                 onChange={(e) => setCaptchaAnswer(e.target.value)}
                 className="w-28 bg-island-bg/10 border-2 border-island-stroke focus:bg-white focus:shadow-hard-sm px-4 py-3 rounded-2xl outline-none transition-all text-island-dark font-bold text-lg text-center"
               />
               <button type="button" onClick={fetchCaptcha} className="text-island-stroke hover:text-island-dark text-xs font-bold shrink-0 p-2">换一个</button>
             </div>
           </div>

           {/* Honeypot — hidden from humans, visible to bots */}
           <input type="text" name="_website" tabIndex={-1} autoComplete="off"
             className="absolute opacity-0 pointer-events-none"
             style={{ position: "absolute", left: "-9999px" }} />

           {status === "error" && (
             <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-bold border-2 border-red-200 flex items-center gap-2 shadow-sm">
               <span className="text-xl">⚠️</span> {errorMsg}
             </div>
           )}

           <Button type="submit" className="w-full py-5 text-xl mt-4" disabled={status === "loading"}>
             {status === "loading" ? '发射信号中...' : '投递入驻信件'}
           </Button>
         </form>
       </Card>
    </div>
  );
}
