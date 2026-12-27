import "./style.css";
import { PoseDemo } from "./demo";
import { renderPoseFigure } from "./hero";
import { categoryStages, taskCategories, taskOutputs, tasks } from "./data";
import type { TaskCategory } from "./data";

const must = <T extends Element>(selector: string): T => {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error(`Missing element: ${selector}`);
  return node;
};

/* ---------- header, navigation and trace rail ---------- */

const menuBtn = must<HTMLButtonElement>("#menu-btn");
const nav = must<HTMLElement>("#site-nav");
const masthead = must<HTMLElement>("#masthead");
const traceRail = must<HTMLElement>("#trace-rail");

function setMenu(open: boolean) {
  menuBtn.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("is-open", open);
}

menuBtn.addEventListener("click", () => {
  setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
});

nav.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) setMenu(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuBtn.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Node)) return;
  if (menuBtn.getAttribute("aria-expanded") === "true" && !masthead.contains(event.target)) {
    setMenu(false);
  }
});

const desktopQuery = window.matchMedia("(min-width: 901px)");
desktopQuery.addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

const navLinks = Array.from(nav.querySelectorAll<HTMLAnchorElement>("a[data-nav]"));
const sectionIds = navLinks.map((link) => link.dataset.nav ?? "").filter(Boolean);
const railNodes = Array.from(traceRail.querySelectorAll<HTMLElement>("[data-rail-node]"));

let scrollQueued = false;
function updateScrollState() {
  scrollQueued = false;
  const scrollY = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
  document.documentElement.style.setProperty("--scroll", progress.toFixed(4));
  traceRail.style.setProperty("--trace", progress.toFixed(4));
  masthead.classList.toggle("is-scrolled", scrollY > 8);

  const probe = masthead.offsetHeight + 160;
  let active = "";
  for (const id of sectionIds) {
    const section = document.getElementById(id);
    if (!section) continue;
    const rect = section.getBoundingClientRect();
    if (rect.top <= probe && rect.bottom > probe) active = id;
  }

  for (const link of navLinks) {
    const isActive = link.dataset.nav === active;
    link.classList.toggle("is-active", isActive);
    if (isActive) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }

  for (const node of railNodes) {
    node.classList.toggle("is-active", node.dataset.railNode === (active || "top"));
  }

  traceRail.classList.toggle("is-paper", active === "solutions" || active === "models");
}

window.addEventListener(
  "scroll",
  () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateScrollState);
  },
  { passive: true },
);
updateScrollState();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* Pause decorative motion when a section leaves the viewport. */
if ("IntersectionObserver" in window) {
  const motionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle("is-paused", !entry.isIntersecting);
        const wires = entry.target.querySelector<SVGSVGElement>(".graph-wires");
        if (wires) {
          if (entry.isIntersecting && !reduceMotion.matches) wires.unpauseAnimations();
          else wires.pauseAnimations();
        }
      }
    },
    { rootMargin: "180px 0px" },
  );
  document.querySelectorAll<HTMLElement>(".hero, .section").forEach((section) => {
    motionObserver.observe(section);
  });
}

/* ---------- solutions stream ---------- */

const filterRoot = must<HTMLElement>("#task-filter");
const taskList = must<HTMLElement>("#task-list");
const taskCount = must<HTMLElement>("#task-count");
let activeCategory: TaskCategory | "all" = "vision";

const categoryLabels = new Map(taskCategories.map((category) => [category.id, category]));
const categoryCount = new Map<string, number>();
for (const task of tasks) {
  categoryCount.set(task.category, (categoryCount.get(task.category) ?? 0) + 1);
}

function makeFilterButtons() {
  for (const category of taskCategories) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "task-filter__btn";
    button.dataset.category = category.id;
    button.setAttribute("aria-pressed", String(category.id === activeCategory));

    const en = document.createElement("span");
    en.className = "task-filter__en mono";
    en.textContent = category.en;

    const cn = document.createElement("span");
    cn.className = "task-filter__cn";
    cn.textContent = category.label;

    const count = document.createElement("span");
    count.className = "task-filter__count mono";
    count.textContent = String(
      category.id === "all" ? tasks.length : (categoryCount.get(category.id) ?? 0),
    );

    button.append(en, cn, count);
    button.addEventListener("click", () => {
      activeCategory = category.id;
      for (const item of filterRoot.querySelectorAll<HTMLButtonElement>("button")) {
        item.setAttribute("aria-pressed", String(item.dataset.category === activeCategory));
      }
      renderTasks();
    });
    filterRoot.append(button);
  }
}

function renderTasks() {
  const visible =
    activeCategory === "all" ? tasks : tasks.filter((task) => task.category === activeCategory);
  taskList.replaceChildren();

  visible.forEach((task, index) => {
    const item = document.createElement("article");
    item.className = "stream-row";
    item.style.setProperty("--i", String(index));

    const indexEl = document.createElement("span");
    indexEl.className = "stream-row__index";
    indexEl.textContent = String(index + 1).padStart(2, "0");

    const name = document.createElement("div");
    name.className = "stream-row__name";
    const heading = document.createElement("h3");
    heading.textContent = task.name;
    const english = document.createElement("em");
    english.textContent = task.en;
    heading.append(english);
    const desc = document.createElement("p");
    desc.textContent = task.desc;
    name.append(heading, desc);

    const category = document.createElement("span");
    category.className = "stream-row__cat";
    category.textContent = categoryLabels.get(task.category)?.en.toUpperCase() ?? "";

    const path = document.createElement("div");
    path.className = "path";
    path.setAttribute("aria-hidden", "true");
    for (const stage of categoryStages[task.category]) {
      const node = document.createElement("span");
      node.className = "path__node";
      const dot = document.createElement("i");
      const label = document.createElement("em");
      label.textContent = stage;
      node.append(dot, label);
      path.append(node);
    }

    const output = document.createElement("span");
    output.className = "stream-row__out";
    output.textContent = taskOutputs[task.en] ?? "RESULT";

    item.append(indexEl, name, category, path, output);
    taskList.append(item);
  });

  const meta = activeCategory === "all" ? null : categoryLabels.get(activeCategory);
  taskCount.textContent = `${meta ? meta.en.toUpperCase() : "ALL"} / ${visible.length} TASKS`;
}

makeFilterButtons();
renderTasks();

/* ---------- platforms delegate selector ---------- */

const delegateButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>(".delegate-btn[data-delegate]"),
);
const platformRows = Array.from(document.querySelectorAll<HTMLElement>(".platform-row"));
const delegateNote = must<HTMLElement>("#delegate-note");
const delegateNotes: Record<string, string> = {
  GPU: "优先使用 GPU 加速的节点",
  CPU: "确定性执行，兼容性最广",
  NPU: "把推理交给设备专用加速器",
};

for (const button of delegateButtons) {
  button.addEventListener("click", () => {
    const delegate = button.dataset.delegate ?? "GPU";
    for (const item of delegateButtons) {
      item.setAttribute("aria-pressed", String(item === button));
    }
    for (const row of platformRows) {
      const supports = (row.dataset.delegates ?? "").split(" ");
      row.classList.toggle("is-dimmed", !supports.includes(delegate));
      for (const badge of row.querySelectorAll<HTMLElement>("[data-d]")) {
        badge.classList.toggle("is-on", badge.dataset.d === delegate);
      }
    }
    delegateNote.textContent = delegateNotes[delegate] ?? "";
  });
}

const initialDelegate = delegateButtons.find(
  (button) => button.getAttribute("aria-pressed") === "true",
);
initialDelegate?.click();

/* ---------- framework calculator inspector ---------- */

interface CalculatorInfo {
  index: string;
  name: string;
  desc: string;
  input: string;
  output: string;
  timing: string;
  code: string;
}

const calculatorData: Record<string, CalculatorInfo> = {
  camera: {
    index: "01",
    name: "Camera",
    desc: "从摄像头或图片读取一帧，给画面打上时间戳，再把 Packet 推向后续节点。",
    input: "DEVICE / FRAME",
    output: "IMAGE: frame",
    timing: "STREAM / SYNC",
    code: 'node {\n  calculator: "Camera"\n  output_stream: "IMAGE:frame"\n}',
  },
  preprocess: {
    index: "02",
    name: "ImageToTensor",
    desc: "旋转、裁剪、缩放并转换色彩空间，把画面变成模型需要的张量，必要时在 GPU 上完成。",
    input: "IMAGE: frame",
    output: "TENSORS: image",
    timing: "GPU / 1 TASK",
    code: 'node {\n  calculator: "ImageToTensor"\n  input_stream: "IMAGE:frame"\n  output_stream: "TENSORS:image"\n}',
  },
  inference: {
    index: "03",
    name: "PoseLandmarker",
    desc: "在设备上执行 Lite 模型，输出 33 个姿态关键点；delegate 由运行时选择，失败时回退 CPU。",
    input: "TENSORS: image",
    output: "LANDMARKS: pose",
    timing: "INFERENCE / LITE",
    code: 'node {\n  calculator: "PoseLandmarkerGraph"\n  input_stream: "IMAGE:image"\n  output_stream: "LANDMARKS:pose_landmarks"\n}',
  },
  smooth: {
    index: "04",
    name: "LandmarkSmoothing",
    desc: "按时间戳跨帧平滑坐标，降低抖动，保持关键点在连续画面中的稳定。",
    input: "LANDMARKS: pose",
    output: "LANDMARKS: smoothed",
    timing: "FILTER / TS",
    code: 'node {\n  calculator: "LandmarkSmoothing"\n  input_stream: "LANDMARKS:pose"\n  output_stream: "LANDMARKS:smoothed"\n}',
  },
  render: {
    index: "05",
    name: "Renderer",
    desc: "把关键点、连线与标签画回同一帧，交给 Canvas、原生视图或下游业务。",
    input: "LANDMARKS: smoothed",
    output: "CANVAS / UI",
    timing: "SINK / FRAME",
    code: 'node {\n  calculator: "Renderer"\n  input_stream: "LANDMARKS:smoothed"\n  output_stream: "CANVAS:frame"\n}',
  },
};

const calcButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".calc[data-calc]"));
const calcName = must<HTMLElement>("#calc-name");
const calcIndex = must<HTMLElement>("#calc-index");
const calcDesc = must<HTMLElement>("#calc-desc");
const calcIn = must<HTMLElement>("#calc-in");
const calcOut = must<HTMLElement>("#calc-out");
const calcTiming = must<HTMLElement>("#calc-timing");
const calcCode = must<HTMLElement>("#calc-code");

for (const button of calcButtons) {
  button.addEventListener("click", () => {
    const info = calculatorData[button.dataset.calc ?? ""];
    if (!info) return;
    for (const item of calcButtons) {
      const selected = item === button;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    }
    calcIndex.textContent = info.index;
    calcName.textContent = info.name;
    calcDesc.textContent = info.desc;
    calcIn.textContent = info.input;
    calcOut.textContent = info.output;
    calcTiming.textContent = info.timing;
    calcCode.textContent = info.code;
  });
}

/* ---------- Studio bench ---------- */

const bench = must<HTMLElement>(".bench");
const benchPose = document.querySelector<SVGSVGElement>("#bench-pose");
if (benchPose) renderPoseFigure(benchPose);

const layerSkeleton = must<HTMLInputElement>("#layer-skeleton");
const layerRoi = must<HTMLInputElement>("#layer-roi");
const layerMask = must<HTMLInputElement>("#layer-mask");
const confidence = must<HTMLInputElement>("#confidence");
const confidenceOut = must<HTMLOutputElement>("#confidence-out");

function updateBenchLayers() {
  bench.classList.toggle("is-no-skeleton", !layerSkeleton.checked);
  bench.classList.toggle("is-no-roi", !layerRoi.checked);
  bench.classList.toggle("is-mask", layerMask.checked);
}

for (const input of [layerSkeleton, layerRoi, layerMask]) {
  input.addEventListener("change", updateBenchLayers);
}

function updateConfidence() {
  const value = Number(confidence.value) / 100;
  confidenceOut.textContent = value.toFixed(2);
  bench.style.setProperty("--confidence", String(value));
  confidence.style.setProperty("--p", `${Number(confidence.value)}%`);
}

confidence.addEventListener("input", updateConfidence);
updateBenchLayers();
updateConfidence();

/* ---------- code tabs and copy ---------- */

const tabButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('.code-tab[role="tab"]'),
);
const tabMeta = must<HTMLElement>("#tab-meta");
const tabMetaText: Record<string, string> = {
  web: "@mediapipe/tasks-vision",
  python: "pip install mediapipe",
  android: "com.google.mediapipe:tasks-vision",
};

function activateTab(tab: HTMLButtonElement, focus = false) {
  for (const button of tabButtons) {
    const selected = button === tab;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(button.getAttribute("aria-controls") ?? "");
    if (panel) panel.hidden = !selected;
  }
  const id = tab.id.replace("tab-", "");
  tabMeta.textContent = tabMetaText[id] ?? "";
  if (focus) tab.focus();
}

for (const [index, tab] of tabButtons.entries()) {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowLeft") next = (index - 1 + tabButtons.length) % tabButtons.length;
    if (event.key === "ArrowRight") next = (index + 1) % tabButtons.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabButtons.length - 1;
    const target = tabButtons[next];
    if (target) activateTab(target, true);
  });
}

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
  button.addEventListener("click", async () => {
    const panel = button.closest(".code-panel");
    const code = panel?.querySelector("code");
    if (!code?.textContent) return;
    const original = button.textContent ?? "复制代码";
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = "已复制";
    } catch {
      button.textContent = "请手动选择";
    }
    window.setTimeout(() => {
      button.textContent = original;
    }, 1800);
  });
}

/* ---------- live demo + cross-section readouts ---------- */

const demo = new PoseDemo();

const heroStart = must<HTMLButtonElement>("#hero-start");
const heroStartLabel = must<HTMLElement>("#hero-start-label");
const heroSample = must<HTMLButtonElement>("#hero-sample");
const consoleRoot = must<HTMLElement>("#console");
const packetTs = must<HTMLElement>("#packet-ts");
const landmarkOut = must<HTMLElement>("#landmark-out");
const outDelegate = must<HTMLElement>("#out-delegate");
const pktTimestamp = must<HTMLElement>("#pkt-timestamp");
const pktPayload = must<HTMLElement>("#pkt-payload");
const pktDelegate = must<HTMLElement>("#pkt-delegate");
const pktStream = must<HTMLElement>("#pkt-stream");

heroStart.addEventListener("click", () => demo.toggleCamera());
heroSample.addEventListener("click", () => void demo.startSample());

interface FrameDetail {
  latency: number;
  points: number;
  delegate: string | null;
  resolution: string;
  mode: "camera" | "image";
  timestamp: number;
  landmark?: { x: number; y: number; z: number; visibility?: number };
}

window.addEventListener("mediapipe:frame", (event) => {
  const detail = (event as CustomEvent<FrameDetail>).detail;
  if (!detail) return;

  const stamp = new Date(detail.timestamp).toISOString().slice(11, 23);
  const cold = detail.latency > 1200 ? " / COLD START" : "";
  packetTs.textContent = `PKT ${String(Math.round(detail.timestamp) % 10000).padStart(4, "0")} / TS ${stamp}${cold}`;
  pktTimestamp.textContent = stamp;
  pktPayload.textContent = `${detail.points} × 3 float32`;
  pktDelegate.textContent = detail.delegate ?? "--";
  pktStream.textContent = "pose_landmarks";
  outDelegate.textContent = `${detail.delegate ?? "--"} / ${Math.round(detail.latency)} MS`;

  const point = detail.landmark;
  if (point) {
    landmarkOut.innerHTML = `<code>{\n  "x": ${point.x.toFixed(3)},\n  "y": ${point.y.toFixed(3)},\n  "z": ${point.z.toFixed(3)},\n  "visibility": ${(point.visibility ?? 1).toFixed(3)}\n}</code>`;
  }
});

window.addEventListener("mediapipe:state", (event) => {
  const detail = (event as CustomEvent<{ state: string }>).detail;
  const camera = detail?.state === "camera";
  consoleRoot.classList.toggle("is-running", camera || detail?.state === "image");
  heroStartLabel.textContent = camera ? "停止摄像头" : "启动摄像头";
  heroStart.setAttribute("aria-pressed", String(camera));
});

if (reduceMotion.matches) {
  for (const svg of document.querySelectorAll<SVGSVGElement>(".graph-wires")) {
    svg.pauseAnimations();
  }
}

window.setTimeout(() => demo.autostart(), 900);
