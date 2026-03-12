import { Outlet, useLocation, Link } from "react-router";
import { Home, FileText, Award, TrendingUp, User } from "lucide-react";
import { getToken } from "@/lib/api";
import { useEffect } from "react";
import { motion } from "motion/react";

export function Layout() {
  const location = useLocation();
  const isAuthed = !!getToken();

  useEffect(() => {
    try {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch { }
  }, [location.pathname]);

  const navItems = [
    { path: "/", icon: Home, label: "首页" },
    { path: "/records", icon: FileText, label: "记录" },
    { path: "/achievements", icon: Award, label: "成就" },
    { path: "/ranking", icon: TrendingUp, label: "排行" },
    { path: "/profile", icon: User, label: "我的" },
  ];

  if (!isAuthed && location.pathname !== "/profile") {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-6 pt-8 pb-12 rounded-b-3xl shadow-lg"
        >
          <motion.h1 layout className="text-xl">请先登录</motion.h1>
          <p className="text-emerald-100 text-sm mt-1">登录后可访问全部功能</p>
        </motion.div>

        <div className="px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="max-w-md mx-auto mt-6 bg-white rounded-2xl shadow-md overflow-hidden"
          >
            <motion.img
              src="https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=1080&auto=format&fit=crop"
              alt="低碳生活插图"
              className="w-full aspect-[16/9] object-cover"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 220, damping: 16 }}
            />
          </motion.div>
        </div>

        <div className="px-6 mt-6">
          <div className="max-w-md mx-auto flex justify-center">
            <Link to="/profile">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl shadow-lg"
              >
                前往登录/注册
              </motion.button>
            </Link>
          </div>
        </div>

        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
          <div className="max-w-md mx-auto flex justify-around items-center h-16 px-2">
            {navItems.map(({ path, icon: Icon, label }) => {
              const isActive = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${isActive ? "text-emerald-500" : "text-gray-500"
                    }`}
                >
                  <Icon className="w-6 h-6 mb-1" strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-xs">{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Outlet />

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
        <div className="max-w-md mx-auto flex justify-around items-center h-16 px-2">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${isActive ? "text-emerald-500" : "text-gray-500"
                  }`}
              >
                <Icon className="w-6 h-6 mb-1" strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-xs">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
