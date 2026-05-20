import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { Send, Menu, X, UserCog, Compass } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useBlogs } from "./hooks";
import { motion } from "motion/react";
import Home from "./pages/Home";
import Apply from "./pages/Apply";
import IslandDetail from "./pages/IslandDetail";
import Islands from "./pages/Islands";
import Feeds from "./pages/Feeds";
import Status from "./pages/Status";
import Admin from "./pages/Admin";
import About from "./pages/About";
import Team from "./pages/Team";
import Agreement from "./pages/Agreement";
import Privacy from "./pages/Privacy";
import Guestbook from "./pages/Guestbook";

// A small wrapper to auto-close menu on route change
function ScrollToTopAndCloseMenu({ isMobileMenuOpen, setIsMobileMenuOpen }: { isMobileMenuOpen: boolean, setIsMobileMenuOpen: (v: boolean) => void }) {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    setIsMobileMenuOpen(false);
  }, [location, setIsMobileMenuOpen]);
  return null;
}

function VoyageButton() {
  const [voyaging, setVoyaging] = useState(false);
  const [voyageProgress, setVoyageProgress] = useState(0);
  const { blogs } = useBlogs();
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);

  const go = () => {
    const approved = blogs.filter((b: any) => !b.status || b.status === "approved");
    if (approved.length === 0) return;
    setVoyaging(true);
    setVoyageProgress(0);
    const target = approved[Math.floor(Math.random() * approved.length)];
    let p = 0;
    timer.current = setInterval(() => {
      p += Math.random() * 25 + 5;
      if (p >= 100) {
        p = 100;
        setVoyageProgress(100);
        clearInterval(timer.current);
        setTimeout(() => { setVoyaging(false); window.open(target.url, "_blank"); }, 400);
      }
      setVoyageProgress(Math.min(100, p));
    }, 200);
  };

  return (
    <>
      <button type="button" onClick={go} className="px-4 py-2 rounded-2xl border-2 border-island-stroke shadow-hard-sm text-xs bg-island-yellow text-island-dark hover:bg-[#ffefc2] transition-colors flex items-center gap-2 font-bold">
        <Compass size={16} /> 开启航行
      </button>
      {voyaging && (
        <div className="fixed inset-0 bg-island-bg/90 backdrop-blur-sm z-[100] flex flex-col items-center justify-center gap-6">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 3, ease: "linear" }}>
            <Compass size={64} className="text-island-dark" />
          </motion.div>
          <p className="text-xl font-black text-island-dark">正在航向一座随机岛屿...</p>
          <p className="text-xs text-island-stroke">将在新标签页中打开</p>
          <div className="w-64 h-4 bg-white rounded-full border-2 border-island-stroke overflow-hidden shadow-hard-sm">
            <div className="h-full bg-island-yellow rounded-full transition-all duration-150" style={{ width: `${voyageProgress}%` }} />
          </div>
          <p className="text-xs font-bold text-island-stroke">{Math.round(voyageProgress)}%</p>
        </div>
      )}
    </>
  );
}

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [siteName, setSiteName] = useState("博客群岛");
  const [tagline, setTagline] = useState("Blog Archipelago");
  const [footerLeft, setFooterLeft] = useState("Blog Archipelago Ecosystem");
  const [footerRight, setFooterRight] = useState("Built with Warmth for Decentralized Web");

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((d) => {
        if (d.siteName) setSiteName(d.siteName);
        if (d.tagline) setTagline(d.tagline);
        if (d.footerLeft) setFooterLeft(d.footerLeft);
        if (d.footerRight) setFooterRight(d.footerRight);
        document.title = d.siteName || "博客群岛";
      })
      .catch(() => {});

    const onConfigChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.siteName) { setSiteName(detail.siteName); document.title = detail.siteName; }
      if (detail?.tagline !== undefined) setTagline(detail.tagline);
      if (detail?.footerLeft !== undefined) setFooterLeft(detail.footerLeft);
      if (detail?.footerRight !== undefined) setFooterRight(detail.footerRight);
    };
    window.addEventListener("site-config-changed", onConfigChange);
    return () => window.removeEventListener("site-config-changed", onConfigChange);
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTopAndCloseMenu isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />
      <div className="min-h-screen flex flex-col relative overflow-hidden bg-island-bg font-sans text-island-ink">
        {/* Decorative elements */}
        <div className="absolute top-8 left-10 w-24 h-12 bg-white/40 rounded-full blur-xl -z-10" />
        <div className="absolute top-20 right-20 w-32 h-16 bg-white/30 rounded-full blur-2xl -z-10" />
        <div className="absolute bottom-10 left-1/4 w-48 h-12 bg-island-green-light rounded-full -z-10" />

        <header className="w-full max-w-7xl mx-auto pt-6 pb-4 px-6 xl:px-8 flex items-center justify-between z-50 relative">
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="bg-island-yellow p-2 rounded-xl shadow-hard-md border-2 border-island-stroke text-2xl group-hover:-rotate-6 transition-transform">
              🏝️
            </div>
            <div>
              <h1 className="font-display text-xl md:text-3xl font-black tracking-tight text-island-dark">{siteName}</h1>
              <p className="text-xs md:text-sm text-[#4A7558] font-medium mt-0.5" style={{lineHeight: 1}}>{tagline}</p>
            </div>
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center justify-center gap-2 text-sm font-bold text-island-dark">
            <Link to="/" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">🔥 首页</Link>
            <Link to="/islands" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">🏝️ 全部岛屿</Link>
            <Link to="/feeds" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">📡 全部航线</Link>
            <Link to="/about" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">📖 关于群岛</Link>
            <Link to="/team" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">👥 维护团队</Link>
            <Link to="/status" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">🔍 进度查询</Link>
            <VoyageButton />
            <Link to="/apply" className="px-4 py-2 rounded-2xl border-2 border-island-stroke shadow-hard-sm text-xs bg-island-blue text-white hover:bg-[#6fb5c2] transition-colors flex items-center gap-2">
              <Send size={16} /> 登岛申请
            </Link>
          </nav>

          {/* Mobile Nav Toggle */}
          <button 
            className="lg:hidden p-2 bg-white rounded-xl border-2 border-island-stroke shadow-hard-sm text-island-dark"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed top-[88px] left-4 right-4 bg-white/95 backdrop-blur-md rounded-[2rem] border-2 border-island-stroke shadow-hard-lg z-50 p-6 flex flex-col gap-4 text-center font-bold text-island-dark text-lg overflow-y-auto max-h-[calc(100vh-120px)]">
            <Link to="/" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">🔥 首页</Link>
            <Link to="/islands" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">🏝️ 全部岛屿</Link>
            <Link to="/feeds" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">📡 全部航线</Link>
            <Link to="/about" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">📖 关于群岛</Link>
            <Link to="/team" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">👥 维护团队</Link>
            <Link to="/status" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">🔍 进度查询</Link>
            <VoyageButton />
            <Link to="/apply" className="px-5 py-4 mt-2 rounded-[24px] border-2 border-island-stroke shadow-hard-md text-base bg-island-blue text-white hover:bg-[#6fb5c2] transition-colors flex justify-center items-center gap-2">
              <Send size={20} /> 提交登岛申请
            </Link>
          </div>
        )}

        <main className="flex-1 w-full max-w-7xl mx-auto px-6 xl:px-8 py-4 z-10 relative">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/apply" element={<Apply />} />
            <Route path="/island/:id" element={<IslandDetail />} />
            <Route path="/islands" element={<Islands />} />
            <Route path="/feeds" element={<Feeds />} />
            <Route path="/status" element={<Status />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/about" element={<About />} />
            <Route path="/team" element={<Team />} />
            <Route path="/agreement" element={<Agreement />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/guestbook" element={<Guestbook />} />
          </Routes>
        </main>
        
        <footer className="py-3 bg-island-stroke flex items-center justify-center px-6 text-[10px] text-white/80 font-bold uppercase tracking-widest z-10 w-full mt-auto gap-3 flex-wrap">
          <span>{footerLeft}</span>
          <span className="text-white/20 hidden sm:inline">|</span>
          <span className="hidden sm:inline">{footerRight}</span>
          <span className="text-white/20">|</span>
          <Link to="/agreement" className="text-white/60 hover:text-white transition-colors">入驻协议</Link>
          <span className="text-white/20">|</span>
          <Link to="/privacy" className="text-white/60 hover:text-white transition-colors">隐私协议</Link>
          <span className="text-white/20">|</span>
          <Link to="/guestbook" className="text-white/60 hover:text-white transition-colors">留言板</Link>
          <span className="text-white/20">|</span>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 text-white/60 hover:text-white transition-colors"
            title="村长室"
          >
            <UserCog size={12} />
            <span>管理</span>
          </Link>
        </footer>
      </div>
    </BrowserRouter>
  );
}

