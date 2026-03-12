import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "@/lib/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Edit2, Trash2, ChevronRight, Shield, Check, X } from "lucide-react";
import { motion } from "motion/react";

type AdminUser = { id: string; email: string; name: string | null; createdAt: string; totalCheckins: number; totalPoints: number };
type AdminRecord = { id: string; type: string; mode: "photo" | "text"; createdAt: string; points: number; description?: string; imageKey?: string };

export function AdminPage() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [query, setQuery] = useState<string>("");
  const [users, setUsers] = useState<Array<AdminUser>>([]);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [records, setRecords] = useState<Array<AdminRecord>>([]);
  const [editUserName, setEditUserName] = useState<string>("");
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editingDesc, setEditingDesc] = useState<string>("");

  useEffect(() => {
    api.adminMe().then((r: any) => {
      const ok = !!r?.isAdmin;
      setIsAdmin(ok);
      if (!ok) navigate("/profile");
    }).catch(() => navigate("/profile"));
  }, [navigate]);

  useEffect(() => {
    if (!isAdmin) return;
    api.adminListUsers(query || undefined).then(setUsers).catch(() => setUsers([]));
  }, [isAdmin, query]);

  const typeText: Record<string, string> = {
    green_travel: "绿色出行",
    reuse: "自带餐具",
    waste_sorting: "垃圾分类",
    clean_plate: "光盘行动",
    save_energy: "节约水电",
    planting: "植树种绿",
  };

  const filteredUsers = useMemo(() => {
    if (!query) return users;
    const q = query.toLowerCase();
    return users.filter((u) => ((u.name || "") + u.email).toLowerCase().includes(q));
  }, [users, query]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-6 sticky top-0 z-10 shadow-md">
        <div className="flex items-center justify-between">
          <h1 className="text-lg flex items-center gap-2"><Shield className="w-5 h-5" /> 管理员面板</h1>
          <button onClick={() => navigate(-1)} className="px-3 py-1.5 bg-white/20 rounded-md">返回</button>
        </div>
      </div>

      <div className="px-6 py-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Input placeholder="搜索用户（邮箱/昵称）" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="space-y-2">
            {filteredUsers.map((u) => (
              <motion.div
                key={u.id}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="flex items-center justify-between rounded-xl border border-gray-200 p-3 bg-white"
              >
                <div className="min-w-0">
                  <p className="text-sm text-gray-800 truncate">{u.name || u.email}</p>
                  <p className="text-xs text-gray-500 truncate">{u.email}</p>
                  <p className="text-xs text-gray-500 mt-1">打卡 {u.totalCheckins} · 积分 {u.totalPoints}</p>
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
                  <button
                    onClick={() => {
                      setSelectedUser(u);
                      setEditUserName(u.name || "");
                      api.adminGetUserRecords(u.id).then(setRecords).catch(() => setRecords([]));
                    }}
                    className="w-9 h-9 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200 flex items-center justify-center"
                    aria-label="查看记录"
                    title="查看记录"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setEditUserName(u.name || "");
                      setSelectedUser(u);
                    }}
                    className="w-9 h-9 bg-white text-gray-700 rounded-md border border-gray-200 flex items-center justify-center"
                    aria-label="编辑昵称"
                    title="编辑昵称"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={async () => {
                      if (!confirm(`确定删除用户 ${u.email} 吗？该操作不可恢复`)) return;
                      try {
                        await api.adminDeleteUser(u.id);
                        setUsers((prev) => prev.filter((x) => x.id !== u.id));
                      } catch { }
                    }}
                    className="w-9 h-9 bg-red-50 text-red-600 rounded-md border border-red-200 flex items-center justify-center"
                    aria-label="删除用户"
                    title="删除用户"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
            {filteredUsers.length === 0 && <p className="text-sm text-gray-500">暂无用户</p>}
          </div>
        </motion.div>
      </div>

      <Dialog open={!!selectedUser} onOpenChange={(v) => !v && setSelectedUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>用户管理</DialogTitle>
            <DialogDescription>{selectedUser?.email}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                value={editUserName}
                onChange={(e) => setEditUserName(e.target.value.slice(0, 20))}
                placeholder="编辑昵称"
                maxLength={20}
              />
              <button
                onClick={async () => {
                  if (!selectedUser) return;
                  try {
                    const v = editUserName.trim().slice(0, 20);
                    await api.adminUpdateUserName(selectedUser.id, v);
                    setUsers((prev) => prev.map((u) => u.id === selectedUser.id ? { ...u, name: v || null } : u));
                  } catch { }
                }}
                className="px-3 py-1.5 bg-emerald-500 text-white rounded-md"
              >
                保存
              </button>
            </div>
            <div className="max-h-[50vh] overflow-y-auto space-y-2">
              {records.map((r) => (
                <div key={r.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs">
                      {typeText[r.type] || r.type}
                    </span>
                    <span className="text-xs text-gray-500">{new Date(r.createdAt).toLocaleString()} · +{r.points}</span>
                  </div>
                  {editingRecordId === r.id ? (
                    <div className="mt-2 flex items-center gap-2">
                      <Input value={editingDesc} onChange={(e) => setEditingDesc(e.target.value)} placeholder="描述" />
                      <button
                        onClick={async () => {
                          try {
                            await api.adminUpdateRecord(r.id, { description: editingDesc });
                            setRecords((prev) => prev.map((x) => x.id === r.id ? { ...x, description: editingDesc } : x));
                            if (selectedUser) {
                              try {
                                const fresh = await api.adminGetUserRecords(selectedUser.id);
                                setRecords(fresh);
                              } catch { }
                            }
                            setEditingRecordId(null);
                            setEditingDesc("");
                          } catch { }
                        }}
                        className="w-9 h-9 bg-emerald-500 text-white rounded-md flex items-center justify-center"
                        aria-label="保存"
                        title="保存"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingRecordId(null);
                          setEditingDesc("");
                        }}
                        className="w-9 h-9 bg-gray-100 text-gray-700 rounded-md flex items-center justify-center"
                        aria-label="取消"
                        title="取消"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-700 mt-2">{r.description || "（无描述）"}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => {
                        setEditingRecordId(r.id);
                        setEditingDesc(r.description || "");
                      }}
                      className="px-3 h-9 bg-white text-gray-700 rounded-md border border-gray-200 flex items-center gap-1"
                      aria-label="编辑"
                      title="编辑"
                    >
                      <Edit2 className="w-4 h-4" /> 编辑
                    </button>
                    <button
                      onClick={async () => {
                        if (!confirm("确定删除该记录吗？")) return;
                        try {
                          await api.adminDeleteRecord(r.id);
                          setRecords((prev) => prev.filter((x) => x.id !== r.id));
                          setUsers((prev) =>
                            prev.map((u) =>
                              u.id === (selectedUser?.id || "")
                                ? {
                                  ...u,
                                  totalCheckins: Math.max(0, u.totalCheckins - 1),
                                  totalPoints: Math.max(0, u.totalPoints - r.points),
                                }
                                : u
                            )
                          );
                          setSelectedUser((prev) =>
                            prev
                              ? {
                                ...prev,
                                totalCheckins: Math.max(0, prev.totalCheckins - 1),
                                totalPoints: Math.max(0, prev.totalPoints - r.points),
                              }
                              : prev
                          );
                        } catch { }
                      }}
                      className="px-3 h-9 bg-red-50 text-red-600 rounded-md border border-red-200 flex items-center gap-1"
                      aria-label="删除"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" /> 删除
                    </button>
                  </div>
                </div>
              ))}
              {records.length === 0 && <p className="text-sm text-gray-500">该用户暂无记录</p>}
            </div>
          </div>
          <DialogFooter>
            <button onClick={() => setSelectedUser(null)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md">关闭</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
