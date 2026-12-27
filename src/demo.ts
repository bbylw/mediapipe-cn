import wasmLoaderUrl from "@mediapipe/tasks-vision/wasm/vision_wasm_internal.js?url";
import wasmBinaryUrl from "@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm?url";
import type {
  NormalizedLandmark,
  PoseLandmarker,
  PoseLandmarkerResult,
} from "@mediapipe/tasks-vision";
import { poseConnections } from "./pose-data";

const MODEL_URL = `${import.meta.env.BASE_URL}models/pose_landmarker_lite.task`;
const SAMPLE_URL = `${import.meta.env.BASE_URL}sample-pose.jpg`;
const WASM_BYTES = 13_793_926;
const MODEL_BYTES = 5_777_746;
const LIME = "#d9ff62";
const SIGNAL = "rgba(99, 240, 227, 0.9)";

type Mode = "idle" | "camera" | "image";
type Delegate = "GPU" | "CPU";
type Fit = "cover" | "contain";

class DemoError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "DemoError";
  }
}

function must<T extends Element>(selector: string): T {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error(`Missing element: ${selector}`);
  return node;
}

function formatMb(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

async function fetchWithProgress(
  url: string,
  expectedBytes: number,
  onProgress: (loaded: number, total: number) => void,
): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new DemoError("ASSET_FETCH_FAILED", `资源载入失败（HTTP ${response.status}）`);
  }
  const headerTotal = Number(response.headers.get("content-length")) || 0;
  const total = Math.max(headerTotal, expectedBytes);
  if (!response.body) {
    const bytes = new Uint8Array(await response.arrayBuffer());
    onProgress(bytes.byteLength, Math.max(total, bytes.byteLength));
    return bytes;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      loaded += value.byteLength;
      onProgress(loaded, Math.max(total, loaded));
    }
  }

  const bytes = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new DemoError("IMAGE_DECODE_FAILED", "无法读取这张图片"));
    image.src = src;
  });
}

function hasWebGL(): boolean {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
  if (!gl) return false;
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}

export class PoseDemo {
  private readonly stage = must<HTMLElement>("#stage");
  private readonly canvas = must<HTMLCanvasElement>("#stage-canvas");
  private readonly ctx: CanvasRenderingContext2D;
  private readonly idle = must<HTMLElement>("#stage-idle");
  private readonly loading = must<HTMLElement>("#stage-loading");
  private readonly loadLabel = must<HTMLElement>("#load-label");
  private readonly loadBar = must<HTMLElement>("#load-bar");
  private readonly loadDetail = must<HTMLElement>("#load-detail");
  private readonly loadProgress = must<HTMLElement>("#load-progress");
  private readonly notice = must<HTMLElement>("#stage-notice");
  private readonly noticeCode = must<HTMLElement>("#notice-code");
  private readonly noticeTitle = must<HTMLElement>("#notice-title");
  private readonly noticeText = must<HTMLElement>("#notice-text");
  private readonly noticeRetry = must<HTMLButtonElement>("#notice-retry");
  private readonly noticeAlt = must<HTMLButtonElement>("#notice-image");
  private readonly btnCamera = must<HTMLButtonElement>("#btn-camera");
  private readonly btnUpload = must<HTMLButtonElement>("#btn-upload");
  private readonly btnSample = must<HTMLButtonElement>("#btn-sample");
  private readonly fileInput = must<HTMLInputElement>("#file-input");
  private readonly status = must<HTMLElement>("#demo-status");
  private readonly hudMode = must<HTMLElement>("#hud-mode");
  private readonly hudPoints = must<HTMLElement>("#hud-points");
  private readonly statFps = must<HTMLElement>("#stat-fps");
  private readonly statLatency = must<HTMLElement>("#stat-latency");
  private readonly statResolution = must<HTMLElement>("#stat-resolution");
  private readonly statDelegate = must<HTMLElement>("#stat-delegate");

  private readonly video = document.createElement("video");
  private task: PoseLandmarker | null = null;
  private loadPromise: Promise<PoseLandmarker> | null = null;
  private delegate: Delegate | null = null;
  private mode: Mode = "idle";
  private stream: MediaStream | null = null;
  private raf = 0;
  private lastVideoTime = -1;
  private lastTimestamp = 0;
  private frameCount = 0;
  private statsStart = 0;
  private lastLatency = 0;
  private currentImage: HTMLImageElement | null = null;
  private lastResult: PoseLandmarkerResult | null = null;
  private lastProgress = -1;
  private noticeRetryAction: (() => void) | null = null;
  private noticeAltAction: (() => void) | null = null;
  private userInitiated = false;
  private actionToken = 0;
  private stageVisible = true;

  constructor() {
    const ctx = this.canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context is unavailable");
    this.ctx = ctx;

    this.video.muted = true;
    this.video.playsInline = true;
    this.video.autoplay = true;

    this.btnCamera.addEventListener("click", () => this.toggleCamera());
    this.btnUpload.addEventListener("click", () => this.fileInput.click());
    this.btnSample.addEventListener("click", () => this.startSample());
    this.fileInput.addEventListener("change", () => {
      this.userInitiated = true;
      const file = this.fileInput.files?.[0];
      this.fileInput.value = "";
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        this.showNotice({
          code: "IMAGE_TYPE",
          title: "这个文件不是图片",
          text: "请选择 JPG、PNG 或 WebP 图片，再运行姿态模型。",
          alt: { label: "重新选择", action: () => this.fileInput.click() },
        });
        return;
      }
      const url = URL.createObjectURL(file);
      void this.loadImageIntoStage(async () => {
        try {
          return await loadImage(url);
        } finally {
          URL.revokeObjectURL(url);
        }
      });
    });

    this.noticeRetry.addEventListener("click", () => this.noticeRetryAction?.());
    this.noticeAlt.addEventListener("click", () => this.noticeAltAction?.());

    new ResizeObserver(() => this.resize()).observe(this.stage);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          this.stageVisible = entry?.isIntersecting ?? true;
          if (!this.stageVisible) {
            cancelAnimationFrame(this.raf);
            this.raf = 0;
          } else if (this.mode === "camera" && this.task) {
            this.startLoop();
          }
        },
        { rootMargin: "120px 0px" },
      ).observe(this.stage);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      } else if (this.mode === "camera" && this.task && this.stageVisible) {
        this.startLoop();
      }
    });

    this.resize();
    this.clearCanvas();
  }

  public autostart() {
    if (this.userInitiated || this.mode !== "idle" || this.task || this.loadPromise) return;
    if (!hasWebGL()) {
      this.setStatus("未检测到 WebGL 加速 · 可开启浏览器硬件加速后运行示例");
      return;
    }
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection;
    if (connection?.saveData || connection?.effectiveType === "slow-2g") return;
    if (!this.stageVisible || document.visibilityState !== "visible") return;
    this.startSample(true);
  }

  public startSample(auto = false) {
    if (!auto) this.userInitiated = true;
    void this.loadImageIntoStage(() => loadImage(SAMPLE_URL), auto);
  }

  public toggleCamera() {
    if (this.mode === "camera") {
      this.stopCamera(true);
      this.setStatus("摄像头已停止 · 模型仍在本机");
    } else {
      void this.startCamera();
    }
  }

  private resize() {
    const rect = this.stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width === width && this.canvas.height === height) return;
    this.canvas.width = width;
    this.canvas.height = height;
    if (this.mode === "image" && this.currentImage) {
      this.drawFrame(this.currentImage, this.lastResult, false, "contain");
    } else if (this.mode === "idle") {
      this.clearCanvas();
    }
  }

  private clearCanvas() {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private setBusy(busy: boolean) {
    for (const button of [this.btnCamera, this.btnUpload, this.btnSample]) {
      button.disabled = busy;
    }
    this.stage.setAttribute("aria-busy", String(busy));
  }

  private setStatus(text: string) {
    this.status.textContent = text;
  }

  private setHud(mode: string, error = false) {
    this.hudMode.textContent = mode;
    const live = this.hudMode.closest(".stage__live");
    live?.classList.toggle("is-live", mode === "LIVE");
    live?.classList.toggle("is-error", error);
  }

  private resetStats() {
    this.statFps.textContent = "--";
    this.statLatency.textContent = "--";
    this.statResolution.textContent = "--";
    this.hudPoints.textContent = "POSE · 33";
  }

  private showIdle(show: boolean) {
    this.idle.hidden = !show;
  }

  private updateResolution(width: number, height: number) {
    this.statResolution.textContent = width && height ? `${width}×${height}` : "--";
  }

  private setLoading(label: string, percent: number, detail: string) {
    const rounded = Math.max(0, Math.min(100, Math.round(percent)));
    if (rounded !== this.lastProgress || detail !== this.loadDetail.textContent) {
      this.loadBar.style.width = `${rounded}%`;
      this.loadProgress.setAttribute("aria-valuenow", String(rounded));
      this.loadDetail.textContent = `${rounded}% · ${detail}`;
      this.lastProgress = rounded;
    }
    this.loadLabel.textContent = label;
  }

  private showLoading(label: string, percent: number, detail: string) {
    this.hideNotice();
    this.loading.hidden = false;
    this.showIdle(false);
    this.lastProgress = -1;
    this.setLoading(label, percent, detail);
  }

  private hideLoading() {
    this.loading.hidden = true;
  }

  private showNotice(config: {
    code: string;
    title: string;
    text: string;
    retry?: { label: string; action: () => void };
    alt?: { label: string; action: () => void };
  }) {
    this.hideLoading();
    this.noticeCode.textContent = config.code;
    this.noticeTitle.textContent = config.title;
    this.noticeText.textContent = config.text;
    this.noticeRetry.hidden = !config.retry;
    this.noticeAlt.hidden = !config.alt;
    this.noticeRetryAction = config.retry?.action ?? null;
    this.noticeAltAction = config.alt?.action ?? null;
    if (config.retry) this.noticeRetry.textContent = config.retry.label;
    if (config.alt) this.noticeAlt.textContent = config.alt.label;
    this.notice.hidden = false;
    this.showIdle(false);
    this.setHud("ERROR", true);
    this.setStatus("操作未完成 · 查看画面说明");
    window.dispatchEvent(new CustomEvent("mediapipe:state", { detail: { state: "error" } }));
    requestAnimationFrame(() => this.noticeTitle.focus());
  }

  private hideNotice() {
    this.notice.hidden = true;
    this.noticeRetryAction = null;
    this.noticeAltAction = null;
    const live = this.hudMode.closest(".stage__live");
    live?.classList.remove("is-error");
    if (this.mode === "idle" && !this.currentImage) {
      this.showIdle(true);
      this.setHud("STANDBY");
    }
  }

  private async ensureTask(): Promise<PoseLandmarker> {
    if (this.task) return this.task;
    if (!this.loadPromise) {
      this.loadPromise = this.createTask().catch((error: unknown) => {
        this.loadPromise = null;
        throw error;
      });
    }
    return this.loadPromise;
  }

  private async createTask(): Promise<PoseLandmarker> {
    this.showLoading("载入视觉运行时", 0, "准备 WebAssembly");
    if (!hasWebGL()) {
      throw new DemoError(
        "WEBGL_UNAVAILABLE",
        "MediaPipe 的 CPU 与 GPU 推理都需要通过 WebGL 传输图像纹理。请在浏览器设置中开启「使用硬件加速」，或换用最新版 Chrome、Edge、Safari、Firefox 后刷新重试。",
      );
    }
    const module = await import("@mediapipe/tasks-vision");
    const wasmBytes = await fetchWithProgress(wasmBinaryUrl, WASM_BYTES, (loaded, total) => {
      const percent = total ? (loaded / total) * 72 : 0;
      this.setLoading(
        "载入视觉运行时",
        percent,
        total ? `${formatMb(loaded)} / ${formatMb(total)}` : formatMb(loaded),
      );
    });

    const wasmBlob = URL.createObjectURL(
      new Blob([wasmBytes as BlobPart], { type: "application/wasm" }),
    );
    try {
      const modelBytes = await fetchWithProgress(MODEL_URL, MODEL_BYTES, (loaded, total) => {
        const percent = total ? 72 + (loaded / total) * 28 : 72;
        this.setLoading(
          "载入姿态模型",
          percent,
          total ? `${formatMb(loaded)} / ${formatMb(total)}` : formatMb(loaded),
        );
      });

      const fileset = { wasmLoaderPath: wasmLoaderUrl, wasmBinaryPath: wasmBlob };
      const options = {
        baseOptions: { modelAssetBuffer: modelBytes, delegate: "GPU" as const },
        runningMode: "VIDEO" as const,
        numPoses: 1,
        minPoseDetectionConfidence: 0.5,
        minPosePresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      };

      let task: PoseLandmarker;
      try {
        task = await module.PoseLandmarker.createFromOptions(fileset, options);
        this.delegate = "GPU";
      } catch (gpuError) {
        console.warn("GPU delegate unavailable, retrying with CPU.", gpuError);
        task = await module.PoseLandmarker.createFromOptions(fileset, {
          ...options,
          baseOptions: { ...options.baseOptions, delegate: "CPU" },
        });
        this.delegate = "CPU";
      }

      this.task = task;
      this.statDelegate.textContent = this.delegate;
      this.setLoading("载入姿态模型", 100, "就绪");
      this.hideLoading();
      this.showIdle(false);
      return task;
    } finally {
      URL.revokeObjectURL(wasmBlob);
    }
  }

  private taskFailure(error: unknown) {
    const code = error instanceof DemoError ? error.code : "TASK_INIT_FAILED";
    const message =
      error instanceof DemoError
        ? error.message
        : "推理运行时未能启动。请检查网络连接或稍后重试；若问题持续，请换用最新版 Chrome、Edge、Safari 或 Firefox。";
    this.showNotice({
      code,
      title: code === "WEBGL_UNAVAILABLE" ? "需要开启硬件加速（WebGL）" : "推理运行时未能启动",
      text: message,
      alt: { label: "关闭提示", action: () => this.hideNotice() },
    });
  }

  private handleCameraError(error: unknown) {
    const name = error instanceof DOMException ? error.name : "";
    const base = {
      retry: { label: "重试授权", action: () => void this.startCamera() },
      alt: { label: "改用图片", action: () => this.fileInput.click() },
    };

    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      this.showNotice({
        code: "CAMERA_BLOCKED",
        title: "摄像头权限被拒绝",
        text: "画面不会离开浏览器。请在地址栏的站点设置中允许摄像头后重试，或直接选一张照片走同一条姿态管线。",
        ...base,
      });
      return;
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      this.showNotice({
        code: "NO_CAMERA",
        title: "没有找到摄像头",
        text: "当前设备没有可用的视频输入。你仍然可以用本地图片运行同一个姿态模型。",
        ...base,
      });
      return;
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      this.showNotice({
        code: "CAMERA_BUSY",
        title: "摄像头被占用",
        text: "另一个应用可能正在使用摄像头。关闭它之后重试，或改用图片模式。",
        ...base,
      });
      return;
    }
    if (name === "SecurityError" || !window.isSecureContext) {
      this.showNotice({
        code: "INSECURE_CONTEXT",
        title: "当前页面无法访问摄像头",
        text: "浏览器只在 HTTPS 或 localhost 下开放摄像头。换成图片模式仍然可以完整体验推理。",
        ...base,
      });
      return;
    }

    this.showNotice({
      code: "CAMERA_FAILED",
      title: "摄像头未能启动",
      text: "检查系统权限与摄像头连接后重试，或直接用图片运行姿态模型。",
      ...base,
    });
  }

  public async startCamera() {
    this.userInitiated = true;
    this.actionToken += 1;
    if (!navigator.mediaDevices?.getUserMedia) {
      this.showNotice({
        code: "CAMERA_UNSUPPORTED",
        title: "浏览器不支持摄像头",
        text: "当前浏览器没有提供摄像头接口。请使用最新版 Chrome、Edge、Safari 或 Firefox，或改用图片模式。",
        alt: { label: "改用图片", action: () => this.fileInput.click() },
      });
      return;
    }

    this.hideNotice();
    this.stopCamera(false);
    this.setBusy(true);
    this.setStatus("正在请求摄像头权限");

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
    } catch (error) {
      this.setBusy(false);
      this.setStatus("摄像头未启动");
      this.showIdle(true);
      this.handleCameraError(error);
      return;
    }

    this.stream = stream;
    this.video.srcObject = stream;
    try {
      await this.video.play();
      await this.waitForVideo();
    } catch {
      this.stopCamera(false);
      this.setBusy(false);
      this.showIdle(true);
      this.handleCameraError(new DOMException("Video playback failed", "NotReadableError"));
      return;
    }

    this.mode = "camera";
    this.lastVideoTime = -1;
    this.lastTimestamp = 0;
    this.frameCount = 0;
    this.statsStart = performance.now();
    this.updateResolution(this.video.videoWidth, this.video.videoHeight);
    this.btnCamera.textContent = "停止摄像头";
    this.btnCamera.setAttribute("aria-pressed", "true");
    this.showIdle(false);
    this.setHud("LIVE");
    this.emitState("camera");

    try {
      await this.ensureTask();
    } catch (error) {
      this.stopCamera(true);
      this.setBusy(false);
      this.taskFailure(error);
      return;
    }

    this.setBusy(false);
    this.startLoop();
    this.setStatus("实时跟踪中 · 让全身进入画面");
  }

  private waitForVideo(): Promise<void> {
    if (this.video.readyState >= 2 && this.video.videoWidth > 0) return Promise.resolve();
    return new Promise((resolve, reject) => {
      let timer = 0;
      const onReady = () => {
        if (this.video.videoWidth === 0) return;
        window.clearTimeout(timer);
        this.video.removeEventListener("loadedmetadata", onReady);
        resolve();
      };
      timer = window.setTimeout(() => {
        this.video.removeEventListener("loadedmetadata", onReady);
        reject(new Error("Video metadata timeout"));
      }, 8000);
      this.video.addEventListener("loadedmetadata", onReady);
    });
  }

  private startLoop() {
    cancelAnimationFrame(this.raf);
    this.statsStart = performance.now();
    this.frameCount = 0;
    const tick = () => {
      if (this.mode !== "camera" || !this.stageVisible || document.hidden) return;
      this.raf = requestAnimationFrame(tick);
      this.processCameraFrame();
    };
    this.raf = requestAnimationFrame(tick);
  }

  private processCameraFrame() {
    if (!this.task || this.video.readyState < 2 || this.video.videoWidth === 0) return;
    if (this.video.currentTime === this.lastVideoTime) return;
    this.lastVideoTime = this.video.currentTime;

    const timestamp = Math.max(performance.now(), this.lastTimestamp + 1);
    this.lastTimestamp = timestamp;
    const started = performance.now();
    const result = this.task.detectForVideo(this.video, timestamp);
    const latency = performance.now() - started;

    this.lastResult = result;
    this.lastLatency = latency;
    this.drawFrame(this.video, result, true, "cover");
    this.registerInference(result);
  }

  private registerInference(result: PoseLandmarkerResult) {
    this.frameCount += 1;
    const now = performance.now();
    if (now - this.statsStart < 500) return;

    const fps = (this.frameCount * 1000) / (now - this.statsStart);
    this.statFps.textContent = String(Math.round(fps));
    this.statLatency.textContent = `${Math.round(this.lastLatency)} ms`;
    this.statsStart = now;
    this.frameCount = 0;

    const count = result.landmarks[0]?.length ?? 0;
    this.hudPoints.textContent = `POSE · ${count}`;
    this.setStatus(count > 0 ? `${count} 个关键点 · 实时跟踪` : "未检测到人体 · 让全身进入画面");
    this.emitFrame(result, this.lastLatency, "camera");
  }

  private emitState(state: "idle" | "camera" | "image" | "error") {
    window.dispatchEvent(new CustomEvent("mediapipe:state", { detail: { state } }));
  }

  private emitFrame(result: PoseLandmarkerResult, latency: number, mode: "camera" | "image") {
    const first = result.landmarks[0]?.[0];
    window.dispatchEvent(
      new CustomEvent("mediapipe:frame", {
        detail: {
          latency,
          points: result.landmarks[0]?.length ?? 0,
          delegate: this.delegate,
          resolution: this.statResolution.textContent ?? "--",
          mode,
          timestamp: performance.now(),
          landmark: first
            ? { x: first.x, y: first.y, z: first.z, visibility: first.visibility }
            : undefined,
        },
      }),
    );
  }

  private async loadImageIntoStage(loader: () => Promise<HTMLImageElement>, auto = false) {
    const token = ++this.actionToken;
    this.hideNotice();
    this.stopCamera(false);
    this.mode = "idle";
    this.clearCanvas();
    this.showIdle(true);
    if (!auto) this.setBusy(true);
    this.setStatus(auto ? "自动载入示例帧" : "正在读取图片");

    try {
      const image = await loader();
      if (token !== this.actionToken) return;
      this.currentImage = image;
      this.lastResult = null;
      this.mode = "image";
      this.updateResolution(image.naturalWidth, image.naturalHeight);
      this.setHud("IMAGE");
      this.showIdle(false);
      this.drawFrame(image, null, false, "contain");
      this.emitState("image");

      const task = await this.ensureTask();
      if (token !== this.actionToken) return;
      const started = performance.now();
      const result = task.detectForVideo(image, performance.now());
      this.lastLatency = performance.now() - started;
      this.lastResult = result;

      this.drawFrame(image, result, false, "contain");
      this.statFps.textContent = "--";
      this.statLatency.textContent = `${Math.round(this.lastLatency)} ms`;
      this.statDelegate.textContent = this.delegate ?? "--";

      const count = result.landmarks[0]?.length ?? 0;
      const coldStart =
        this.lastLatency > 1200 ? ` · 首帧 ${Math.round(this.lastLatency)} ms 含图初始化` : "";
      this.hudPoints.textContent = `POSE · ${count}`;
      this.setStatus(
        count > 0 ? `图片分析完成 · 帧数据未上传${coldStart}` : "未检测到人体 · 换一张全身照片试试",
      );
      this.emitFrame(result, this.lastLatency, "image");
    } catch (error) {
      if (token !== this.actionToken) return;
      this.mode = "idle";
      this.currentImage = null;
      this.lastResult = null;
      this.clearCanvas();
      if (auto) {
        this.hideLoading();
        this.hideNotice();
        this.showIdle(true);
        this.setHud("STANDBY");
        this.resetStats();
        this.setStatus("自动示例未启动 · 点击「运行示例帧」手动体验");
        this.emitState("idle");
        console.warn("Auto sample inference unavailable.", error);
        return;
      }
      this.showIdle(true);
      if (error instanceof DemoError && error.code === "IMAGE_DECODE_FAILED") {
        this.showNotice({
          code: error.code,
          title: "图片未能读取",
          text: "换一张 JPG、PNG 或 WebP 图片，再运行姿态模型。",
          alt: { label: "重新选择", action: () => this.fileInput.click() },
        });
      } else {
        this.taskFailure(error);
      }
    } finally {
      if (!auto) this.setBusy(false);
    }
  }

  private stopCamera(clear: boolean) {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.video.srcObject = null;
    this.lastVideoTime = -1;
    this.btnCamera.textContent = "开启摄像头";
    this.btnCamera.setAttribute("aria-pressed", "false");

    if (clear) {
      this.mode = "idle";
      this.currentImage = null;
      this.lastResult = null;
      this.clearCanvas();
      this.showIdle(true);
      this.hideNotice();
      this.setHud("STANDBY");
      this.resetStats();
      this.emitState("idle");
    }
  }

  private drawFrame(
    source: HTMLVideoElement | HTMLImageElement,
    result: PoseLandmarkerResult | null,
    mirrored: boolean,
    fit: Fit,
  ) {
    const { width: W, height: H } = this.canvas;
    if (!W || !H) return;
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#050908";
    ctx.fillRect(0, 0, W, H);

    const sw = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
    const sh = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
    if (!sw || !sh) return;

    const padding = fit === "contain" ? Math.min(W, H) * 0.04 : 0;
    const scale =
      fit === "cover"
        ? Math.max(W / sw, H / sh)
        : Math.min((W - padding * 2) / sw, (H - padding * 2) / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;

    ctx.save();
    if (mirrored) {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, dx, dy, dw, dh);
    ctx.restore();

    const landmarks = result?.landmarks[0];
    if (!landmarks || landmarks.length === 0) return;

    const unit = Math.max(W, 720) / 800;
    const pixelX = (x: number) => (mirrored ? W - (dx + x * dw) : dx + x * dw);
    const pixelY = (y: number) => dy + y * dh;
    const visible = (point: NormalizedLandmark | undefined): point is NormalizedLandmark =>
      Boolean(point) && (point?.visibility ?? 1) > 0.35;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(99, 240, 227, 0.45)";
    ctx.shadowBlur = 8 * unit;
    ctx.strokeStyle = SIGNAL;
    ctx.lineWidth = Math.max(1.5, 1.7 * unit);

    for (const [a, b] of poseConnections) {
      const from = landmarks[a];
      const to = landmarks[b];
      if (!visible(from) || !visible(to)) continue;
      ctx.beginPath();
      ctx.moveTo(pixelX(from.x), pixelY(from.y));
      ctx.lineTo(pixelX(to.x), pixelY(to.y));
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
    landmarks.forEach((point, index) => {
      if (!visible(point)) return;
      const x = pixelX(point.x);
      const y = pixelY(point.y);
      const isFace = index <= 10;
      const isHand = index >= 17 && index <= 22;
      const radius = (isFace ? 2.1 : isHand ? 2.4 : 2.9) * unit;

      ctx.beginPath();
      ctx.arc(x, y, radius + 5 * unit, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(217, 255, 98, 0.16)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = LIME;
      ctx.fill();
      ctx.lineWidth = 1.2 * unit;
      ctx.strokeStyle = "rgba(7, 11, 8, 0.9)";
      ctx.stroke();
    });

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const point of landmarks) {
      if (!visible(point)) continue;
      const x = pixelX(point.x);
      const y = pixelY(point.y);
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
    if (!Number.isFinite(minX)) return;

    const pad = 14 * unit;
    const corner = 13 * unit;
    const left = Math.max(0, minX - pad);
    const top = Math.max(0, minY - pad);
    const right = Math.min(W, maxX + pad);
    const bottom = Math.min(H, maxY + pad);

    ctx.strokeStyle = "rgba(99, 240, 227, 0.86)";
    ctx.lineWidth = Math.max(1, 1.2 * unit);
    ctx.beginPath();
    ctx.moveTo(left, top + corner);
    ctx.lineTo(left, top);
    ctx.lineTo(left + corner, top);
    ctx.moveTo(right - corner, top);
    ctx.lineTo(right, top);
    ctx.lineTo(right, top + corner);
    ctx.moveTo(left, bottom - corner);
    ctx.lineTo(left, bottom);
    ctx.lineTo(left + corner, bottom);
    ctx.moveTo(right - corner, bottom);
    ctx.lineTo(right, bottom);
    ctx.lineTo(right, bottom - corner);
    ctx.stroke();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.font = `${11 * dpr}px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`;
    ctx.fillStyle = "rgba(217, 255, 98, 0.92)";
    ctx.textBaseline = "bottom";
    ctx.fillText(`POSE 0 · ${landmarks.length} PTS`, left, Math.max(12 * dpr, top - 6 * dpr));
  }
}
