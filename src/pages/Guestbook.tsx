import { useState, useEffect } from "react";
import { Card, Button } from "../components/ui";
import { MessageSquare, RefreshCw, Globe, Mail, Reply, CornerDownRight } from "lucide-react";
import { motion } from "motion/react";

interface Message {
  id: number;
  nickname: string;
  email: string;
  website: string;
  content: string;
  createdAt: string;
  reply?: string;
  repliedAt?: string;
}

const PAGE_SIZE = 10;

export default function Guestbook() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({ nickname: "", email: "", website: "", content: "" });
  const [captcha, setCaptcha] = useState({ token: "", question: "" });
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchMessages = (p = 1) => {
    setLoading(true);
    fetch(`/api/messages?page=${p}`)
      .then(r => r.json())
      .then(d => { setMessages(d.messages); setTotal(d.total); setTotalPages(d.totalPages); setPage(d.page); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const fetchCaptcha = () => {
    fetch("/api/captcha").then(r => r.json()).then(d => { setCaptcha(d); setCaptchaAnswer(""); }).catch(() => {});
  };

  useEffect(() => { fetchMessages(); fetchCaptcha(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nickname.trim() || !form.content.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, captchaToken: captcha.token, captchaAnswer }),
      });
      const data = await res.json();
      if (res.ok) {
        setFeedback({ type: "success", text: "留言已发布！" });
        setForm({ nickname: "", email: "", website: "", content: "" });
        fetchCaptcha();
        fetchMessages(1);
      } else {
        setFeedback({ type: "error", text: data.error || "提交失败" });
        fetchCaptcha();
      }
    } catch {
      setFeedback({ type: "error", text: "网络错误" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 flex flex-col gap-8">
      {/* Title */}
      <div className="text-center">
        <div className="w-16 h-16 bg-island-yellow rounded-2xl border-3 border-island-stroke shadow-hard-sm mx-auto flex items-center justify-center text-3xl mb-4 rotate-3">
          <MessageSquare size={28} className="text-island-dark" />
        </div>
        <h1 className="text-3xl font-black text-island-dark">留言板</h1>
        <p className="text-island-ink/70 font-medium text-sm mt-2">
          留下你的足迹，和我们打个招呼吧！{total > 0 && ` 共 ${total} 条留言`}
        </p>
      </div>

      {/* ── Messages (displayed first) ── */}
      {loading ? (
        <div className="text-center text-island-stroke font-bold py-10">
          <RefreshCw size={24} className="animate-spin mx-auto mb-2" /> 加载中...
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg, i) => (
            <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Card className="bg-white p-5 border-dashed hover:bg-island-yellow/10 transition-colors">
                {/* Msg header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-island-yellow rounded-full flex items-center justify-center font-black text-sm text-island-dark border-2 border-island-stroke shadow-hard-sm shrink-0">
                      {msg.nickname[0]?.toUpperCase()}
                    </div>
                    <div>
                      <span className="font-black text-island-dark text-sm">{msg.nickname}</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        {msg.website && (
                          <a href={msg.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[10px] text-island-blue hover:underline font-bold">
                            <Globe size={10} /> 网站
                          </a>
                        )}
                        {msg.email && (
                          <span className="flex items-center gap-1 text-[10px] text-island-stroke/50 font-medium">
                            <Mail size={10} /> {msg.email}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-island-stroke/50 font-medium shrink-0">
                    {new Date(msg.createdAt).toLocaleDateString("zh-CN")}
                  </span>
                </div>

                {/* Msg content */}
                <p className="text-sm text-island-ink/80 leading-relaxed pl-2 border-l-2 border-island-yellow ml-1">{msg.content}</p>

                {/* Admin reply */}
                {msg.reply && (
                  <div className="mt-3 ml-4 bg-island-bg/10 rounded-xl p-3 border border-dashed border-island-stroke/30">
                    <div className="flex items-center gap-1.5 mb-1 text-island-stroke">
                      <CornerDownRight size={12} />
                      <span className="text-[10px] font-black">管理员回复</span>
                      {msg.repliedAt && (
                        <span className="text-[10px] text-island-stroke/50 ml-auto">
                          {new Date(msg.repliedAt).toLocaleDateString("zh-CN")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-island-ink/70 leading-relaxed">{msg.reply}</p>
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
          {messages.length === 0 && (
            <div className="text-center text-island-stroke font-bold py-10 bg-white/30 rounded-3xl border-2 border-dashed border-island-stroke">
              <MessageSquare size={32} className="mx-auto mb-2 opacity-40" />
              还没有留言，来做第一个吧！
            </div>
          )}
        </div>
      )}

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <Button variant="secondary" disabled={page <= 1} onClick={() => fetchMessages(page - 1)}>上一页</Button>
          <span className="text-sm font-bold bg-white px-4 py-2 rounded-xl border-2 border-island-stroke">
            {page} / {totalPages}
          </span>
          <Button variant="secondary" disabled={page >= totalPages} onClick={() => fetchMessages(page + 1)}>下一页</Button>
        </div>
      )}

      {/* ── Form (below messages) ── */}
      <Card className="bg-white p-6 border-dashed">
        <h2 className="text-lg font-black text-island-dark mb-4 flex items-center gap-2">
          <Reply size={18} /> 写下留言
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required type="text" placeholder="昵称 *" value={form.nickname}
              onChange={e => setForm({ ...form, nickname: e.target.value })}
              className="border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm font-bold" />
            <input type="email" placeholder="邮箱（选填）" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
          </div>
          <input type="url" placeholder="个人网站（选填）" value={form.website}
            onChange={e => setForm({ ...form, website: e.target.value })}
            className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm" />
          <textarea required placeholder="说点什么...（500 字以内）" rows={3} maxLength={500} value={form.content}
            onChange={e => setForm({ ...form, content: e.target.value })}
            className="w-full border-2 border-island-stroke rounded-xl px-4 py-2.5 text-sm resize-none" />

          {/* Captcha */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-black text-island-dark bg-island-yellow px-4 py-2 rounded-lg border-2 border-island-stroke select-none shrink-0">{captcha.question}</span>
            <input required type="number" placeholder="答案" value={captchaAnswer}
              onChange={e => setCaptchaAnswer(e.target.value)}
              className="w-24 border-2 border-island-stroke rounded-xl px-3 py-2.5 text-sm font-bold text-center" />
            <button type="button" onClick={fetchCaptcha} className="text-xs font-bold text-island-stroke hover:text-island-dark shrink-0">换一个</button>
          </div>

          {/* Honeypot */}
          <input type="text" name="_website" tabIndex={-1} autoComplete="off"
            className="absolute opacity-0 pointer-events-none" style={{ position: "absolute", left: "-9999px" }} />

          {feedback && (
            <div className={`p-3 rounded-xl text-sm font-bold border-2 ${feedback.type === "success" ? "bg-island-bg/20 border-island-stroke text-island-dark" : "bg-red-50 border-red-200 text-red-600"}`}>
              {feedback.text}
            </div>
          )}

          <Button type="submit" disabled={submitting} className="w-full py-3">
            {submitting ? "提交中..." : "发布留言"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
