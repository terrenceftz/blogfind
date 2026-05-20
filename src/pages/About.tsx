import { Card, Button } from "../components/ui";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Heart, Send, Mail } from "lucide-react";

export default function About() {
  const rules = [
    {
      icon: "✍️",
      title: "原创至上",
      desc: "拒绝内容农场、采集站或大批量 AI 生成水文。这里是人类真实情感和思想的栖息地。"
    },
    {
      icon: "📡",
      title: "灯塔指引 (RSS)",
      desc: "你的岛屿必须拥有完整的 RSS 或 Atom 订阅源，这是我们的航船找到你的唯一依赖。"
    },
    {
      icon: "🌿",
      title: "独立自由",
      desc: "推荐使用独立域名。无论你是静态网页还是动态程序，只要能输出优质内容，都欢迎停泊。"
    },
    {
      icon: "⛵",
      title: "和平公约",
      desc: "保持友善，不探讨极端争议性话题。我们用长文与思考，抵抗碎片化和信息噪音。"
    }
  ];

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-12 py-4">
      
      {/* Hero Section */}
      <section className="text-center space-y-6 pt-10 pb-4 relative">
        <div className="absolute top-0 right-1/4 w-16 h-16 bg-white/40 rounded-full blur-xl -z-10" />
        <div className="absolute bottom-0 left-1/4 w-24 h-24 bg-island-yellow/40 rounded-full blur-2xl -z-10" />
        
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-block relative">
          <div className="w-24 h-24 bg-island-yellow rounded-[2rem] border-4 border-island-stroke shadow-hard-md mx-auto flex items-center justify-center text-5xl rotate-3">
            🗺️
          </div>
          <div className="absolute -top-3 -right-4 bg-island-blue text-white text-xs font-black px-3 py-1.5 rounded-xl border-2 border-island-stroke shadow-hard-sm -rotate-6">
            关于我们
          </div>
        </motion.div>
        
        <h1 className="text-4xl md:text-5xl font-black text-island-dark">
          什么是 <span className="text-island-stroke underline decoration-island-yellow decoration-4 underline-offset-8">博客群岛</span>？
        </h1>
        <p className="text-island-dark/80 font-bold max-w-2xl mx-auto leading-loose text-sm md:text-base bg-white/50 p-6 rounded-3xl border-2 border-dashed border-island-stroke">
          在算法推荐的汪洋大海中，每一个独立博客就像是一座孤岛。<br/>
          它们美丽、独特，却难以被发现。<br/>
          “博客群岛”是一个基于 RSS 技术的去中心化阅读村落。<br/>
          我们通过航线将这些孤岛连接起来，让信息在这里自由而温暖地流淌。
        </p>
      </section>

      {/* Mechanism & Vision (Bento Grid Style) */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <motion.div initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} className="md:col-span-7">
          <Card className="h-full bg-[#f0ece1] border-2 border-island-stroke overflow-hidden relative">
            <div className="absolute top-4 right-4 text-4xl opacity-50">🧭</div>
            <h3 className="text-2xl font-black text-island-dark mb-4">运作机制</h3>
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between font-bold text-sm text-island-stroke text-center mt-8">
              <div className="bg-white p-4 rounded-2xl border-2 border-island-stroke shadow-hard-sm w-full md:w-1/3 z-10 hover:-translate-y-1 transition-transform">
                <span className="text-3xl block mb-2">🏝️</span>
                <p>独立个人博客</p>
              </div>
              <div className="hidden md:block w-8 border-t-4 border-dashed border-island-stroke"></div>
              <div className="md:hidden h-8 border-l-4 border-dashed border-island-stroke"></div>
              <div className="bg-island-yellow p-4 rounded-2xl border-2 border-island-stroke shadow-hard-sm w-full md:w-1/3 z-10 hover:rotate-3 transition-transform">
                <span className="text-3xl block mb-2">📡</span>
                <p>RSS / Atom 协议</p>
              </div>
              <div className="hidden md:block w-8 border-t-4 border-dashed border-island-stroke"></div>
              <div className="md:hidden h-8 border-l-4 border-dashed border-island-stroke"></div>
              <div className="bg-island-blue text-white p-4 rounded-2xl border-2 border-island-stroke shadow-hard-sm w-full md:w-1/3 z-10 hover:-translate-y-1 transition-transform">
                <span className="text-3xl block mb-2">🎈</span>
                <p>群岛信鸽抓取</p>
              </div>
            </div>
          </Card>
        </motion.div>
        
        <motion.div initial={{ y: 20, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="md:col-span-5">
          <Card className="h-full bg-island-yellow border-2 border-island-stroke flex flex-col justify-center items-center text-center group">
            <Heart size={48} className="text-island-dark mb-4 group-hover:scale-110 transition-transform group-hover:fill-island-dark" />
            <h3 className="text-2xl font-black text-island-dark mb-2">村落愿景</h3>
            <p className="text-island-dark/80 font-medium text-sm leading-relaxed px-4">
              我们不追求流量的极致，也不渴望眼球经济。<br/>
              只希望能在这个角落，安静地阅读人类最真实的日记。
            </p>
          </Card>
        </motion.div>
      </section>

      {/* Rules / Guidelines */}
      <section>
        <div className="flex items-center gap-3 mb-8">
          <h2 className="text-3xl font-black text-island-dark flex items-center gap-3">
            <span className="bg-white p-2 rounded-xl shadow-hard-sm border-2 border-island-stroke">📜</span>
            登岛公约（入驻规范）
          </h2>
          <div className="flex-1 border-t-4 border-dashed border-island-stroke/20"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {rules.map((rule, i) => (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, y: 20 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className={`h-full border-2 border-island-stroke relative overflow-visible ${i % 2 === 0 ? 'bg-white hover:-rotate-2' : 'bg-[#f0ece1] hover:rotate-2'} transition-transform group`}>
                 <div className="absolute -top-5 -left-5 w-12 h-12 bg-white rounded-full border-4 border-island-stroke shadow-hard-sm flex items-center justify-center text-xl z-10 group-hover:scale-110 transition-transform">
                   {rule.icon}
                 </div>
                 <h3 className="text-lg font-black text-island-dark mt-4 mb-3 pb-2 border-b-2 border-dashed border-island-stroke/30">
                   {rule.title}
                 </h3>
                 <p className="text-sm font-medium text-island-ink/80 leading-relaxed">
                   {rule.desc}
                 </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Notice */}
      <section className="py-4">
        <Card className="bg-white/60 border-2 border-dashed border-island-stroke p-6 text-center">
          <p className="text-sm text-island-ink/70 font-medium leading-relaxed mb-3">
            有些博客属于单项收录，如有冒犯，请联系
          </p>
          <a href="mailto:admin@mboker.cn" className="inline-flex items-center gap-2 bg-island-yellow text-island-dark px-5 py-2.5 rounded-2xl border-2 border-island-stroke shadow-hard-sm font-black text-sm hover:bg-[#ffefc2] transition-colors">
            <Mail size={16} /> admin@mboker.cn
          </a>
        </Card>
      </section>

      {/* Action / Apply CTA */}
      <section className="py-8">
        <Card className="bg-island-bg border-4 border-island-stroke shadow-hard-lg flex flex-col md:flex-row items-center justify-between p-8 md:p-12 gap-8">
           <div className="text-center md:text-left">
             <h2 className="text-2xl md:text-3xl font-black text-island-dark mb-3">准备好起航了吗？</h2>
             <p className="text-island-dark/80 font-bold">带着你的 RSS 连接，前往申请中心投递入驻信件吧！</p>
           </div>
           <Link to="/apply" className="shrink-0">
             <Button variant="primary" className="py-4 px-8 text-xl group bg-island-yellow hover:bg-white text-island-dark">
               <Send size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> 
               立即申请登岛
             </Button>
           </Link>
        </Card>
      </section>
      
    </div>
  );
}
