import { Trophy, Award, Star, Zap, Heart, Target, Crown, Flame, Lock, Share2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { api, getToken } from "@/lib/api";

export function AchievementsPage() {
  const [ach, setAch] = useState<{ total: number; sumPoints: number; achievements: Array<{ id: string; name: string; description: string; unlocked: boolean; progress: string }> } | null>(null);
  useEffect(() => {
    if (!getToken()) return;
    api.getAchievements().then(setAch).catch(() => {});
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
        >
          <Share2 className="w-5 h-5" />
          <span>分享我的成就</span>
        </motion.button>
      </div>

      {/* Achievement Detail Modal would go here */}
    </div>
  );
}
