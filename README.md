# MediaPipe

**端侧机器学习，实时发生。**

MediaPipe 是 Google 的跨平台端侧机器学习框架。它提供可直接调用的任务库、预训练模型，以及用来搭建自定义感知管线的底层 Framework。图像、视频、音频与文本在设备上完成推理，应用可以在 Android、iOS、Web、Python、C++ 以及带 GPU、NPU 的桌面与边缘设备上获得实时结果。

这个站点用可运行的浏览器演示、交互式图谱和技术说明，呈现 MediaPipe 的平台、任务、模型与 Framework。

## 能做什么

- **端侧推理**：输入数据留在设备上，减少往返服务器的延迟，也让隐私敏感的场景更容易落地。
- **跨平台任务 API**：Android、iOS、Web、Python 与 C++ 共享同一套任务定义和模型。
- **实时视觉**：人脸、手势、姿态、目标检测、图像分割、图像嵌入等任务可以处理摄像头视频流。
- **音频与文本**：环境声音分类、音频嵌入、文本分类、文本嵌入与语言检测。
- **生成式能力**：在设备上运行小型语言模型与条件图像生成。
- **可视化调试**：MediaPipe Studio 可以在浏览器里替换模型、调整阈值、比较延迟。
- **可组合管线**：需要更多控制时，用 Calculator、Graph 与 Packet 重写处理流程。

## 站点内容

站点以「数据包在图中流动」作为整页骨架：左侧运行轨迹、首屏实时管线、章节节点与纸面目录共同组成一条连续的数据流，而不是一组独立卡片。品牌标记、品牌青色 `#0097a7` 与等宽读数取自 MediaPipe 的官方图形语言；移动端把实时管线放在标题下方，先看到结果，再读说明。

- **实时管线首屏**：使用 `@mediapipe/tasks-vision` 与 `pose_landmarker_lite`，以官方图形语言重建画面取景器。示例帧或摄像头画面直接进入节点管线，数据包沿采集、预处理、推理、后处理与渲染移动，33 个姿态关键点实时叠加，旁边同步显示延迟、FPS、分辨率与 delegate。
- **部署拓扑**：Android、iOS、Web、Python、C++、桌面与边缘设备作为同一条总线的六个端口；切换 GPU、CPU、NPU 会高亮支持该 delegate 的路径。
- **任务流目录**：Vision、Audio、Text、GenAI、Decision、Retrieval 六类任务与 21 个 solution。按类别筛选后，每一行展示任务、类别、图路径与输出。
- **Framework 图**：可点选的 Camera、ImageToTensor、PoseLandmarker、LandmarkSmoothing、Renderer 节点；右侧检查器显示端口、职责与配置，Packet 剖面展示时间戳、流、负载与 delegate。
- **模型与 Studio**：模型注册表按体积、输出与用途排列；Studio 工作台用示例帧预览骨架、ROI、掩码与置信度叠加，说明参数如何影响结果。
- **快速开始**：Web、Python、Android 三段可复制的代码，右侧输出区读取演示中的真实首个关键点。

演示中的摄像头画面与图片不会上传，模型和运行时均从同一来源加载；页面不接入第三方脚本、字体或分析服务。

## 开始使用

按照目标平台阅读对应的设置指南：

- [Android](https://developers.google.com/edge/mediapipe/solutions/setup_android)
- [iOS](https://developers.google.com/edge/mediapipe/solutions/setup_ios)
- [Python](https://developers.google.com/edge/mediapipe/solutions/setup_python)
- [Web](https://developers.google.com/edge/mediapipe/solutions/setup_web)

也可以先看 [在线演示](https://google-ai-edge.github.io/mediapipe-samples-web/#/home)，再回到 [开发者文档](https://developers.google.com/edge/mediapipe/solutions/)。

## 解决方案

MediaPipe Solutions 把常用模型、前后处理和跨平台 API 封装成可以直接调用的任务：

- **Vision**：人脸检测、人脸关键点、人脸风格化、手势识别、手部关键点、全身关键点、图像分类、图像嵌入、图像分割、交互式分割、目标检测、人体姿态。
- **Audio**：音频分类、音频嵌入。
- **Text**：文本分类、文本嵌入、语言检测。
- **GenAI**：LLM 推理、图像生成。LLM 推理为端侧生成与 Agent 工作负载提供本地执行入口。
- **Decision**：决策器。
- **Retrieval**：语义检索。

这些任务可以单独使用，也可以在 Framework 上替换节点、改写后处理，或接入自己的模型。

## 模型

预训练模型可以直接运行，也提供了不同精度与体积的版本，便于在延迟和准确率之间取舍。

| 任务       | 模型                   | 体积    | 典型输出               |
| ---------- | ---------------------- | ------- | ---------------------- |
| 姿态关键点 | `pose_landmarker_lite` | 5.8 MB  | 33 个关键点与可见性    |
| 人脸关键点 | `face_landmarker`      | 3.8 MB  | 478 个面部点与表情系数 |
| 手部关键点 | `hand_landmarker`      | 7.8 MB  | 每只手 21 个关键点     |
| 图像分割   | `selfie_segmenter`     | 0.25 MB | 人像掩码               |

体积取自 float16 版本。轻量模型更适合持续视频流，完整模型更适合对精度更敏感的单帧任务。模型卡、输入规格与更多版本可以在 [Tasks 概览](https://developers.google.com/edge/mediapipe/solutions/tasks) 中找到。

## MediaPipe Studio

MediaPipe Studio 在浏览器中可视化、测试和基准测试 solution。可以替换模型文件、调整置信度阈值、观察关键点与掩码的变化，并在同一台设备上比较延迟与帧率。调好的参数可以直接带回代码。

打开 [MediaPipe Studio](https://developers.google.com/edge/mediapipe/solutions/studio) 开始实验。

## Framework

MediaPipe Solutions 构建在 Framework 之上。Framework 用有向图描述感知管线，核心概念包括：

- **Packet**：带时间戳的数据单元。视频帧、张量、关键点都可以是 Packet，时间戳负责对齐同一帧的不同分支。
- **Calculator**：单一职责的计算节点，接收零个或多个输入流，写出一个或多个输出流。节点可以并行调度，也可以绑定 GPU。
- **Graph**：用配置描述节点与流的连接。替换 delegate、回放输入、做基准测试，都在同一张图上完成。

安装与示例应用见 [Framework 指南](https://developers.google.com/edge/mediapipe/framework)，概念细节见 [Framework 概念](https://developers.google.com/edge/mediapipe/framework/framework_concepts/overview)。

## 隐私

使用 MediaPipe Tasks 时，输入数据（例如图像、视频、文本）在设备上处理，MediaPipe 不会把这些输入数据发送到 Google 服务器。因此可以使用 Tasks API 处理不应离开设备的数据。

Tasks API 会向 Google 发送有关 API 性能与使用情况的指标。Google 使用这些数据衡量性能、分析使用、调试、维护并改进 MediaPipe Tasks，具体说明见 [Google 隐私政策](https://policies.google.com/privacy)。

**应用开发者需要按照适用法律，就 Google 对 MediaPipe 指标数据的处理取得用户的知情同意。**

本页面的演示只请求摄像头或本地图片，帧数据留在浏览器内；示例模型与运行时为同源静态资源。

## 本地开发

环境版本：

- Node.js：`26.15.1`，记录在 `.nvmrc`，同时也写入 `package.json` 的 `engines.node`。
- pnpm：`12.31.0`，记录在 `package.json` 的 `packageManager`。
- 构建工具：Vite+ `1.12.0`，提供 `vp dev`、`vp build` 与 `vp preview`。

```bash
pnpm install
pnpm dev
```

开发服务器使用根路径，默认地址为 `http://localhost:5173/`。

其他命令：

```bash
pnpm typecheck   # TypeScript 类型检查
pnpm build       # 生产构建，输出到 dist/
pnpm preview     # 预览生产构建
```

### 运行时资源

- `public/models/pose_landmarker_lite.task`：5.8 MB 的姿态模型，页面首次运行演示时用 `fetch` 读取并显示进度。
- WebAssembly 运行时由 `@mediapipe/tasks-vision` 提供，构建时作为独立资源输出，同样只在演示启动后加载。
- `public/sample-pose.jpg`：示例图片，页面在允许自动运行时直接用它启动首屏管线，也可在无摄像头权限时手动使用。
- 摄像头需要 HTTPS 或 localhost；推理需要 WebAssembly 与 WebGL。缺少 WebGL 会阻止推理并显示说明；GPU delegate 初始化失败时会尝试 CPU。

页面遵循 `prefers-reduced-motion`，为键盘操作提供可见焦点，并在摄像头权限被拒、设备没有摄像头或浏览器缺少 WebGL 时给出对应的降级说明。

## 部署

`.github/workflows/deploy.yml` 在推送到 `main` 时执行两个 job：

1. **build**：检出代码，安装 pnpm 与 `.nvmrc` 指定的 Node.js，带 pnpm 缓存执行 `pnpm install --frozen-lockfile` 与 `pnpm build`，随后配置 Pages 并上传 `dist` 产物。
2. **deploy**：依赖 build，在 `github-pages` 环境中只执行 `actions/deploy-pages`。

GitHub Pages 的来源设置为 **GitHub Actions**，站点使用自定义域名并强制 HTTPS：

```text
https://mediapipe.ndjp.net/
```

自定义域名记录在 `public/CNAME`，构建后会出现在 `dist/CNAME` 并随 Pages 产物发布。`https://bbylw.github.io/mediapipe-cn/` 会重定向到自定义域名。

## 目录结构

```text
.
├── .github/workflows/deploy.yml
├── public/
│   ├── CNAME
│   ├── favicon.svg
│   ├── models/pose_landmarker_lite.task
│   ├── robots.txt
│   ├── sample-pose.jpg
│   └── sitemap.xml
├── src/
│   ├── data.ts          # 任务分类与 solution 数据
│   ├── demo.ts          # 摄像头、图片与姿态推理
│   ├── hero.ts          # Studio 工作台的姿态图叠加
│   ├── main.ts          # 导航、筛选、图检查器、Studio 控件与代码标签
│   ├── pose-data.ts     # 33 个姿态关键点与连线
│   ├── style.css
│   └── vite-env.d.ts
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 社区

- [讨论组](https://groups.google.com/g/mediapipe)：MediaPipe 相关的社区讨论。
- [Awesome MediaPipe](https://github.com/mgyong/awesome-mediapipe)：框架、库与软件的精选列表。
- [GitHub 项目](https://github.com/google-ai-edge/mediapipe)：源码、示例与问题跟踪。

## 贡献

欢迎贡献。提交前请阅读 [贡献指南](https://github.com/google-ai-edge/mediapipe/blob/master/CONTRIBUTING.md)。问题与需求通过 GitHub Issues 跟踪；使用问题可以在 Stack Overflow 上使用 `mediapipe` 标签提问。

## 出版物

- [用 EmbeddingGemma 2 将多模态语义搜索带到端侧](https://developers.googleblog.com/google-ai-edge-with-embeddinggemma-2/)，Google Developers Blog
- [用 AR 让艺术作品活起来](https://developers.googleblog.com/bringing-artworks-to-life-with-ar/)，Google Developers Blog
- [Mirru 应用借助 MediaPipe 手部跟踪控制假肢](https://developers.googleblog.com/prosthesis-control-via-mirru-app-using-mediapipe-hand-tracking/)，Google Developers Blog
- [SignAll SDK：面向开发者的手语接口](https://developers.googleblog.com/signall-sdk-sign-language-interface-using-mediapipe-is-now-available-for-developers/)，Google Developers Blog
- [MediaPipe Holistic：在设备上同时预测面部、手部与姿态](https://research.google/blog/mediapipe-holistic-simultaneous-face-hand-and-pose-prediction-on-device/)，Google AI Blog
- [Google Meet 中由 Web ML 驱动的背景功能](https://research.google/blog/background-features-in-google-meet-powered-by-web-ml/)，Google AI Blog
- [MediaPipe 3D 面部变换](https://developers.googleblog.com/mediapipe-3d-face-transform/)，Google Developers Blog
- [使用 MediaPipe 的即时运动跟踪](https://developers.googleblog.com/instant-motion-tracking-with-mediapipe/)，Google Developers Blog
- [BlazePose：端侧实时人体姿态跟踪](https://research.google/blog/on-device-real-time-body-pose-tracking-with-mediapipe-blazepose/)，Google AI Blog
- [MediaPipe Iris：实时眼动跟踪与深度估计](https://research.google/blog/mediapipe-iris-real-time-iris-tracking-depth-estimation/)，Google AI Blog
- [MediaPipe KNIFT：基于模板的特征匹配](https://developers.googleblog.com/mediapipe-knift-template-based-feature-matching/)，Google Developers Blog
- [Alfred Camera：使用 MediaPipe 的智能相机功能](https://developers.googleblog.com/alfred-camera-smart-camera-features-using-mediapipe/)，Google Developers Blog
- [在移动设备上用 MediaPipe 实现实时 3D 物体检测](https://research.google/blog/real-time-3d-object-detection-on-mobile-devices-with-mediapipe/)，Google AI Blog
- [AutoFlip：智能视频重新构图的框架](https://research.google/blog/autoflip-an-open-source-framework-for-intelligent-video-reframing/)，Google AI Blog
- [Web 上的 MediaPipe](https://developers.googleblog.com/mediapipe-on-the-web/)，Google Developers Blog
- [使用 MediaPipe 进行目标检测与跟踪](https://developers.googleblog.com/object-detection-and-tracking-using-mediapipe/)，Google Developers Blog
- [使用 MediaPipe 实现端侧实时手部跟踪](https://research.google/blog/on-device-real-time-hand-tracking-with-mediapipe/)，Google AI Blog
- [MediaPipe：构建感知管线的框架](https://arxiv.org/abs/1906.08172)，arXiv

MediaPipe 以 [Apache 2.0](https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE) 许可发布。
