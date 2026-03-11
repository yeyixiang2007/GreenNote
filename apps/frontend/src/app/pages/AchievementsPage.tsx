import { Trophy, Award, Star, Zap, Heart, Target, Crown, Flame, Lock, Share2 } from "lucide-react";
import { motion } from "motion/react";

export function AchievementsPage() {
  const userLevel = {
    title: "环保先锋",
    current: 12,
    total: 24,
    percentage: 50,
  };

  const achievements = [
    {
      id: 1,
      name: "初次尝试",
      description: "完成第一次打卡",
      icon: Star,
      unlocked: true,
      date: "2026-03-05",
      color: "from-blue-400 to-cyan-500",
    },
    {
      id: 2,
      name: "坚持不懈",
      description: "连续打卡7天",
      icon: Flame,
      unlocked: true,
      date: "2026-03-11",
      color: "from-orange-400 to-red-500",
    },
    {
      id: 3,
      name: "低碳达人",
      description: "累计打卡30次",
      icon: Trophy,
      unlocked: true,
      date: "2026-03-09",
      color: "from-amber-400 to-yellow-500",
    },
    {
      id: 4,
      name: "环保卫士",
      description: "累计减碳100kg",
      icon: Award,
      unlocked: true,
      date: "2026-03-10",
      color: "from-emerald-400 to-green-500",
    },
    {
      id: 5,
      name: "绿色出行王",
      description: "绿色出行打卡20次",
      icon: Zap,
      unlocked: false,
      requirement: "15/20",
      color: "from-purple-400 to-pink-500",
    },
    {
      id: 6,
      name: "节约先锋",
      description: "节约水电打卡15次",
      icon: Heart,
      unlocked: false,
      requirement: "8/15",
      color: "from-pink-400 to-rose-500",
    },
    {
      id: 7,
      name: "分类达人",
      description: "垃圾分类打卡10次",
      icon: Target,
      unlocked: false,
      requirement: "4/10",
      color: "from-teal-400 to-cyan-500",
    },
    {
      id: 8,
      name: "传播使者",
      description: "邀请5位好友加入",
      icon: Crown,
      unlocked: false,
      requirement: "1/5",
      color: "from-indigo-400 to-purple-500",
    },
  ];

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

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
                      {achievement.date}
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
