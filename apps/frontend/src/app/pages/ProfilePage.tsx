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
  Edit2,
  Mail,
  LockKeyhole
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { api, getToken, setToken } from "@/lib/api";
import { Input } from "../components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../components/ui/dialog";
import { Switch } from "../components/ui/switch";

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
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorTitle, setErrorTitle] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [securityOpen, setSecurityOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [sett, setSett] = useState<{ twofa: boolean; autoLock: boolean; publicRecords: boolean; showRanking: boolean; emailNotify: boolean; pushNotify: boolean }>({ twofa: false, autoLock: true, publicRecords: true, showRanking: true, emailNotify: false, pushNotify: false });
  const hashHue = (s: string) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
    return Math.abs(h) % 360;
  };
  const translateErrorMessage = (msg: string) => {
    const raw = String(msg || "").trim();
    if (!raw) return "";
    if (/[\u4e00-\u9fa5]/.test(raw)) return raw;
    const parts = raw.split(/\s*(?:,|;|\\n|\\r)+\s*/).filter(Boolean);
    const mapOne = (m: string) => {
      const l = m.toLowerCase();
      const min = l.match(/longer than or equal to\s+(\d+)\s+characters/);
      if (min) {
        const n = parseInt(min[1], 10);
        if (l.includes("password")) return `密码至少${n}位`;
        if (l.includes("name")) return `昵称至少${n}个字符`;
        return `长度至少${n}个字符`;
      }
      const max = l.match(/shorter than or equal to\s+(\d+)\s+characters/);
      if (max) {
        const n = parseInt(max[1], 10);
        if (l.includes("password")) return `密码不能超过${n}位`;
        if (l.includes("name")) return `昵称不能超过${n}个字符`;
        return `长度不能超过${n}个字符`;
      }
      if (l.includes("must be an email")) return "邮箱格式不正确";
      if (l.includes("must be a string")) {
        if (l.includes("email")) return "邮箱必须为字符串";
        if (l.includes("password")) return "密码必须为字符串";
        if (l.includes("name")) return "昵称必须为字符串";
        return "必须为字符串";
      }
      if (l.includes("invalid email") || l.includes("email is invalid")) return "邮箱格式不正确";
      if (l.includes("user already exists") || l.includes("email already exists")) return "邮箱已被注册";
      if (l.includes("invalid password") || l.includes("incorrect password")) return "密码不正确";
      if (/password.*at least/i.test(l)) return "密码长度不符合要求";
      if (l.includes("user not found")) return "用户不存在";
      if (l.includes("unauthorized")) return "未授权或登录过期";
      if (l.includes("forbidden")) return "没有权限";
      if (l.includes("bad request")) return "请求参数错误";
      if (l.includes("too many requests")) return "请求过于频繁，请稍后再试";
      if (l.includes("failed to fetch") || l.includes("network")) return "网络异常或服务器不可用";
      if (l.includes("request failed")) return "请求失败";
      return m;
    };
    return parts.map(mapOne).join("；");
  };

  useEffect(() => {
    if (!getToken()) return;
    api.me().then(setUser).catch(() => { });
    api.stats().then((s) => setStats({ totalCheckins: s.checkinCount, totalPoints: s.totalPoints })).catch(() => { });
    api.getAchievements().then((a) => setAchCount((a?.achievements || []).filter((x: any) => x.unlocked).length)).catch(() => { });
    api.adminMe().then((r: any) => setIsAdmin(!!r?.isAdmin)).catch(() => setIsAdmin(false));
  }, []);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("greennote_settings");
      if (raw) {
        const j = JSON.parse(raw || "{}");
        setSett({
          twofa: !!j.twofa,
          autoLock: j.autoLock !== false,
          publicRecords: j.publicRecords !== false,
          showRanking: j.showRanking !== false,
          emailNotify: !!j.emailNotify,
          pushNotify: !!j.pushNotify,
        });
      }
    } catch { }
  }, []);
  const saveSett = (p: Partial<typeof sett>) => {
    setSett((prev) => {
      const next = { ...prev, ...p };
      try {
        localStorage.setItem("greennote_settings", JSON.stringify(next));
      } catch { }
      return next;
    });
  };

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
      onClick: () => setSecurityOpen(true),
    },
    {
      icon: Lock,
      label: "隐私设置",
      color: "text-purple-600",
      onClick: () => setPrivacyOpen(true),
    },
    {
      icon: Bell,
      label: "消息通知",
      color: "text-orange-600",
      onClick: () => setNotifyOpen(true),
    },
    {
      icon: Info,
      label: "关于我们",
      color: "text-gray-600",
      onClick: () => setAboutOpen(true),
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
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="relative bg-white rounded-2xl shadow-xl border border-gray-100 p-6 space-y-4 overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-4" />
            <p className="text-sm text-gray-600">登录后可同步打卡与统计</p>
            <div className="space-y-3">
              <div className="relative">
                <Mail className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="邮箱"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="relative">
                <LockKeyhole className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="密码"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <motion.button
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.02 }}
              onClick={async () => {
                try {
                  const r = await api.login(email, password);
                  if ((r as any)?.token) setToken((r as any).token);
                  setUser(r.user);
                  const s = await api.stats();
                  setStats({ totalCheckins: s.checkinCount, totalPoints: s.totalPoints });
                  navigate("/");
                } catch (e: any) {
                  setErrorTitle("登录失败");
                  setErrorMessage(translateErrorMessage(e?.message || "登录失败，请检查邮箱或密码"));
                  setErrorOpen(true);
                }
              }}
              className="w-full py-3 rounded-xl text-white bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg"
            >
              登录
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.02 }}
              onClick={async () => {
                try {
                  const r = await api.register(email, password);
                  if ((r as any)?.token) setToken((r as any).token);
                  const u = await api.me();
                  setUser(u);
                  const s = await api.stats();
                  setStats({ totalCheckins: s.checkinCount, totalPoints: s.totalPoints });
                  navigate("/");
                } catch (e: any) {
                  setErrorTitle("注册失败");
                  setErrorMessage(translateErrorMessage(e?.message || "注册失败，请检查邮箱或密码格式"));
                  setErrorOpen(true);
                }
              }}
              className="w-full bg-white text-emerald-600 py-3 rounded-xl border border-emerald-200"
            >
              没有账号？注册
            </motion.button>
          </motion.div>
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
              <div className="flex-1 min-w-0">
                {!editingName ? (
                  <div className="flex items-center gap-2 min-w-0">
                    <h2 className="text-xl text-gray-800 truncate">{user?.name || user?.email || "未登录"}</h2>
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
                    onChange={(e) => setTempName(e.target.value.slice(0, 20))}
                    onBlur={async () => {
                      const v = tempName.trim().slice(0, 20);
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
                        const v = tempName.trim().slice(0, 20);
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
                    maxLength={20}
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

      <Dialog open={errorOpen} onOpenChange={setErrorOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{errorTitle || "操作失败"}</DialogTitle>
            <DialogDescription>{errorMessage || "发生未知错误"}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              onClick={() => setErrorOpen(false)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md"
            >
              关闭
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
                  onClick={setting.onClick as any}
                  className={`w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors ${index !== settings.length - 1 ? "border-b border-gray-100" : ""}`}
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
                localStorage.removeItem("greennote_token");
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

      <Dialog open={securityOpen} onOpenChange={setSecurityOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>账号安全</DialogTitle>
            <DialogDescription>开启安全选项以保护你的账号</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-800">两步验证</p>
                <p className="text-xs text-gray-500">登录时需额外验证码</p>
              </div>
              <Switch checked={sett.twofa} onCheckedChange={(v) => saveSett({ twofa: v })} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-800">自动注销</p>
                <p className="text-xs text-gray-500">长时间未操作自动退出登录</p>
              </div>
              <Switch checked={sett.autoLock} onCheckedChange={(v) => saveSett({ autoLock: v })} />
            </div>
          </div>
          <DialogFooter>
            <button onClick={() => setSecurityOpen(false)} className="px-4 py-2 bg-emerald-500 text-white rounded-md">完成</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>隐私设置</DialogTitle>
            <DialogDescription>控制你的公开信息</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-800">公开打卡记录</p>
                <p className="text-xs text-gray-500">允许他人查看你的打卡</p>
              </div>
              <Switch checked={sett.publicRecords} onCheckedChange={(v) => saveSett({ publicRecords: v })} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-800">参与排行榜展示</p>
                <p className="text-xs text-gray-500">在排行榜中显示昵称和积分</p>
              </div>
              <Switch checked={sett.showRanking} onCheckedChange={(v) => saveSett({ showRanking: v })} />
            </div>
          </div>
          <DialogFooter>
            <button onClick={() => setPrivacyOpen(false)} className="px-4 py-2 bg-emerald-500 text-white rounded-md">完成</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={notifyOpen} onOpenChange={setNotifyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>消息通知</DialogTitle>
            <DialogDescription>选择你希望收到的提醒</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-800">邮件通知</p>
                <p className="text-xs text-gray-500">成就或打卡提醒邮件</p>
              </div>
              <Switch checked={sett.emailNotify} onCheckedChange={(v) => saveSett({ emailNotify: v })} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-800">推送通知</p>
                <p className="text-xs text-gray-500">浏览器推送消息</p>
              </div>
              <Switch checked={sett.pushNotify} onCheckedChange={(v) => saveSett({ pushNotify: v })} />
            </div>
          </div>
          <DialogFooter>
            <button onClick={() => setNotifyOpen(false)} className="px-4 py-2 bg-emerald-500 text-white rounded-md">完成</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>关于我们</DialogTitle>
            <DialogDescription>GreenNote 低碳打卡</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-gray-700">一起用行动守护地球，记录每一次低碳选择。</p>
            <p className="text-xs text-gray-500">版本 0.0.1 · 版权所有 © GreenNote</p>
          </div>
          <DialogFooter>
            <button onClick={() => setAboutOpen(false)} className="px-4 py-2 bg-emerald-500 text-white rounded-md">关闭</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
