import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { Send, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import Home from "./pages/Home";
import Apply from "./pages/Apply";
import IslandDetail from "./pages/IslandDetail";
import Islands from "./pages/Islands";
import Feeds from "./pages/Feeds";
import Status from "./pages/Status";
import Admin from "./pages/Admin";
import About from "./pages/About";

// A small wrapper to auto-close menu on route change
function ScrollToTopAndCloseMenu({ isMobileMenuOpen, setIsMobileMenuOpen }: { isMobileMenuOpen: boolean, setIsMobileMenuOpen: (v: boolean) => void }) {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    setIsMobileMenuOpen(false);
  }, [location, setIsMobileMenuOpen]);
  return null;
}

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
              <h1 className="font-display text-xl md:text-3xl font-black tracking-tight text-island-dark">博客群岛</h1>
              <p className="text-xs md:text-sm text-[#4A7558] font-medium mt-0.5" style={{lineHeight: 1}}>Blog Archipelago</p>
            </div>
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center justify-center gap-2 text-sm font-bold text-island-dark">
            <Link to="/" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">🔥 首页预报</Link>
            <Link to="/islands" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">🏝️ 全部岛屿</Link>
            <Link to="/feeds" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">📡 全部航线</Link>
            <Link to="/about" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">📖 关于群岛</Link>
            <Link to="/status" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">🔍 进度查询</Link>
            <Link to="/admin" className="hover:bg-white/40 px-3 py-2 rounded-xl transition-colors">👑 村长室</Link>
            <Link to="/apply" className="px-4 py-2 ml-2 rounded-2xl border-2 border-island-stroke shadow-hard-sm text-xs bg-island-blue text-white hover:bg-[#6fb5c2] transition-colors flex items-center gap-2">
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
            <Link to="/" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">🔥 首页预报</Link>
            <Link to="/islands" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">🏝️ 全部岛屿</Link>
            <Link to="/feeds" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">📡 全部航线</Link>
            <Link to="/about" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">📖 关于群岛</Link>
            <Link to="/status" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">🔍 进度查询</Link>
            <Link to="/admin" className="hover:bg-island-bg/50 px-4 py-3 rounded-2xl transition-colors">👑 村长室</Link>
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
          </Routes>
        </main>
        
        <footer className="h-12 bg-island-stroke flex items-center justify-center px-10 text-[10px] text-white/80 font-bold uppercase tracking-widest z-10 w-full mt-auto">
          <span>Blog Archipelago Ecosystem</span>
          <span className="mx-4 text-white/20">|</span>
          <span>Built with Warmth for Decentralized Web</span>
        </footer>
      </div>
    </BrowserRouter>
  );
}

