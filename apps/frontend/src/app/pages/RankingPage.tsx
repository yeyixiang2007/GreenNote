import { useEffect, useMemo, useState } from "react";
import { Trophy, Medal, Award, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { api } from "@/lib/api";

export function RankingPage() {
  const [period, setPeriod] = useState<"week" | "month" | "total">("week");
  const [scope, setScope] = useState<"all" | "class" | "friends">("all");

  const [rankings, setRankings] = useState<Array<{ rank: number; name: string; points: number }>>([]);
  useEffect(() => {
    api.getRanking(period).then((res) => {
      const list = (res?.ranking || []).map((r: any) => {
        const raw = (r?.name ?? "").toString().trim();
        const name =
          raw && !/^\?+$/.test(raw) ? raw : (r?.email || "用户");
        return {
          rank: r?.rank ?? 0,
          name,
          points: r?.points ?? 0,
        };
      });
      setRankings(list)
    }).catch(() => { })
  }, [period])

  const getMedalColor = (rank: number) => {
    if (rank === 1) return "from-amber-400 to-yellow-500";
    if (rank === 2) return "from-gray-300 to-gray-400";
    if (rank === 3) return "from-orange-400 to-amber-600";
    return "from-gray-200 to-gray-300";
  };

  const getMedalIcon = (rank: number) => {
    if (rank === 1) return Trophy;
    if (rank === 2) return Medal;
    if (rank === 3) return Award;
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-6 py-6 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl mb-4">排行榜</h1>

        {/* Period Tabs */}
        <div className="flex gap-2 bg-white/20 backdrop-blur-sm rounded-xl p-1 mb-3">
          <button
            onClick={() => setPeriod("week")}
            className={`flex-1 py-2 rounded-lg transition-all ${period === "week" ? "bg-white text-emerald-600" : "text-white"
              }`}
          >
            周榜
          </button>
          <button
            onClick={() => setPeriod("month")}
            className={`flex-1 py-2 rounded-lg transition-all ${period === "month" ? "bg-white text-emerald-600" : "text-white"
              }`}
          >
            月榜
          </button>
          <button
            onClick={() => setPeriod("total")}
            className={`flex-1 py-2 rounded-lg transition-all ${period === "total" ? "bg-white text-emerald-600" : "text-white"
              }`}
          >
            总榜
          </button>
        </div>

        {/* Scope Filters */}
        <div className="flex gap-2">
          <button
            onClick={() => setScope("all")}
            className={`px-4 py-1.5 rounded-full text-sm transition-all ${scope === "all" ? "bg-white text-emerald-600" : "bg-white/20 text-white"
              }`}
          >
            全校
          </button>
          <button
            onClick={() => setScope("class")}
            className={`px-4 py-1.5 rounded-full text-sm transition-all ${scope === "class" ? "bg-white text-emerald-600" : "bg-white/20 text-white"
              }`}
          >
            班级
          </button>
          <button
            onClick={() => setScope("friends")}
            className={`px-4 py-1.5 rounded-full text-sm transition-all ${scope === "friends" ? "bg-white text-emerald-600" : "bg-white/20 text-white"
              }`}
          >
            好友
          </button>
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="px-6 py-8 bg-white">
        <div className="flex items-end justify-center gap-4 mb-4">
          {/* Second Place */}
          {rankings[1] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center flex-1"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-white text-lg shadow-md mb-2">2</div>
              <p className="text-sm text-gray-800 mb-1">{rankings[1].name}</p>
              <p className="text-lg text-emerald-600">{rankings[1].points}</p>
              <div className="w-full h-20 bg-gradient-to-br from-gray-300 to-gray-400 rounded-t-xl mt-2"></div>
            </motion.div>
          )}

          {/* First Place */}
          {rankings[0] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center flex-1"
            >
              <Trophy className="w-6 h-6 text-amber-500 mb-2" />
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white text-lg shadow-lg mb-2">1</div>
              <p className="text-sm text-gray-800 mb-1">{rankings[0].name}</p>
              <p className="text-xl text-emerald-600">{rankings[0].points}</p>
              <div className="w-full h-28 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-t-xl mt-2"></div>
            </motion.div>
          )}

          {/* Third Place */}
          {rankings[2] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center flex-1"
            >
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center text-white text-lg shadow-md mb-2">3</div>
              <p className="text-sm text-gray-800 mb-1">{rankings[2].name}</p>
              <p className="text-lg text-emerald-600">{rankings[2].points}</p>
              <div className="w-full h-16 bg-gradient-to-br from-orange-400 to-amber-600 rounded-t-xl mt-2"></div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Rankings List */}
      <div className="px-6 pb-4">
        <h2 className="text-sm text-gray-600 mb-3">完整排名</h2>
        <div className="space-y-3">
          {rankings.slice(3).map((user, index) => {
            const actualRank = index + 4;
            return (
              <motion.div
                key={user.rank}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-xl p-4 shadow-sm border flex items-center gap-4 border-gray-100"
              >
                {/* Rank Number */}
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-gray-100 text-gray-600"
                >
                  {user.rank}
                </div>

                {/* User Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-gray-800">{user.name}</p>
                  </div>
                  <p className="text-xs text-gray-500">积分排名</p>
                </div>

                {/* Points */}
                <div className="text-right">
                  <p className="text-lg text-emerald-600">{user.points}</p>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <TrendingUp className="w-3 h-3" />
                    <span>积分</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
