import { useState } from "react";
import { Filter, ChevronRight, Edit2, Trash2, Camera, FileText } from "lucide-react";
import { motion } from "motion/react";

export function RecordsPage() {
  const [filter, setFilter] = useState<"all" | "photo" | "text">("all");

  const records = [
    {
      id: 1,
      type: "绿色出行",
      mode: "photo",
      date: "2026-03-11",
      time: "14:30",
      points: 15,
      image: "https://images.unsplash.com/photo-1760281853653-040ffdc445a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiaWN5Y2xlJTIwZ3JlZW4lMjB0cmFuc3BvcnRhdGlvbnxlbnwxfHx8fDE3NzMyMTc5NjJ8MA&ixlib=rb-4.1.0&q=80&w=1080",
      description: "今天骑自行车上班",
    },
    {
      id: 2,
      type: "自带餐具",
      mode: "text",
      date: "2026-03-11",
      time: "12:00",
      points: 10,
      description: "午餐使用自带饭盒,减少一次性餐具",
    },
    {
      id: 3,
      type: "垃圾分类",
      mode: "photo",
      date: "2026-03-10",
      time: "18:45",
      points: 10,
      image: "https://images.unsplash.com/photo-1759868412016-8b7da190992a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZWN5Y2xpbmclMjBzdXN0YWluYWJsZSUyMGxpdmluZ3xlbnwxfHx8fDE3NzMyMTc5NjJ8MA&ixlib=rb-4.1.0&q=80&w=1080",
      description: "正确分类回收垃圾",
    },
    {
      id: 4,
      type: "节约用电",
      mode: "text",
      date: "2026-03-10",
      time: "09:15",
      points: 10,
      description: "离开办公室时关闭空调和电灯",
    },
    {
      id: 5,
      type: "光盘行动",
      mode: "photo",
      date: "2026-03-09",
      time: "12:30",
      points: 10,
      image: "https://images.unsplash.com/photo-1590073139156-861678ba66f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlY28lMjBmcmllbmRseSUyMGdyZWVuJTIwbGVhZiUyMG5hdHVyZXxlbnwxfHx8fDE3NzMyMTc5NjF8MA&ixlib=rb-4.1.0&q=80&w=1080",
      description: "今天的午餐全部吃完,没有浪费",
    },
  ];

  const filteredRecords = records.filter((record) => {
    if (filter === "all") return true;
    return record.mode === filter;
  });

  const monthlyStats = {
    total: records.length,
    carbon: 125, // kg
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-6 py-6 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl mb-4">打卡记录</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
            <p className="text-2xl">{monthlyStats.total}</p>
            <p className="text-sm text-emerald-100">本月打卡</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
            <p className="text-2xl">{monthlyStats.carbon}</p>
            <p className="text-sm text-emerald-100">减碳量(kg)</p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white px-6 py-4 border-b border-gray-200 sticky top-[160px] z-10">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-500" />
          <div className="flex gap-2 flex-1">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-1.5 rounded-full text-sm transition-all ${filter === "all"
                  ? "bg-emerald-500 text-white"
                  : "bg-gray-100 text-gray-600"
                }`}
            >
              全部
            </button>
            <button
              onClick={() => setFilter("photo")}
              className={`px-4 py-1.5 rounded-full text-sm transition-all flex items-center gap-1 ${filter === "photo"
                  ? "bg-emerald-500 text-white"
                  : "bg-gray-100 text-gray-600"
                }`}
            >
              <Camera className="w-4 h-4" />
              图片
            </button>
            <button
              onClick={() => setFilter("text")}
              className={`px-4 py-1.5 rounded-full text-sm transition-all flex items-center gap-1 ${filter === "text"
                  ? "bg-emerald-500 text-white"
                  : "bg-gray-100 text-gray-600"
                }`}
            >
              <FileText className="w-4 h-4" />
              文字
            </button>
          </div>
        </div>
      </div>

      {/* Records List */}
      <div className="px-6 py-4 space-y-4">
        {filteredRecords.map((record, index) => (
          <motion.div
            key={record.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          >
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs">
                      {record.type}
                    </span>
                    {record.mode === "photo" ? (
                      <Camera className="w-4 h-4 text-gray-400" />
                    ) : (
                      <FileText className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    {record.date} {record.time}
                  </p>
                </div>
                <div className="text-emerald-600">+{record.points}</div>
              </div>

              {record.image && (
                <img
                  src={record.image}
                  alt={record.type}
                  className="w-full h-40 object-cover rounded-xl mb-3"
                />
              )}

              <p className="text-gray-800 mb-3">{record.description}</p>

              <div className="flex gap-2 pt-3 border-t border-gray-100">
                <button className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:text-emerald-600 transition-colors">
                  <Edit2 className="w-4 h-4" />
                  <span className="text-sm">编辑</span>
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:text-red-600 transition-colors">
                  <Trash2 className="w-4 h-4" />
                  <span className="text-sm">删除</span>
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:text-emerald-600 transition-colors">
                  <span className="text-sm">详情</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filteredRecords.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-12 h-12 text-gray-400" />
          </div>
          <p className="text-gray-500 mb-4">暂无打卡记录</p>
          <button className="px-6 py-2 bg-emerald-500 text-white rounded-full">
            去打卡
          </button>
        </div>
      )}
    </div>
  );
}
