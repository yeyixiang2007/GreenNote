import { Link, useNavigate } from "react-router";
import { Camera, Leaf, Utensils, Lightbulb, Bike, Recycle, Trophy, Flame, Award, Star } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { api, getToken } from "@/lib/api";

export function HomePage() {
  const [profile, setProfile] = useState<{ id: string; email: string; name?: string } | null>(null);
  const [records, setRecords] = useState<Array<{ id: string; type: string; mode: "photo" | "text"; createdAt: string; points: number }>>([]);
  const [ach, setAch] = useState<{ total: number; achievements: Array<{ id: string; unlocked: boolean }> } | null>(null);
  const navigate = useNavigate();
  const [quickLoading, setQuickLoading] = useState<number | null>(null);
  const quickActions = [
    { icon: Utensils, label: "自带餐具", color: "bg-emerald-100 text-emerald-600", type: "reuse" },
    { icon: Lightbulb, label: "关灯关水", color: "bg-blue-100 text-blue-600", type: "save_energy" },
    { icon: Bike, label: "绿色出行", color: "bg-green-100 text-green-600", type: "green_travel" },
  ];
  const hashHue = (s: string) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
    return Math.abs(h) % 360;
  };

  useEffect(() => {
    if (!getToken()) return;
    api.me().then(setProfile).catch(() => { });
    api.getRecords().then(setRecords).catch(() => { });
    api.getAchievements().then(setAch).catch(() => { });
  }, []);

  const handleQuick = async (type: string, label: string, index: number) => {
    if (!getToken()) {
      navigate("/checkin");
      return;
    }
    setQuickLoading(index);
    try {
      const r: any = await api.createCheckin(type, "text", label);
      const item = { id: r.id, type: r.type, mode: r.mode, createdAt: r.createdAt, points: r.points };
      setRecords((prev) => [item, ...prev]);
      api.getAchievements().then(setAch).catch(() => { });
    } catch { }
    setQuickLoading(null);
  };

  const recent = useMemo(() => records.slice(0, 3), [records]);
  const today = useMemo(() => {
    const d = new Date();
    const dayKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    let count = 0;
    let points = 0;
    for (const r of records) {
      const t = new Date(r.createdAt);
      const k = `${t.getFullYear()}-${t.getMonth()}-${t.getDate()}`;
      if (k === dayKey) {
        count += 1;
        points += r.points || 0;
      }
    }
    const byDay = new Set<string>();
    const sorted = [...records].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    for (const r of sorted) {
      const t = new Date(r.createdAt);
      byDay.add(`${t.getFullYear()}-${t.getMonth()}-${t.getDate()}`);
    }
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const t = new Date();
      t.setDate(t.getDate() - i);
      const k = `${t.getFullYear()}-${t.getMonth()}-${t.getDate()}`;
      if (byDay.has(k)) streak += 1;
      else break;
    }
    return { checkins: count, points, streak };
  }, [records]);

  const unlockedCount = useMemo(() => (ach?.achievements || []).filter((a) => a.unlocked).length, [ach]);
  const achievementIcons = useMemo(
    () =>
      (ach?.achievements || []).map((a: any) => ({
        id: a.id,
        unlocked: a.unlocked,
        icon: a.id === "first" ? Star : a.id === "persistence7" ? Flame : a.id === "pro30" ? Trophy : Award,
      })),
    [ach]
  );
  const todayBadges = useMemo(() => achievementIcons.filter((b) => b.unlocked).slice(0, 2), [achievementIcons]);
  const moreCount = Math.max(0, unlockedCount - todayBadges.length);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-6 pt-8 pb-12 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full border-2 border-white shadow-md flex items-center justify-center"
              style={{
                background: (() => {
                  const base = (profile?.name || profile?.email || "DT").toString();
                  const hue = hashHue(base);
                  const hue2 = (hue + 24) % 360;
                  return `linear-gradient(135deg, hsl(${hue} 70% 60%), hsl(${hue2} 70% 52%))`;
                })(),
              }}
            >
              <span className="text-white text-sm font-semibold">
                {(() => {
                  const base = (profile?.name || profile?.email || "DT").toString();
                  const letters = base.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, "").slice(0, 2).toUpperCase();
                  return letters || "DT";
                })()}
              </span>
            </div>
            <div>
              <h1 className="text-lg">{profile?.name || profile?.email || "未登录"}</h1>
              <p className="text-sm text-emerald-100">让我们一起守护地球</p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 justify-end">
              <Flame className="w-5 h-5" />
              <span className="text-xl">{today.streak}</span>
            </div>
            <p className="text-xs text-emerald-100">连续天数</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
            <p className="text-2xl">{today.points}</p>
            <p className="text-sm text-emerald-100">今日积分</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
            <p className="text-2xl">{today.checkins}</p>
            <p className="text-sm text-emerald-100">今日打卡</p>
          </div>
        </div>
      </div>

      {/* Main Check-in Button */}
      <div className="px-6 -mt-6">
        <Link to="/checkin">
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl py-6 shadow-xl flex items-center justify-center gap-3"
          >
            <Camera className="w-6 h-6" />
            <span className="text-lg">一键打卡</span>
          </motion.button>
        </Link>

        {/* Quick Actions */}
        <div className="flex gap-3 mt-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <motion.button
                key={index}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleQuick((action as any).type, action.label, index)}
                disabled={quickLoading === index}
                className={`flex-1 ${action.color} rounded-xl py-3 px-2 flex flex-col items-center gap-1 shadow-sm ${quickLoading === index ? "opacity-60" : ""}`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs">{action.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Today's Achievement Card */}
      <div className="px-6 mt-6">
        <Link to="/achievements">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white rounded-2xl p-5 shadow-md border border-gray-100"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg text-gray-800">今日成就</h2>
              <Trophy className="w-5 h-5 text-amber-500" />
            </div>
            <div className="flex gap-3">
              {todayBadges.map((b, i) => {
                const Icon = b.icon as any;
                return (
                  <div key={b.id + i} className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center shadow-md">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                );
              })}
              {moreCount > 0 && (
                <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300">
                  <span className="text-base text-gray-400">...</span>
                </div>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-3">完成{today.checkins}次打卡,获得{unlockedCount}个徽章</p>
          </motion.div>
        </Link>
      </div>

      {/* Recent Activities */}
      <div className="px-6 mt-6 pb-6">
        <h2 className="text-lg text-gray-800 mb-3">最近动态</h2>
        <div className="space-y-3">
          {recent.map((r, index) => {
            const map: Record<string, { text: string; icon: any }> = {
              green_travel: { text: "绿色出行", icon: Bike },
              reuse: { text: "自带餐具", icon: Utensils },
              waste_sorting: { text: "垃圾分类", icon: Recycle },
              clean_plate: { text: "光盘行动", icon: Utensils },
              save_energy: { text: "节约水电", icon: Lightbulb },
              planting: { text: "植树种绿", icon: Leaf },
            };
            const conf = map[r.type] || { text: r.type, icon: Leaf };
            const Icon = conf.icon;
            const dt = new Date(r.createdAt);
            const time = dt.toLocaleString();
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <Icon className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-gray-800">{conf.text}</p>
                    <p className="text-xs text-gray-500">{time}</p>
                  </div>
                </div>
                <div className="text-emerald-600">+{r.points}</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
