import { Outlet, useLocation, Link } from "react-router";
import { Home, FileText, Award, TrendingUp, User } from "lucide-react";

export function Layout() {
  const location = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "首页" },
    { path: "/records", icon: FileText, label: "记录" },
    { path: "/achievements", icon: Award, label: "成就" },
    { path: "/ranking", icon: TrendingUp, label: "排行" },
    { path: "/profile", icon: User, label: "我的" },
  ];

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
                className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                  isActive ? "text-emerald-500" : "text-gray-500"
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
