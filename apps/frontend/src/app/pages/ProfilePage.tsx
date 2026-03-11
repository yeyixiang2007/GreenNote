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
  Settings,
  Edit2
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api, getToken, setToken } from "@/lib/api";
import { Input } from "../components/ui/input";

export function ProfilePage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<{ id: string; email: string; name?: string } | null>(null);
  const [stats, setStats] = useState<{ totalPoints?: number; totalCheckins?: number; rank?: number } | null>(null);
  const [achCount, setAchCount] = useState<number>(0);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState("");
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const hashHue = (s: string) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
    return Math.abs(h) % 360;
  };

  useEffect(() => {
    if (!getToken()) return;
    api.me().then(setUser).catch(() => { });
    api.stats().then((s) => setStats({ totalCheckins: s.checkinCount, totalPoints: s.totalPoints })).catch(() => { });
    api.getAchievements().then((a) => setAchCount((a?.achievements || []).filter((x: any) => x.unlocked).length)).catch(() => { });
    api.adminMe().then((r: any) => setIsAdmin(!!r?.isAdmin)).catch(() => setIsAdmin(false));
  }, []);

  const quickLinks = [
    {
      icon: FileText,
      label: "我的记录",
      count: stats?.totalCheckins ?? 0,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      path: "/records",
    },
    {
      icon: Award,
      label: "我的成就",
      count: achCount,
      color: "text-amber-600",
      bgColor: "bg-amber-100",
      path: "/achievements",
    },
    {
      icon: Medal,
      label: "我的勋章",
      count: achCount,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      path: "/achievements",
    },
    {
      icon: BarChart3,
      label: "减碳报告",
      count: "",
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

      {!user && (
        <div className="px-6 -mt-8">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 space-y-3">
            <p className="text-sm text-gray-600">登录后可同步打卡与统计</p>
            <Input placeholder="邮箱" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input placeholder="密码" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={async () => {
                try {
                  const r = await api.login(email, password);
                  if ((r as any)?.token) setToken((r as any).token);
                  setUser(r.user);
                  const s = await api.stats();
                  setStats({ totalCheckins: s.checkinCount, totalPoints: s.totalPoints });
                  navigate("/");
                } catch { }
              }}
              className="w-full bg-emerald-500 text-white py-3 rounded-xl"
            >
              登录
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={async () => {
                try {
                  const r = await api.register(email, password);
                  if ((r as any)?.token) setToken((r as any).token);
                  const u = await api.me();
                  setUser(u);
                  const s = await api.stats();
                  setStats({ totalCheckins: s.checkinCount, totalPoints: s.totalPoints });
                  navigate("/");
                } catch { }
              }}
              className="w-full bg-white text-emerald-600 py-3 rounded-xl border border-emerald-200"
            >
              没有账号？注册
            </motion.button>
          </div>
        </div>
      )}

      {user && (
        <div className="px-6 -mt-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center gap-4 mb-4">
              <div
                className="w-20 h-20 rounded-full border-4 border-emerald-100 flex items-center justify-center"
                style={{
                  background: (() => {
                    const base = (user?.name || user?.email || "DT").toString();
                    const hue = hashHue(base);
                    const hue2 = (hue + 24) % 360;
                    return `linear-gradient(135deg, hsl(${hue} 70% 60%), hsl(${hue2} 70% 52%))`;
                  })(),
                }}
              >
                <span className="text-white text-2xl font-semibold">
                  {(() => {
                    const base = (user?.name || user?.email || "DT").toString();
                    const letters = base.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, "").slice(0, 2).toUpperCase();
                    return letters || "DT";
                  })()}
                </span>
              </div>
              <div className="flex-1">
                {!editingName ? (
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl text-gray-800">{user?.name || user?.email || "未登录"}</h2>
                    <button
                      aria-label="编辑昵称"
                      onClick={() => {
                        setTempName(user?.name || "");
                        setEditingName(true);
                      }}
                      className="p-1 rounded-md hover:bg-gray-100 text-gray-500"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <Input
                    autoFocus
                    placeholder="请输入昵称"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onBlur={async () => {
                      const v = tempName.trim();
                      if (!v || v === (user?.name || "")) {
                        setEditingName(false);
                        return;
                      }
                      try {
                        const u = await api.updateProfileName(v);
                        setUser(u);
                      } catch { }
                      setEditingName(false);
                    }}
                    onKeyDown={async (e) => {
                      if (e.key === "Enter") {
                        const v = tempName.trim();
                        if (!v || v === (user?.name || "")) {
                          setEditingName(false);
                          return;
                        }
                        try {
                          const u = await api.updateProfileName(v);
                          setUser(u);
                        } catch { }
                        setEditingName(false);
                      }
                      if (e.key === "Escape") {
                        setEditingName(false);
                      }
                    }}
                    className="h-9 max-w-xs"
                  />
                )}
                <p className="text-sm text-gray-500">{user?.email || ""}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
              <div className="text-center">
                <p className="text-2xl text-emerald-600">{stats?.totalPoints ?? 0}</p>
                <p className="text-xs text-gray-500 mt-1">总积分</p>
              </div>
              <div className="text-center">
                <p className="text-2xl text-emerald-600">{stats?.totalCheckins ?? 0}</p>
                <p className="text-xs text-gray-500 mt-1">总打卡</p>
              </div>
              <div className="text-center">
                <p className="text-2xl text-emerald-600">{achCount}</p>
                <p className="text-xs text-gray-500 mt-1">徽章</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {user && (
        <div className="px-6 mt-6">
          <h2 className="text-sm text-gray-600 mb-3">快捷入口</h2>
          <div className="grid grid-cols-2 gap-3">
            {(isAdmin ? [...quickLinks, {
              icon: Shield,
              label: "管理员面板",
              count: "",
              color: "text-red-600",
              bgColor: "bg-red-100",
              path: "/admin",
            }] : quickLinks).map((link, index) => {
              const Icon = link.icon;
              return (
                <motion.button
                  key={index}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate(link.path)}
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
      )}

      {user && (
        <div className="px-6 mt-6">
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg">本月减碳报告</h3>
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-3xl mb-1">{stats?.totalPoints ?? 0}</p>
                <p className="text-sm text-emerald-100">积分</p>
              </div>
              <div>
                <p className="text-3xl mb-1">{stats?.totalCheckins ?? 0}</p>
                <p className="text-sm text-emerald-100">打卡次数</p>
              </div>
              <div>
                <p className="text-3xl mb-1">{achCount}</p>
                <p className="text-sm text-emerald-100">已解锁徽章</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {user && (
        <div className="px-6 mt-6 pb-6">
          <h2 className="text-sm text-gray-600 mb-3">设置</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {settings.map((setting, index) => {
              const Icon = setting.icon;
              return (
                <motion.button
                  key={index}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => alert("功能开发中，敬请期待")}
                  className={`w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors ${index !== settings.length - 1 ? "border-b border-gray-100" : ""
                    } opacity-60 cursor-not-allowed`}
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
      )}

      {user && (
        <div className="px-6 pb-8">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              try {
                localStorage.removeItem("ditan_token");
              } catch { }
              setUser(null);
              setStats(null);
              try {
                window.location.href = "/";
              } catch { }
            }}
            className="w-full bg-white text-red-600 py-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center gap-2"
          >
            <LogOut className="w-5 h-5" />
            <span>退出登录</span>
          </motion.button>
        </div>
      )}
    </div>
  );
}
