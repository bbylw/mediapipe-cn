import "./style.css";
import { PoseDemo } from "./demo";
import { renderPoseFigure } from "./hero";
import { taskCategories, tasks } from "./data";
import type { TaskCategory } from "./data";

const must = <T extends Element>(selector: string): T => {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error(`Missing element: ${selector}`);
  return node;
};

/* Hero instrument */
const poseSvg = document.querySelector<SVGSVGElement>("#scope-pose");
if (poseSvg) renderPoseFigure(poseSvg);

/* Header: mobile menu, scrolled state */
const menuBtn = must<HTMLButtonElement>("#menu-btn");
const nav = must<HTMLElement>("#site-nav");
const header = must<HTMLElement>(".site-header");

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
  if (menuBtn.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) {
    setMenu(false);
  }
});

const desktopQuery = window.matchMedia("(min-width: 901px)");
desktopQuery.addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

/* Scroll state and section highlighting */
const navLinks = Array.from(nav.querySelectorAll<HTMLAnchorElement>("a[data-nav]"));
const sectionIds = navLinks.map((link) => link.dataset.nav ?? "").filter(Boolean);

let scrollQueued = false;
function updateScrollState() {
  scrollQueued = false;
  header.classList.toggle("is-scrolled", window.scrollY > 8);

  const probe = header.offsetHeight + 140;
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

/* Task taxonomy */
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
    item.className = "task";

    const indexEl = document.createElement("span");
    indexEl.className = "task__index mono";
    indexEl.textContent = String(index + 1).padStart(2, "0");

    const heading = document.createElement("h3");
    heading.className = "task__title";
    heading.textContent = task.name;
    const english = document.createElement("span");
    english.className = "task__en";
    english.textContent = task.en;
    heading.append(english);

    const desc = document.createElement("p");
    desc.className = "task__desc";
    desc.textContent = task.desc;

    const tag = document.createElement("span");
    tag.className = "task__tag mono";
    tag.textContent = categoryLabels.get(task.category)?.en.toUpperCase() ?? "";

    item.append(indexEl, heading, desc, tag);
    taskList.append(item);
  });

  const meta = activeCategory === "all" ? null : categoryLabels.get(activeCategory);
  taskCount.textContent = `${meta ? meta.en.toUpperCase() : "ALL"} · ${visible.length} 个任务`;
}

makeFilterButtons();
renderTasks();

/* Platform code tabs */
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

/* Copy buttons */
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

/* Live demo */
new PoseDemo();
