import { Link } from "react-router";
import { Camera, Leaf, Utensils, Lightbulb, Bike, Recycle, Trophy, Flame } from "lucide-react";
import { motion } from "motion/react";

export function HomePage() {
  const quickActions = [
    { icon: Utensils, label: "自带餐具", color: "bg-emerald-100 text-emerald-600" },
    { icon: Lightbulb, label: "关灯关水", color: "bg-blue-100 text-blue-600" },
    { icon: Bike, label: "绿色出行", color: "bg-green-100 text-green-600" },
  ];

  const todayStats = {
    checkins: 3,
    points: 45,
    streak: 7,
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-6 pt-8 pb-12 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <img
              src="https://images.unsplash.com/photo-1579420593648-0deba81fd762?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhc2lhbiUyMHBlcnNvbiUyMHBvcnRyYWl0JTIwaGFwcHl8ZW58MXx8fHwxNzczMjE3OTYyfDA&ixlib=rb-4.1.0&q=80&w=1080"
              alt="User Avatar"
              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
            />
            <div>
              <h1 className="text-lg">早安,环保达人</h1>
              <p className="text-sm text-emerald-100">让我们一起守护地球</p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 justify-end">
              <Flame className="w-5 h-5" />
              <span className="text-xl">{todayStats.streak}</span>
            </div>
            <p className="text-xs text-emerald-100">连续天数</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
            <p className="text-2xl">{todayStats.points}</p>
            <p className="text-sm text-emerald-100">今日积分</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
            <p className="text-2xl">{todayStats.checkins}</p>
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
                className={`flex-1 ${action.color} rounded-xl py-3 px-2 flex flex-col items-center gap-1 shadow-sm`}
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
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-md">
                <Leaf className="w-8 h-8 text-white" />
              </div>
              <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-md">
                <Recycle className="w-8 h-8 text-white" />
              </div>
              <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300">
                <span className="text-xs text-gray-400">+1</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-3">完成3次打卡,获得2个徽章</p>
          </motion.div>
        </Link>
      </div>

      {/* Recent Activities */}
      <div className="px-6 mt-6 pb-6">
        <h2 className="text-lg text-gray-800 mb-3">最近动态</h2>
        <div className="space-y-3">
          {[
            { action: "绿色出行", time: "2小时前", points: 15, icon: Bike },
            { action: "自带餐具", time: "5小时前", points: 10, icon: Utensils },
          ].map((activity, index) => {
            const Icon = activity.icon;
            return (
              <motion.div
                key={index}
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
                    <p className="text-gray-800">{activity.action}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
                <div className="text-emerald-600">+{activity.points}</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
