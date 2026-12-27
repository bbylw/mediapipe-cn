import { poseConnections, posePoints } from "./pose-data";

const SVG_NS = "http://www.w3.org/2000/svg";

function el<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

export function renderPoseFigure(svg: SVGSVGElement) {
  const lineLayer = el("g", { class: "pose-lines" });
  const jointLayer = el("g", { class: "pose-joints" });
  const labelLayer = el("g", { class: "pose-labels" });

  for (const [a, b] of poseConnections) {
    const start = posePoints[a];
    const end = posePoints[b];
    if (!start || !end) continue;
    lineLayer.append(
      el("line", {
        x1: String(start[0]),
        y1: String(start[1]),
        x2: String(end[0]),
        y2: String(end[1]),
        class: "pose-line",
        pathLength: "1",
      }),
    );
  }

  const keyJoints = new Set([0, 11, 12, 15, 16, 23, 24, 27, 28]);

  posePoints.forEach(([x, y], index) => {
    const isFace = index <= 10;
    const isHand = index >= 17 && index <= 22;
    const radius = isFace ? 1.8 : isHand ? 2.1 : 2.6;

    if (keyJoints.has(index)) {
      jointLayer.append(
        el("circle", {
          cx: String(x),
          cy: String(y),
          r: "7",
          class: "pose-ring",
          style: `--i:${index}`,
        }),
      );
    }

    jointLayer.append(
      el("circle", {
        cx: String(x),
        cy: String(y),
        r: String(radius),
        class: `pose-joint${keyJoints.has(index) ? " pose-joint--key" : ""}`,
        style: `--i:${index}`,
      }),
    );
  });

  const labels: { point: number; x: number; y: number; text: string; anchor: "start" | "end" }[] = [
    { point: 0, x: 212, y: 52, text: "NOSE", anchor: "start" },
    { point: 15, x: 100, y: 282, text: "L_WRIST", anchor: "end" },
    { point: 28, x: 244, y: 432, text: "R_ANKLE", anchor: "end" },
  ];

  for (const label of labels) {
    const point = posePoints[label.point];
    if (!point) continue;
    const text = el("text", {
      x: String(label.x),
      y: String(label.y),
      class: "pose-label",
      "text-anchor": label.anchor,
    });
    text.textContent = `${label.text} · ${(point[0] / 320).toFixed(2)} / ${(point[1] / 470).toFixed(2)}`;
    labelLayer.append(
      el("line", {
        x1: String(point[0]),
        y1: String(point[1]),
        x2: String(label.anchor === "end" ? label.x + 5 : label.x - 5),
        y2: String(label.y - 5),
        class: "pose-leader",
      }),
      text,
    );
  }

  svg.append(lineLayer, jointLayer, labelLayer);
}
