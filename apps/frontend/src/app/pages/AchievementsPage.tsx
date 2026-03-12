import { Trophy, Award, Star, Crown, Flame, Lock, Share2, Download } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { api, getToken } from "@/lib/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "../components/ui/dialog";

export function AchievementsPage() {
  const [ach, setAch] = useState<{ total: number; sumPoints: number; achievements: Array<{ id: string; name: string; description: string; unlocked: boolean; progress: string }> } | null>(null);
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [posterPng, setPosterPng] = useState<string>("");
  useEffect(() => {
    if (!getToken()) return;
    api.getAchievements().then(setAch).catch(() => { });
  }, []);
  const unlockedCount = useMemo(() => (ach?.achievements || []).filter((a) => a.unlocked).length, [ach]);
  const userLevel = useMemo(() => {
    const total = ach?.achievements?.length || 0;
    const current = unlockedCount;
    const percentage = total ? Math.round((current / total) * 100) : 0;
    return { title: "环保先锋", current, total, percentage };
  }, [ach, unlockedCount]);
  const achievements = (ach?.achievements || []).map((a) => ({
    id: a.id,
    name: a.name,
    description: a.description,
    unlocked: a.unlocked,
    requirement: a.progress,
    icon: (a.id === "first" ? Star : a.id === "persistence7" ? Flame : a.id === "pro30" ? Trophy : Award),
    color: a.unlocked ? "from-emerald-400 to-teal-500" : "from-gray-200 to-gray-300",
  }));

  const buildPosterPng = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1620;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    g.addColorStop(0, "#34d399");
    g.addColorStop(1, "#14b8a6");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const rr = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };
    rr(40, 40, 1000, 1540, 40);
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 64px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("成就徽章", 540, 140);
    rr(70, 220, 940, 220, 28);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(180, 330, 60, 0, Math.PI * 2);
    ctx.fillStyle = "#f59e0b";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "48px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("👑", 180, 345);
    ctx.textAlign = "left";
    const title = "环保先锋";
    const total = achievements.length;
    const current = unlockedCount;
    const percent = total ? Math.round((current / total) * 100) : 0;
    ctx.fillText(title, 290, 315);
    ctx.fillStyle = "#e3fff5";
    ctx.font = "32px sans-serif";
    ctx.fillText(`已解锁 ${current}/${total} 个徽章`, 290, 370);
    rr(290, 390, 680, 20, 10);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fill();
    rr(290, 390, Math.max(1, Math.min(680, Math.round((percent / 100) * 680))), 20, 10);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.font = "36px sans-serif";
    ctx.fillStyle = "#e3fff5";
    ctx.textAlign = "left";
    ctx.fillText("我的徽章", 70, 480);
    const list = (ach?.achievements || []).slice(0, 6);
    list.forEach((a, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 70 + col * 470;
      const y = 520 + row * 250;
      rr(x, y, 440, 210, 24);
      ctx.fillStyle = a.unlocked ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.35)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 90, y + 80, 40, 0, Math.PI * 2);
      ctx.fillStyle = a.unlocked ? "#10b981" : "#6b7280";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "36px sans-serif";
      ctx.textAlign = "center";
      const emoji = a.id === "first" ? "⭐" : a.id === "persistence7" ? "🔥" : a.id === "pro30" ? "🏆" : "🏅";
      ctx.fillText(emoji, x + 90, y + 92);
      ctx.textAlign = "left";
      ctx.fillStyle = "#111827";
      ctx.font = "36px sans-serif";
      ctx.fillText(a.name, x + 160, y + 80);
      ctx.fillStyle = "#374151";
      ctx.font = "24px sans-serif";
      ctx.fillText(a.description, x + 160, y + 120);
      ctx.fillStyle = a.unlocked ? "#10b981" : "#6b7280";
      ctx.font = "24px sans-serif";
      ctx.fillText(a.unlocked ? "已解锁" : a.progress, x + 90, y + 170);
    });
    ctx.fillStyle = "#e3fff5";
    ctx.font = "28px sans-serif";
    const date = new Date().toLocaleDateString();
    ctx.fillText(`${date} · 用行动守护地球 · 低碳生活`, 70, 1480);
    return canvas.toDataURL("image/png");
  };

  const openShare = async () => {
    const url = await buildPosterPng();
    setPosterPng(url);
    setShareOpen(true);
  };

  const downloadPng = async () => {
    const a = document.createElement("a");
    a.href = posterPng;
    a.download = "GreenNote-成就海报.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-6 py-6 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl mb-4">成就徽章</h1>

        {/* Level Card */}
        <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-amber-400 rounded-full flex items-center justify-center">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg">{userLevel.title}</h2>
                <p className="text-sm text-emerald-100">
                  已解锁 {unlockedCount}/{achievements.length} 个徽章
                </p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="relative h-3 bg-white/30 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${userLevel.percentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="absolute top-0 left-0 h-full bg-white rounded-full"
            />
          </div>
          <p className="text-sm text-emerald-100 mt-2 text-right">
            {userLevel.current}/{userLevel.total} 成就进度
          </p>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="px-6 py-6">
        <div className="grid grid-cols-2 gap-4">
          {achievements.map((achievement, index) => {
            const Icon = achievement.icon;
            return (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className={`bg-white rounded-2xl p-5 shadow-sm border ${achievement.unlocked ? "border-emerald-200" : "border-gray-200"
                  } relative overflow-hidden`}
              >
                {/* Badge Icon */}
                <div className="flex justify-center mb-3">
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${achievement.unlocked
                      ? `bg-gradient-to-br ${achievement.color}`
                      : "bg-gray-200"
                      } relative`}
                  >
                    {achievement.unlocked ? (
                      <Icon className="w-8 h-8 text-white" />
                    ) : (
                      <Lock className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                </div>

                {/* Badge Info */}
                <h3
                  className={`text-center mb-1 ${achievement.unlocked ? "text-gray-800" : "text-gray-500"
                    }`}
                >
                  {achievement.name}
                </h3>
                <p className="text-xs text-gray-500 text-center mb-2">
                  {achievement.description}
                </p>

                {/* Status */}
                {achievement.unlocked ? (
                  <div className="text-center">
                    <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs">
                      已解锁
                    </span>
                  </div>
                ) : (
                  <div className="text-center">
                    <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">
                      {achievement.requirement}
                    </span>
                  </div>
                )}

                {/* Sparkle Effect for Unlocked */}
                {achievement.unlocked && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute top-2 right-2"
                  >
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Share Button */}
      <div className="fixed bottom-20 left-0 right-0 px-6 py-4">
        <motion.button
          whileTap={{ scale: 0.95 }}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2"
          onClick={openShare}
        >
          <Share2 className="w-5 h-5" />
          <span>分享我的成就</span>
        </motion.button>
      </div>

      {/* Share Poster Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>分享海报</DialogTitle>
            <DialogDescription>长按保存或点击下载</DialogDescription>
          </DialogHeader>
          <div className="rounded-xl overflow-hidden border bg-white">
            {posterPng && <img alt="成就海报" src={posterPng} className="w-full h-auto" />}
          </div>
          <DialogFooter>
            <button
              onClick={downloadPng}
              className="px-4 py-2 rounded-md bg-emerald-500 text-white flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              下载图片
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
