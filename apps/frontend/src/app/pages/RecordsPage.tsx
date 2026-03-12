import { useEffect as useEff, useMemo, useState } from "react";
import { Filter, ChevronRight, Edit2, Trash2, Camera, FileText, Search } from "lucide-react";
import { motion } from "motion/react";
import { api, getToken } from "@/lib/api";
import { useNavigate } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "../components/ui/alert-dialog";

export function RecordsPage() {
  const navigate = useNavigate();
  const DEFAULT_IMAGE =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1080' height='810' viewBox='0 0 1080 810'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23a7f3d0'/><stop offset='1' stop-color='%2306b6d4'/></linearGradient></defs><rect width='1080' height='810' fill='url(%23g)'/><circle cx='540' cy='405' r='220' fill='%23ffffff' opacity='0.15'/><circle cx='540' cy='405' r='140' fill='%23ffffff' opacity='0.18'/><g transform='translate(540,405)'><path d='M-20,-80 C-40,-20 -20,60 0,100 C20,60 40,-20 20,-80 Z' fill='%23ffffff' opacity='0.9'/><path d='M0,100 C-10,80 -40,40 -90,20 C-60,50 -30,80 0,100 Z' fill='%23ffffff' opacity='0.6'/></g></svg>";
  const [filter, setFilter] = useState<"all" | "photo" | "text">("all");
  const [records, setRecords] = useState<Array<{ id: string; type: string; mode: "photo" | "text"; createdAt: string; points: number; description?: string; imageKey?: string }>>([]);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [visibleCount, setVisibleCount] = useState<number>(10);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editDesc, setEditDesc] = useState<string>("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [carbonPerPointKg, setCarbonPerPointKg] = useState<number>(1);
  const typeText: Record<string, string> = {
    green_travel: "绿色出行",
    reuse: "自带餐具",
    waste_sorting: "垃圾分类",
    clean_plate: "光盘行动",
    save_energy: "节约水电",
    planting: "植树种绿",
  };
  useEff(() => {
    if (!getToken()) return;
    setVisibleCount(10);
    setImageUrls({});
    api.getRecords(filter === "all" ? undefined : filter)
      .then((list) => {
        setRecords(list);
      })
      .catch(() => { });
    api.stats().then((s: any) => {
      const v = typeof s?.carbonPerPointKg === "number" ? s.carbonPerPointKg : parseFloat(String(s?.carbonPerPointKg || "1"));
      if (!isNaN(v) && v > 0) setCarbonPerPointKg(v);
    }).catch(() => { });
  }, [filter]);
  const filteredRecords = useMemo(() => records, [records]);

  useEff(() => {
    const subset = filteredRecords.slice(0, visibleCount);
    const pending = subset.filter((r) => r.imageKey && !imageUrls[r.id]);
    if (pending.length === 0) return;
    const tasks = pending.map((r) =>
      api
        .getUploadUrl(r.imageKey!)
        .then((u) => ({ id: r.id, url: u.url }))
        .catch(() => null)
    );
    Promise.all(tasks).then((arr) => {
      const urls: Record<string, string> = {};
      for (const it of arr) {
        if (it && it.url) urls[it.id] = it.url;
      }
      if (Object.keys(urls).length > 0) {
        setImageUrls((prev) => ({ ...prev, ...urls }));
      }
    });
  }, [filteredRecords, visibleCount]);

  const monthlyStats = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    let total = 0;
    let points = 0;
    for (const r of filteredRecords) {
      const t = new Date(r.createdAt);
      if (t.getFullYear() === y && t.getMonth() === m) {
        total += 1;
        points += r.points || 0;
      }
    }
    const carbon = Math.round((points * carbonPerPointKg + Number.EPSILON) * 100) / 100;
    return { total, carbon };
  }, [filteredRecords, carbonPerPointKg]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-6 py-6 sticky top-0 z-10 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl">打卡记录</h1>
          <button
            aria-label="查找记录"
            title="查找记录"
            onClick={() => setSearchOpen(true)}
            className="p-2 rounded-lg hover:bg-white/20 transition-colors"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>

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
        {filteredRecords.slice(0, visibleCount).map((record, index) => (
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
                      {typeText[record.type] || record.type}
                    </span>
                    {record.mode === "photo" ? (
                      <button
                        onClick={() => {
                          if (record.imageKey && imageUrls[record.id]) setPreviewId(record.id);
                        }}
                        title="预览图片"
                      >
                        <Camera className="w-4 h-4 text-gray-400" />
                      </button>
                    ) : (
                      <FileText className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    {new Date(record.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="text-emerald-600">+{record.points}</div>
              </div>

              {record.imageKey && imageUrls[record.id] && (
                <img
                  src={imageUrls[record.id]}
                  alt={record.type}
                  className="w-full h-40 object-cover rounded-xl mb-3 cursor-pointer"
                  onClick={() => setPreviewId(record.id)}
                />
              )}
              {!record.imageKey && record.mode === "photo" && (
                <img
                  src={DEFAULT_IMAGE}
                  alt={record.type}
                  className="w-full h-40 object-cover rounded-xl mb-3"
                />
              )}

              <p className="text-gray-800 mb-3">{record.description}</p>

              <div className="flex gap-2 pt-3 border-t border-gray-100">
                <button
                  onClick={() => {
                    setEditId(record.id);
                    setEditDesc(record.description || "");
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:text-emerald-600 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                  <span className="text-sm">编辑</span>
                </button>
                <button
                  onClick={() => setDeleteId(record.id)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="text-sm">删除</span>
                </button>
                <button
                  onClick={() => setDetailId(record.id)}
                  className="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:text-emerald-600 transition-colors"
                >
                  <span className="text-sm">详情</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
        {filteredRecords.length > visibleCount && (
          <div className="flex justify-center">
            <button
              onClick={() => setVisibleCount((v) => Math.min(v + 10, filteredRecords.length))}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200"
            >
              继续预览
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {filteredRecords.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-12 h-12 text-gray-400" />
          </div>
          <p className="text-gray-500 mb-4">暂无打卡记录</p>
          <button
            onClick={() => {
              if (!getToken()) {
                navigate("/profile");
              } else {
                navigate("/checkin");
              }
            }}
            className="px-6 py-2 bg-emerald-500 text-white rounded-full"
          >
            去打卡
          </button>
        </div>
      )}

      <Dialog open={!!previewId} onOpenChange={(v) => !v && setPreviewId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>图片预览</DialogTitle>
            <DialogDescription></DialogDescription>
          </DialogHeader>
          {previewId && imageUrls[previewId] && (
            <img
              src={imageUrls[previewId]}
              alt="预览"
              className="w-full max-h-[60vh] object-contain rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Search Panel */}
      <Dialog open={searchOpen} onOpenChange={(v) => setSearchOpen(v)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>查找记录</DialogTitle>
            <DialogDescription>按描述、类型或时间关键字搜索</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="输入关键词（例如：绿色出行、垃圾分类、2026-03）"
              className="w-full border border-gray-300 rounded-md p-2"
            />
            <div className="max-h-[50vh] overflow-y-auto space-y-2">
              {(() => {
                const q = searchQuery.trim().toLowerCase();
                const list = records.filter((r) => {
                  if (!q) return false;
                  const desc = (r.description || "").toLowerCase();
                  const type = (typeText[r.type] || r.type || "").toLowerCase();
                  const time = new Date(r.createdAt).toLocaleString().toLowerCase();
                  return desc.includes(q) || type.includes(q) || time.includes(q);
                });
                if (q && list.length === 0) {
                  return <p className="text-sm text-gray-500">未找到匹配的记录</p>;
                }
                return list.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setDetailId(r.id);
                      setSearchOpen(false);
                    }}
                    className="w-full text-left bg-gray-50 hover:bg-gray-100 rounded-lg p-3 border border-gray-200"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs">
                        {typeText[r.type] || r.type}
                      </span>
                      <span className="text-emerald-600">+{r.points}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(r.createdAt).toLocaleString()}
                    </p>
                    {r.description && (
                      <p className="text-sm text-gray-800 mt-1 line-clamp-2">{r.description}</p>
                    )}
                  </button>
                ));
              })()}
            </div>
          </div>
          <DialogFooter>
            <button
              onClick={() => setSearchOpen(false)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
            >
              关闭
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!detailId} onOpenChange={(v) => !v && setDetailId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>记录详情</DialogTitle>
            <DialogDescription></DialogDescription>
          </DialogHeader>
          {detailId && (
            <div className="space-y-3">
              {(() => {
                const r = records.find((x) => x.id === detailId);
                if (!r) return null;
                return (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs">
                        {typeText[r.type] || r.type}
                      </span>
                      <span className="text-emerald-600">+{r.points}</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {new Date(r.createdAt).toLocaleString()}
                    </p>
                    {r.imageKey && imageUrls[r.id] && (
                      <img
                        src={imageUrls[r.id]}
                        alt="预览"
                        className="w-full max-h-[50vh] object-contain rounded-lg"
                      />
                    )}
                    <p className="text-gray-800">{r.description}</p>
                  </div>
                );
              })()}
            </div>
          )}
          <DialogFooter></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editId} onOpenChange={(v) => !v && setEditId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑记录</DialogTitle>
            <DialogDescription></DialogDescription>
          </DialogHeader>
          <textarea
            value={editDesc}
            onChange={(e) => setEditDesc(e.target.value)}
            rows={5}
            className="w-full border border-gray-300 rounded-md p-3"
            placeholder="请输入描述"
          />
          <DialogFooter>
            <button
              onClick={async () => {
                if (!editId) return;
                try {
                  await api.updateRecord(editId, { description: editDesc || undefined });
                  const list = await api.getRecords(filter === "all" ? undefined : filter);
                  setRecords(list);
                  setEditId(null);
                } catch {
                  alert("更新失败");
                }
              }}
              className="px-4 py-2 bg-emerald-500 text-white rounded-md"
            >
              保存
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除该记录？</AlertDialogTitle>
            <AlertDialogDescription>此操作不可撤销</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteId(null)}>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!deleteId) return;
                try {
                  await api.deleteRecord(deleteId);
                  const list = await api.getRecords(filter === "all" ? undefined : filter);
                  setRecords(list);
                  setDeleteId(null);
                } catch {
                  alert("删除失败");
                }
              }}
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
