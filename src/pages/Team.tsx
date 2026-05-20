import { useEffect, useState } from "react";
import { Card } from "../components/ui";
import { motion } from "motion/react";
import { Users, ExternalLink } from "lucide-react";

interface TeamMember {
  id: number;
  name: string;
  role: string;
  avatar: string;
  link?: string;
  bio?: string;
}

export default function Team() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/team")
      .then((r) => r.json())
      .then((d) => { setMembers(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="text-center mb-12">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="w-20 h-20 bg-island-yellow rounded-[2rem] border-4 border-island-stroke shadow-hard-md mx-auto flex items-center justify-center text-4xl mb-6 rotate-3">
            <Users size={36} className="text-island-dark" />
          </div>
        </motion.div>
        <h1 className="text-4xl font-black text-island-dark mb-4">项目维护团队</h1>
        <p className="text-island-ink/80 font-medium max-w-lg mx-auto">
          这些伙伴共同维护着博客群岛的生态，从代码到内容审核，每个人都是不可或缺的一部分。
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-island-stroke font-bold">正在寻找团队成员...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((m, i) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="h-full"
            >
              <Card className="bg-white hover:-translate-y-2 transition-transform h-full text-center p-8">
                <div className="w-20 h-20 bg-island-yellow rounded-full border-4 border-island-stroke shadow-hard-sm mx-auto flex items-center justify-center mb-4 overflow-hidden">
                  {m.avatar?.startsWith("http") ? (
                    <img src={m.avatar} alt={m.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl">{m.avatar || "👤"}</span>
                  )}
                </div>
                <h3 className="text-xl font-black text-island-dark mb-1">{m.name}</h3>
                <span className="inline-block bg-island-bg/20 text-island-stroke text-xs font-bold px-3 py-1 rounded-full border border-island-stroke mb-4">
                  {m.role}
                </span>
                {m.bio && (
                  <p className="text-sm text-island-ink/70 font-medium leading-relaxed mb-4">{m.bio}</p>
                )}
                {m.link && (
                  <a
                    href={m.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-island-blue hover:underline"
                  >
                    <ExternalLink size={12} /> 个人主页
                  </a>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {!loading && members.length === 0 && (
        <div className="py-20 text-center text-island-stroke bg-white/50 rounded-3xl border-2 border-dashed border-island-stroke font-bold">
          暂无团队成员信息。
        </div>
      )}
    </div>
  );
}
