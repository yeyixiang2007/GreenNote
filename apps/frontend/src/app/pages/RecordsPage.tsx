import { useEffect, useMemo, useState } from "react";
import { Filter, ChevronRight, Edit2, Trash2, Camera, FileText } from "lucide-react";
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
  const [filter, setFilter] = useState<"all" | "photo" | "text">("all");
  const [records, setRecords] = useState<Array<{ id: string; type: string; mode: "photo" | "text"; createdAt: string; points: number; description?: string; imageKey?: string }>>([]);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editDesc, setEditDesc] = useState<string>("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const typeText: Record<string, string> = {
    green_travel: "绿色出行",
    reuse: "自带餐具",
    waste_sorting: "垃圾分类",
    clean_plate: "光盘行动",
    save_energy: "节约水电",
    planting: "植树种绿",
  };
  useEffect(() => {
    if (!getToken()) return;
    api.getRecords(filter === "all" ? undefined : filter).then(async (list) => {
      setRecords(list);
      const urls: Record<string, string> = {};
      for (const r of list) {
        if (r.imageKey) {
          try {
            const u = await api.getUploadUrl(r.imageKey);
            urls[r.id] = u.url;
          } catch { }
        }
      }
      setImageUrls(urls);
    }).catch(() => { });
  }, [filter]);
  const filteredRecords = useMemo(() => records, [records]);

  const monthlyStats = {
    total: filteredRecords.length,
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

              {/* imageKey 预览 */}
              {record.imageKey && imageUrls[record.id] && (
                <img
                  src={imageUrls[record.id]}
                  alt={record.type}
                  className="w-full h-40 object-cover rounded-xl mb-3 cursor-pointer"
                  onClick={() => setPreviewId(record.id)}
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
