**注意：** *MediaPipe 的主要开发者文档站点请见 [https://developers.google.com/edge/mediapipe](https://developers.google.com/edge/mediapipe/solutions/)。*

![MediaPipe](https://developers.google.com/static/mediapipe/images/home/hero_01_1920.png)

**面向所有人的端侧机器学习**

用创新的机器学习功能让客户惊喜。MediaPipe 包含你所需的一切，可轻松定制并部署到移动端（Android、iOS）、Web、桌面、边缘设备和 IoT。

*   [查看演示](https://google-ai-edge.github.io/mediapipe-samples-web/#/home)
*   [了解更多](https://developers.google.com/edge/mediapipe/solutions)

## 开始使用

你可以按照每个解决方案的开发者指南开始使用 MediaPipe Solutions，包括：

*   [音频](https://developers.google.com/edge/mediapipe/solutions/audio/audio_classifier)
*   [决策](https://developers.google.com/edge/mediapipe/solutions/decision/decision_maker)
*   [生成式](https://developers.google.com/edge/mediapipe/solutions/genai/llm_inference)
*   [检索](https://developers.google.com/edge/mediapipe/solutions/retrieval/semantic_retriever)
*   [文本](https://developers.google.com/edge/mediapipe/solutions/text/text_classifier)
*   [视觉](https://developers.google.com/edge/mediapipe/solutions/vision/object_detector)

如果你需要帮助搭建用于 MediaPipe Tasks 的开发环境，请参阅以下设置指南：

*   [Android](https://developers.google.com/edge/mediapipe/solutions/setup_android)
*   [iOS](https://developers.google.com/edge/mediapipe/solutions/setup_ios)
*   [Python](https://developers.google.com/edge/mediapipe/solutions/setup_python)
*   [Web 应用](https://developers.google.com/edge/mediapipe/solutions/setup_web)

## 解决方案

MediaPipe Solutions 提供一套库和工具，帮助你在应用中快速使用人工智能（AI）和机器学习（ML）技术。你可以立即将这些解决方案接入应用、按需定制，并跨多个开发平台使用。MediaPipe Solutions 是 MediaPipe [开源项目](https://github.com/google-ai-edge/mediapipe)的一部分，因此你可以进一步定制解决方案代码以满足应用需求。

这些库和资源为每个 MediaPipe Solution 提供核心功能：

*   **MediaPipe Tasks**：用于部署解决方案的跨平台 API 和库。[了解更多](https://developers.google.com/edge/mediapipe/solutions/tasks)。
*   **MediaPipe models**：预训练、可直接运行的模型，适用于每个解决方案。

要定制和评估解决方案，请使用 **MediaPipe Studio**。它让你可以在浏览器中可视化、测试和基准测试解决方案。[了解更多](https://developers.google.com/edge/mediapipe/solutions/studio)，并[查看我们的演示](https://google-ai-edge.github.io/mediapipe-samples-web/)。

## Framework

要开始使用 MediaPipe Framework，请[安装 MediaPipe Framework](https://developers.google.com/edge/mediapipe/framework/getting_started/install)，并开始构建 C++、Android 和 iOS 示例应用。

[MediaPipe Framework](https://developers.google.com/edge/mediapipe/framework)是用于构建高效端侧机器学习管线的底层组件，与预制的 MediaPipe Solutions 类似。

使用 MediaPipe Framework 之前，请先熟悉以下关键[Framework 概念](https://developers.google.com/edge/mediapipe/framework/framework_concepts/overview)：

*   [Packets](https://developers.google.com/edge/mediapipe/framework/framework_concepts/packets)
*   [Graphs](https://developers.google.com/edge/mediapipe/framework/framework_concepts/graphs)
*   [Calculators](https://developers.google.com/edge/mediapipe/framework/framework_concepts/calculators)

## 社区

*   [讨论](https://groups.google.com/forum/#!forum/mediapipe)：关于 MediaPipe 的通用社区讨论。
*   [Awesome MediaPipe](https://github.com/mgyong/awesome-mediapipe)：MediaPipe 相关框架、库和软件的精选列表。

## 贡献

欢迎贡献。请遵循这些[指南](https://github.com/google-ai-edge/mediapipe/blob/master/CONTRIBUTING.md)。

我们使用 GitHub Issues 跟踪请求和缺陷。请将问题发布到带有 `mediapipe` 标签的 Stack Overflow。

## 隐私声明

最后修改：2026 年 6 月 5 日

当你使用 MediaPipe Tasks 时，输入数据（例如图像、视频、文本）的处理在设备上进行，MediaPipe 不会将这些输入数据发送到 Google 服务器。因此，你可以使用 MediaPipe Tasks API 处理不应离开设备的数据。

MediaPipe Tasks API 会向 Google 发送有关 API 在你的应用中性能和用量情况的指标。Google 使用这些指标数据来衡量性能和用量，并对 MediaPipe Tasks 进行调试、维护和改进，具体如我们的[隐私政策](https://policies.google.com/privacy)所述。

**你有责任根据适用法律的要求，就 Google 对 MediaPipe 指标数据的处理，从应用用户处获得知情同意。**

### 出版物

*   [使用 EmbeddingGemma 2 将多模态语义搜索带到端侧](https://developers.googleblog.com/google-ai-edge-with-embeddinggemma-2/)，发表于 Google Developers Blog
*   [用 AR 让艺术作品活起来](https://developers.googleblog.com/bringing-artworks-to-life-with-ar/)，发表于 Google Developers Blog
*   [Mirru 应用借助 MediaPipe 手部跟踪控制假肢](https://developers.googleblog.com/prosthesis-control-via-mirru-app-using-mediapipe-hand-tracking/)，发表于 Google Developers Blog
*   [SignAll SDK：使用 MediaPipe 的手语接口现已向开发者开放](https://developers.googleblog.com/signall-sdk-sign-language-interface-using-mediapipe-is-now-available-for-developers/)，发表于 Google Developers Blog
*   [MediaPipe Holistic：在设备上同时预测面部、手部和姿态](https://research.google/blog/mediapipe-holistic-simultaneous-face-hand-and-pose-prediction-on-device/)，发表于 Google AI Blog
*   [Google Meet 中由 Web ML 驱动的背景功能](https://research.google/blog/background-features-in-google-meet-powered-by-web-ml/)，发表于 Google AI Blog
*   [MediaPipe 3D 面部变换](https://developers.googleblog.com/mediapipe-3d-face-transform/)，发表于 Google Developers Blog
*   [使用 MediaPipe 的即时运动跟踪](https://developers.googleblog.com/instant-motion-tracking-with-mediapipe/)，发表于 Google Developers Blog
*   [BlazePose：端侧实时人体姿态跟踪](https://research.google/blog/on-device-real-time-body-pose-tracking-with-mediapipe-blazepose/)，发表于 Google AI Blog
*   [MediaPipe Iris：实时眼动跟踪和深度估计](https://research.google/blog/mediapipe-iris-real-time-iris-tracking-depth-estimation/)，发表于 Google AI Blog
*   [MediaPipe KNIFT：基于模板的特征匹配](https://developers.googleblog.com/mediapipe-knift-template-based-feature-matching/)，发表于 Google Developers Blog
*   [Alfred Camera：使用 MediaPipe 的智能摄像头功能](https://developers.googleblog.com/alfred-camera-smart-camera-features-using-mediapipe/)，发表于 Google Developers Blog
*   [在移动设备上使用 MediaPipe 进行实时 3D 物体检测](https://research.google/blog/real-time-3d-object-detection-on-mobile-devices-with-mediapipe/)，发表于 Google AI Blog
*   [AutoFlip：用于智能视频重新构图的开源框架](https://research.google/blog/autoflip-an-open-source-framework-for-intelligent-video-reframing/)，发表于 Google AI Blog
*   [Web 上的 MediaPipe](https://developers.googleblog.com/mediapipe-on-the-web/)，发表于 Google Developers Blog
*   [使用 MediaPipe 进行物体检测与跟踪](https://developers.googleblog.com/object-detection-and-tracking-using-mediapipe/)，发表于 Google Developers Blog
*   [使用 MediaPipe 进行端侧实时手部跟踪](https://research.google/blog/on-device-real-time-hand-tracking-with-mediapipe/)，发表于 Google AI Blog
*   [MediaPipe：构建感知管线的框架](https://arxiv.org/abs/1906.08172)
