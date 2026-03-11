import {
  ChevronRight,
  FileText,
  Award,
  Medal,
  BarChart3,
  Shield,
  Lock,
  Bell,
  Info,
  LogOut,
  Settings
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { api, getToken } from "@/lib/api";
import { Input } from "../components/ui/input";

export function ProfilePage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<{ id: string; email: string; name?: string } | null>(null);
  const [stats, setStats] = useState<{ totalPoints?: number; totalCheckins?: number; rank?: number } | null>(null);

  useEffect(() => {
    if (!getToken()) return;
    api.me().then(setUser).catch(() => {});
    api.stats().then((s) => setStats({ totalCheckins: s.checkinCount })).catch(() => {});
  }, []);

  const userStats = {
    name: user?.name || "环保达人",
    signature: user ? user.email : "低碳生活,从我做起 🌱",
    avatar: "https://images.unsplash.com/photo-1579420593648-0deba81fd762?w=200",
    totalPoints: stats?.totalPoints ?? 1580,
    totalCheckins: stats?.totalCheckins ?? 47,
    rank: stats?.rank ?? 5,
  };

  const quickLinks = [
    {
      icon: FileText,
      label: "我的记录",
      count: userStats.totalCheckins,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      path: "/records",
    },
    {
      icon: Award,
      label: "我的成就",
      count: 12,
      color: "text-amber-600",
      bgColor: "bg-amber-100",
      path: "/achievements",
    },
    {
      icon: Medal,
      label: "我的勋章",
      count: 8,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      path: "/achievements",
    },
    {
      icon: BarChart3,
      label: "减碳报告",
      count: "125kg",
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
      path: "/",
    },
  ];

  const settings = [
    {
      icon: Shield,
      label: "账号安全",
      color: "text-blue-600",
    },
    {
      icon: Lock,
      label: "隐私设置",
      color: "text-purple-600",
    },
    {
      icon: Bell,
      label: "消息通知",
      color: "text-orange-600",
    },
    {
      icon: Info,
      label: "关于我们",
      color: "text-gray-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-6 pt-6 pb-12 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl">个人中心</h1>
          <button className="p-2 hover:bg-white/20 rounded-lg transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Profile Card */}
      <div className="px-6 -mt-8">
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center gap-4 mb-4">
            <img
              src={userStats.avatar}
              alt="User Avatar"
              className="w-20 h-20 rounded-full object-cover border-4 border-emerald-100"
            />
            <div className="flex-1">
              <h2 className="text-xl text-gray-800 mb-1">{userStats.name}</h2>
              <p className="text-sm text-gray-500">{userStats.signature}</p>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl text-emerald-600">{userStats.totalPoints}</p>
              <p className="text-xs text-gray-500 mt-1">总积分</p>
            </div>
            <div className="text-center">
              <p className="text-2xl text-emerald-600">{userStats.totalCheckins}</p>
              <p className="text-xs text-gray-500 mt-1">总打卡</p>
            </div>
            <div className="text-center">
              <p className="text-2xl text-emerald-600">#{userStats.rank}</p>
              <p className="text-xs text-gray-500 mt-1">排名</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="px-6 mt-6">
        <h2 className="text-sm text-gray-600 mb-3">快捷入口</h2>
        <div className="grid grid-cols-2 gap-3">
          {quickLinks.map((link, index) => {
            const Icon = link.icon;
            return (
              <motion.button
                key={index}
                whileTap={{ scale: 0.95 }}
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col items-center gap-3"
              >
                <div className={`w-12 h-12 ${link.bgColor} rounded-xl flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${link.color}`} />
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-800 mb-1">{link.label}</p>
                  <p className={`text-lg ${link.color}`}>{link.count}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Monthly Carbon Report */}
      <div className="px-6 mt-6">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg">本月减碳报告</h3>
            <BarChart3 className="w-5 h-5" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-3xl mb-1">125</p>
              <p className="text-sm text-emerald-100">减碳量(kg)</p>
            </div>
            <div>
              <p className="text-3xl mb-1">32</p>
              <p className="text-sm text-emerald-100">打卡次数</p>
            </div>
            <div>
              <p className="text-3xl mb-1">15</p>
              <p className="text-sm text-emerald-100">连续天数</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/20">
            <p className="text-sm text-emerald-100">
              🎉 相当于种植了 <span className="text-white">6.25</span> 棵树
            </p>
          </div>
        </div>
      </div>

      {/* Settings Menu */}
      <div className="px-6 mt-6 pb-6">
        <h2 className="text-sm text-gray-600 mb-3">设置</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {settings.map((setting, index) => {
            const Icon = setting.icon;
            return (
              <motion.button
                key={index}
                whileTap={{ scale: 0.98 }}
                className={`w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors ${index !== settings.length - 1 ? "border-b border-gray-100" : ""
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${setting.color}`} />
                  <span className="text-gray-800">{setting.label}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Login */}
      {!user && (
        <div className="px-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-3">
            <p className="text-sm text-gray-600">登录后可同步打卡与统计</p>
            <Input placeholder="邮箱" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input placeholder="密码" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={async () => {
                try {
                  const r = await api.login(email, password);
                  setUser(r.user);
                  const s = await api.stats();
                  setStats({ totalCheckins: s.checkinCount });
                } catch {}
              }}
              className="w-full bg-emerald-500 text-white py-3 rounded-xl"
            >
              登录
            </motion.button>
          </div>
        </div>
      )}

      {/* Logout Button */}
      <div className="px-6 pb-8">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            try {
              localStorage.removeItem("ditan_token");
            } catch {}
            setUser(null);
            setStats(null);
          }}
          className="w-full bg-white text-red-600 py-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center gap-2"
        >
          <LogOut className="w-5 h-5" />
          <span>退出登录</span>
        </motion.button>
      </div>
    </div>
  );
}
