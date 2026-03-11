import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Camera, Image as ImageIcon, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api, getToken } from "@/lib/api";

export function CheckinPage() {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [mode, setMode] = useState<"photo" | "text">("photo");
  const [description, setDescription] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [awardedPoints, setAwardedPoints] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const actionTypes = [
    { id: "disposable", label: "减少一次性用品", icon: "🥤" },
    { id: "water", label: "节约水电", icon: "💧" },
    { id: "transport", label: "绿色出行", icon: "🚴" },
    { id: "recycle", label: "垃圾分类", icon: "♻️" },
    { id: "food", label: "光盘行动", icon: "🍽️" },
    { id: "plant", label: "植树种绿", icon: "🌱" },
  ];

  const quickPhrases = [
    "今天自带饭盒吃饭",
    "离开办公室关了空调",
    "骑自行车上班",
    "正确进行垃圾分类",
  ];

  const typeMap: Record<string, string> = {
    disposable: "reuse",
    water: "save_energy",
    transport: "green_travel",
    recycle: "waste_sorting",
    food: "clean_plate",
    plant: "planting",
  };

  const handleSubmit = async () => {
    if (!selectedType) return;
    if (!getToken()) {
      navigate("/profile");
      return;
    }
    const backendType = typeMap[selectedType] || selectedType;
    const modeVal = mode === "photo" ? "photo" : "text";
    try {
      let imageKey: string | undefined;
      if (modeVal === "photo" && selectedFile) {
        const allowed = ["image/jpeg", "image/png", "image/gif"];
        if (!allowed.includes(selectedFile.type)) {
          alert("仅支持 JPEG/PNG/GIF 图片");
          return;
        }
        if (selectedFile.size > 5 * 1024 * 1024) {
          alert("图片大小不能超过 5MB");
          return;
        }
        setUploading(true);
        const sign = await api.signUpload(selectedFile.name, selectedFile.type || "application/octet-stream");
        await fetch(sign.url, {
          method: "PUT",
          headers: { "Content-Type": selectedFile.type || "application/octet-stream" },
          body: selectedFile,
        });
        imageKey = sign.key;
      }
      const res = await api.createCheckin(backendType, modeVal, description || undefined, imageKey);
      setAwardedPoints((res as any)?.points ?? 0);
      setShowSuccess(true);
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-6 py-6 sticky top-0 z-10 shadow-md">
        <div className="flex items-center justify-between">
          <button onClick={() => navigate(-1)}>
            <X className="w-6 h-6" />
          </button>
          <h1 className="text-lg">低碳打卡</h1>
          <div className="w-6"></div>
        </div>
      </div>

      {/* Action Type Selection */}
      <div className="px-6 py-4 bg-white border-b border-gray-200">
        <p className="text-sm text-gray-600 mb-3">选择低碳行为</p>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {actionTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full border-2 transition-all ${selectedType === type.id
                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                : "border-gray-200 bg-white text-gray-700"
                }`}
            >
              <span className="mr-1">{type.icon}</span>
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="px-6 py-4 bg-white border-b border-gray-200">
        <div className="flex gap-2 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setMode("photo")}
            className={`flex-1 py-2 rounded-md transition-all flex items-center justify-center gap-2 ${mode === "photo" ? "bg-white shadow-sm text-emerald-600" : "text-gray-600"
              }`}
          >
            <Camera className="w-4 h-4" />
            拍照打卡
          </button>
          <button
            onClick={() => setMode("text")}
            className={`flex-1 py-2 rounded-md transition-all flex items-center justify-center gap-2 ${mode === "text" ? "bg-white shadow-sm text-emerald-600" : "text-gray-600"
              }`}
          >
            <ImageIcon className="w-4 h-4" />
            文字打卡
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="px-6 py-6">
        <AnimatePresence mode="wait">
          {mode === "photo" ? (
            <motion.div
              key="photo"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="bg-gray-200 rounded-2xl aspect-[4/3] flex items-center justify-center mb-4 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1760281853653-040ffdc445a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiaWN5Y2xlJTIwZ3JlZW4lMjB0cmFuc3BvcnRhdGlvbnxlbnwxfHx8fDE3NzMyMTc5NjJ8MA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex gap-3 mb-4">
                <button className="flex-1 bg-emerald-500 text-white py-3 rounded-xl flex items-center justify-center gap-2">
                  <Camera className="w-5 h-5" />
                  拍照
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl flex items-center justify-center gap-2"
                >
                  <ImageIcon className="w-5 h-5" />
                  相册
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setSelectedFile(f);
                }}
              />
              <textarea
                placeholder="添加简短描述..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-gray-300 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
                rows={3}
              />
            </motion.div>
          ) : (
            <motion.div
              key="text"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <textarea
                placeholder="分享你的低碳行为..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-gray-300 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 mb-4"
                rows={8}
              />
              <p className="text-sm text-gray-600 mb-2">快捷短语</p>
              <div className="flex flex-wrap gap-2">
                {quickPhrases.map((phrase, index) => (
                  <button
                    key={index}
                    onClick={() => setDescription(phrase)}
                    className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm border border-emerald-200"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Submit Button */}
      <div className="fixed bottom-20 left-0 right-0 px-6 py-4 bg-white border-t border-gray-200">
        <button
          onClick={handleSubmit}
          disabled={!selectedType}
          className={`w-full py-4 rounded-xl text-white transition-all ${selectedType
            ? "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg"
            : "bg-gray-300"
            }`}
        >
          提交打卡
        </button>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-3xl p-8 mx-6 text-center"
            >
              <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl text-gray-800 mb-2">打卡成功!</h3>
              <p className="text-emerald-600 text-lg mb-1">+{awardedPoints ?? 0} 积分</p>
              <p className="text-sm text-gray-500">继续坚持,为地球出一份力</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
