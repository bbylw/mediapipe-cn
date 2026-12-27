export type TaskCategory = "vision" | "audio" | "text" | "genai" | "decision" | "retrieval";

export interface TaskItem {
  name: string;
  en: string;
  desc: string;
  category: TaskCategory;
}

export interface TaskCategoryMeta {
  id: TaskCategory | "all";
  label: string;
  en: string;
}

export const taskCategories: TaskCategoryMeta[] = [
  { id: "all", label: "全部", en: "ALL" },
  { id: "vision", label: "视觉", en: "Vision" },
  { id: "audio", label: "音频", en: "Audio" },
  { id: "text", label: "文本", en: "Text" },
  { id: "genai", label: "生成式", en: "GenAI" },
  { id: "decision", label: "决策", en: "Decision" },
  { id: "retrieval", label: "检索", en: "Retrieval" },
];

export const categoryStages: Record<TaskCategory, string[]> = {
  vision: ["FRAME", "TENSOR", "MODEL", "RESULT"],
  audio: ["AUDIO", "SPECTRUM", "MODEL", "LABELS"],
  text: ["TEXT", "TOKENS", "MODEL", "VECTOR"],
  genai: ["PROMPT", "TOKENS", "MODEL", "STREAM"],
  decision: ["SIGNALS", "RULES", "ACTION"],
  retrieval: ["QUERY", "EMBED", "INDEX", "DOCS"],
};

export const taskOutputs: Record<string, string> = {
  "Face Detector": "BBOX + 6 KEYS",
  "Face Landmarker": "478 PTS + BLENDSHAPES",
  "Face Stylizer": "STYLIZED FACE",
  "Gesture Recognizer": "GESTURE + 21 PTS",
  "Hand Landmarker": "21 PTS × 2",
  "Holistic Landmarker": "POSE + FACE + HANDS",
  "Image Classifier": "LABEL + SCORE",
  "Image Embedder": "EMBEDDING VECTOR",
  "Image Segmenter": "SEMANTIC MASK",
  "Interactive Segmenter": "MASK + SCORE",
  "Object Detector": "BOXES + CLASSES",
  "Pose Landmarker": "33 PTS × 3",
  "Audio Classifier": "LABEL + SCORE",
  "Audio Embedder": "AUDIO VECTOR",
  "Text Classifier": "LABEL + SCORE",
  "Text Embedder": "TEXT VECTOR",
  "Language Detector": "LANG + SCORE",
  "LLM Inference": "TOKEN STREAM",
  "Image Generation": "IMAGE / LATENTS",
  "Decision Maker": "ACTION + RULE",
  "Semantic Retriever": "DOCS + SCORES",
};

export const tasks: TaskItem[] = [
  {
    name: "人脸检测",
    en: "Face Detector",
    desc: "定位人脸与五官区域，为裁切、门禁与构图提供输入。",
    category: "vision",
  },
  {
    name: "人脸关键点",
    en: "Face Landmarker",
    desc: "478 个三维面部点与表情系数，驱动实时滤镜与虚拟形象。",
    category: "vision",
  },
  {
    name: "人脸风格化",
    en: "Face Stylizer",
    desc: "把面部画面转换为风格化形象，同时保留表情与姿态。",
    category: "vision",
  },
  {
    name: "手势识别",
    en: "Gesture Recognizer",
    desc: "识别常见手势并输出手部关键点，适合无接触交互。",
    category: "vision",
  },
  {
    name: "手部关键点",
    en: "Hand Landmarker",
    desc: "21 个手部点，双手实时跟踪，支持图片与视频流。",
    category: "vision",
  },
  {
    name: "全身关键点",
    en: "Holistic Landmarker",
    desc: "一次推理同时给出姿态、面部与双手关键点。",
    category: "vision",
  },
  {
    name: "图像分类",
    en: "Image Classifier",
    desc: "输出整图级标签与置信度，也可以接入自定义训练模型。",
    category: "vision",
  },
  {
    name: "图像嵌入",
    en: "Image Embedder",
    desc: "生成图像特征向量，用于相似检索、聚类与去重。",
    category: "vision",
  },
  {
    name: "图像分割",
    en: "Image Segmenter",
    desc: "输出语义掩码，分离人像、背景或自定义类别。",
    category: "vision",
  },
  {
    name: "交互式分割",
    en: "Interactive Segmenter",
    desc: "用点或框提示指定目标，得到精细的抠图掩码。",
    category: "vision",
  },
  {
    name: "目标检测",
    en: "Object Detector",
    desc: "检测多类物体的位置与类别，支持视频中的连续跟踪。",
    category: "vision",
  },
  {
    name: "人体姿态",
    en: "Pose Landmarker",
    desc: "33 个身体关键点，支持单人、多人、图片与视频。",
    category: "vision",
  },
  {
    name: "音频分类",
    en: "Audio Classifier",
    desc: "识别环境声音、事件与场景标签，适合端侧音频路由。",
    category: "audio",
  },
  {
    name: "音频嵌入",
    en: "Audio Embedder",
    desc: "提取音频特征向量，用于声音匹配、聚类与检索。",
    category: "audio",
  },
  {
    name: "文本分类",
    en: "Text Classifier",
    desc: "判断情感、主题或意图，适合端侧内容路由与过滤。",
    category: "text",
  },
  {
    name: "文本嵌入",
    en: "Text Embedder",
    desc: "把文本映射为语义向量，支撑本地检索与聚类。",
    category: "text",
  },
  {
    name: "语言检测",
    en: "Language Detector",
    desc: "识别输入文本的语言，便于后续分流与本地化处理。",
    category: "text",
  },
  {
    name: "LLM 推理",
    en: "LLM Inference",
    desc: "在设备上运行小型语言模型，为流式生成与 Agent 工作负载提供本地推理。",
    category: "genai",
  },
  {
    name: "图像生成",
    en: "Image Generation",
    desc: "用条件扩散模型在端侧生成图像，提示词不离开设备。",
    category: "genai",
  },
  {
    name: "决策器",
    en: "Decision Maker",
    desc: "用规则与轻量逻辑编排任务输出，驱动应用内动作。",
    category: "decision",
  },
  {
    name: "语义检索",
    en: "Semantic Retriever",
    desc: "在端侧建立向量索引并检索，适合私有知识库与 RAG。",
    category: "retrieval",
  },
];
