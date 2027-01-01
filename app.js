/* ==========================================================================
   PyWeb Studio — Client-Side Python 3 IDE (Pyodide + CodeMirror 5)
   All local assets loaded with strictly relative paths for GitHub Pages.
   ========================================================================== */

(() => {
  "use strict";

  const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.4/full/";

  // Pre-bundled NLTK tokenizer files under ./nltk_data/tokenizers/
  const NLTK_DATA_FILES = [
    "tokenizers/punkt/README",
    "tokenizers/punkt/english.pickle",
    "tokenizers/punkt/PY3/README",
    "tokenizers/punkt/PY3/english.pickle",
    "tokenizers/punkt_tab/README",
    "tokenizers/punkt_tab/english/abbrev_types.txt",
    "tokenizers/punkt_tab/english/collocations.tab",
    "tokenizers/punkt_tab/english/ortho_context.tab",
    "tokenizers/punkt_tab/english/sent_starters.txt",
  ];

  // Starter templates (5 ready-to-run examples)
  const TEMPLATES = {
    input_stats: `# Template 1: Interactive input() & statistics.mean()
import statistics

count = int(input("How many numbers do you want to average? "))
numbers = []

for i in range(count):
    value = int(input(f"Enter integer #{i + 1}: "))
    numbers.append(value)

print(f"Numbers entered: {numbers}")
print(f"Sum:  {sum(numbers)}")
print(f"Mean: {statistics.mean(numbers):.2f}")
`,

    statistics: `# Template 2: Python standard library 'statistics'
import statistics

scores = [72, 85, 90, 78, 88, 92, 85, 95, 81, 85]

print("Dataset:", scores)
print(f"Mean:     {statistics.mean(scores):.2f}")
print(f"Median:   {statistics.median(scores):.2f}")
print(f"Mode:     {statistics.mode(scores)}")
print(f"Std Dev:  {statistics.stdev(scores):.2f}")
print(f"Variance: {statistics.variance(scores):.2f}")
print(f"Quartiles (Q1, Q2, Q3): {statistics.quantiles(scores, n=4)}")
`,

    matplotlib: `# Template 3: Matplotlib chart (renders inline with PNG download)
import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(0, 2 * np.pi, 200)
y_sin = np.sin(x)
y_cos = np.cos(x)

fig, ax = plt.subplots(figsize=(8, 4.5))
ax.plot(x, y_sin, label="sin(x)", color="#2563eb", linewidth=2.2)
ax.plot(x, y_cos, label="cos(x)", color="#10b981", linewidth=2.2, linestyle="--")
ax.fill_between(x, y_sin, y_cos, alpha=0.12, color="#2563eb")

ax.set_title("Trigonometric Waves — Matplotlib in Browser", fontsize=13, fontweight="bold")
ax.set_xlabel("Angle (radians)")
ax.set_ylabel("Amplitude")
ax.grid(True, alpha=0.3)
ax.legend(loc="upper right")

plt.tight_layout()
plt.show()
print("Rendered sine and cosine chart inline.")
`,

    opencv: `# Template 4: OpenCV (cv2) + Windows path fallback + plt.imshow()
import cv2
import matplotlib.pyplot as plt

# Windows-style paths automatically fall back to Pyodide's virtual FS filename
img_gray = cv2.imread(r"C:\\Users\\Admin\\Downloads\\paris.jpeg", 0)

if img_gray is None:
    raise FileNotFoundError("Could not load paris.jpeg from virtual filesystem.")

print(f"Loaded image shape: {img_gray.shape}, dtype: {img_gray.dtype}")

plt.figure(figsize=(7.5, 5.5))
plt.imshow(img_gray, cmap="gray")
plt.title("paris.jpeg (Grayscale via OpenCV)")
plt.axis("off")
plt.tight_layout()
plt.show()
`,

    nltk: `# Template 5: Pre-bundled NLTK (CORS-safe) + PorterStemmer
import nltk
from nltk.tokenize import sent_tokenize
from nltk.stem import PorterStemmer

# Works offline in the browser with no CORS/network errors
nltk.download("popular")

sample_text = (
    "Dr. Alice loves natural language processing. "
    "She studies tokenization, stemming, and real-time analytics in the browser!"
)

sentences = sent_tokenize(sample_text)
words = nltk.word_tokenize(sample_text)

stemmer = PorterStemmer()
stemmed_word = stemmer.stem("studies")

print("Sentences:", sentences)
print("Word tokens:", words)
print('PorterStemmer().stem("studies") ->', stemmed_word)
`,
  };

  // DOM References
  const el = {
    startupOverlay: document.getElementById("startup-overlay"),
    startupProgressBar: document.getElementById("startup-progressbar"),
    startupProgressFill: document.getElementById("startup-progress-fill"),
    startupStatusText: document.getElementById("startup-status-text"),
    startupPercent: document.getElementById("startup-percent"),
    startupSteps: document.getElementById("startup-steps"),
    startupErrorBox: document.getElementById("startup-error-box"),
    startupErrorMsg: document.getElementById("startup-error-msg"),
    btnRetryInit: document.getElementById("btn-retry-init"),

    templateSelect: document.getElementById("template-select"),
    badgeMatplotlib: document.getElementById("badge-matplotlib"),
    badgeOpenCV: document.getElementById("badge-opencv"),
    badgeNLTK: document.getElementById("badge-nltk"),
    btnClearOutput: document.getElementById("btn-clear-output"),
    btnRun: document.getElementById("btn-run"),
    btnRunLabel: document.getElementById("btn-run-label"),

    workspace: document.getElementById("workspace"),
    paneEditor: document.getElementById("pane-editor"),
    splitResizer: document.getElementById("split-resizer"),
    btnFontDec: document.getElementById("btn-font-dec"),
    btnFontInc: document.getElementById("btn-font-inc"),
    btnCopyCode: document.getElementById("btn-copy-code"),
    copyCodeText: document.getElementById("copy-code-text"),
    runtimeStatus: document.getElementById("runtime-status"),
    cursorPos: document.getElementById("cursor-pos"),
    execTime: document.getElementById("exec-time"),

    tabButtons: Array.from(document.querySelectorAll(".tab-btn")),
    tabPanels: {
      console: document.getElementById("panel-console"),
      plots: document.getElementById("panel-plots"),
      files: document.getElementById("panel-files"),
    },
    consoleOutput: document.getElementById("console-output"),
    consoleEmpty: document.getElementById("console-empty"),
    consoleCount: document.getElementById("console-count"),
    plotsContainer: document.getElementById("plots-container"),
    plotsEmpty: document.getElementById("plots-empty"),
    plotsCount: document.getElementById("plots-count"),
    filesCount: document.getElementById("files-count"),
    filesCwd: document.getElementById("files-cwd"),
    filesList: document.getElementById("files-list"),
    filesDropzone: document.getElementById("files-dropzone"),
    imageUploadInput: document.getElementById("image-upload-input"),
    btnUploadImage: document.getElementById("btn-upload-image"),

    pkgForm: document.getElementById("pkg-install-form"),
    pkgInput: document.getElementById("pkg-input"),
    btnInstallPkg: document.getElementById("btn-install-pkg"),
    pkgStatus: document.getElementById("pkg-status"),

    lightboxModal: document.getElementById("lightbox-modal"),
    lightboxBackdrop: document.getElementById("lightbox-backdrop"),
    lightboxTitle: document.getElementById("lightbox-title"),
    lightboxDownload: document.getElementById("lightbox-download"),
    lightboxClose: document.getElementById("lightbox-close"),
    lightboxImg: document.getElementById("lightbox-img"),
  };

  // App State
  let pyodide = null;
  let pyCwd = "/home/pyodide";
  let isReady = false;
  let isRunning = false;
  let editorFontSize = 14;
  let runCounter = 0;
  let consoleEntries = 0;
  let plotCounter = 0;
  let plotsInCurrentRun = 0;
  let bundledFiles = new Set(["paris.jpeg"]);
  let filePreviewUrls = new Map(); // filename -> objectURL or dataURL

  // =========================================================================
  // CodeMirror 5 Editor Initialization
  // =========================================================================
  const editor = CodeMirror.fromTextArea(document.getElementById("code-editor"), {
    mode: { name: "python", version: 3, singleLineStringErrors: false },
    lineNumbers: true,
    indentUnit: 4,
    tabSize: 4,
    indentWithTabs: false,
    smartIndent: true,
    matchBrackets: true,
    autoCloseBrackets: true,
    styleActiveLine: true,
    lineWrapping: false,
    extraKeys: {
      "Ctrl-Enter": () => runPythonCode(),
      "Cmd-Enter": () => runPythonCode(),
      "Ctrl-/": "toggleComment",
      "Cmd-/": "toggleComment",
      Tab: (cm) => {
        if (cm.somethingSelected()) {
          cm.indentSelection("add");
        } else {
          cm.replaceSelection("    ", "end");
        }
      },
    },
  });

  editor.setValue(TEMPLATES.input_stats);

  editor.on("cursorActivity", () => {
    const pos = editor.getCursor();
    el.cursorPos.textContent = `Ln ${pos.line + 1}, Col ${pos.ch + 1}`;
  });

  // Template Selector
  el.templateSelect.addEventListener("change", () => {
    const key = el.templateSelect.value;
    if (TEMPLATES[key]) {
      editor.setValue(TEMPLATES[key]);
      editor.setCursor({ line: 0, ch: 0 });
      editor.focus();
    }
  });

  // Font Size Controls
  function applyEditorFontSize(size) {
    editorFontSize = Math.max(11, Math.min(22, size));
    document.documentElement.style.setProperty("--editor-font-size", `${editorFontSize}px`);
    editor.refresh();
  }
  el.btnFontDec.addEventListener("click", () => applyEditorFontSize(editorFontSize - 1));
  el.btnFontInc.addEventListener("click", () => applyEditorFontSize(editorFontSize + 1));

  // Copy Code
  el.btnCopyCode.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(editor.getValue());
      el.copyCodeText.textContent = "Copied!";
      setTimeout(() => {
        el.copyCodeText.textContent = "Copy";
      }, 1400);
    } catch {
      fallbackCopyText(editor.getValue());
    }
  });

  function fallbackCopyText(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }

  // =========================================================================
  // UI Helpers: Tabs, Progress, Badges, Console, Plots, Lightbox
  // =========================================================================
  function switchTab(tabName) {
    for (const btn of el.tabButtons) {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    }
    for (const [name, panel] of Object.entries(el.tabPanels)) {
      const active = name === tabName;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    }
  }

  for (const btn of el.tabButtons) {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  }

  function setStartupProgress(percent, text) {
    const pct = Math.max(0, Math.min(100, Math.round(percent)));
    el.startupProgressFill.style.width = `${pct}%`;
    el.startupProgressBar.setAttribute("aria-valuenow", String(pct));
    el.startupPercent.textContent = `${pct}%`;
    if (text) el.startupStatusText.textContent = text;
  }

  function setStepState(stepId, state) {
    const li = el.startupSteps.querySelector(`li[data-step="${stepId}"]`);
    if (!li) return;
    li.classList.remove("is-active", "is-done", "is-error");
    if (state) li.classList.add(`is-${state}`);
  }

  function setBadgeState(badgeEl, state, titleText) {
    badgeEl.classList.remove("is-loading", "is-ready", "is-error");
    badgeEl.classList.add(`is-${state}`);
    if (titleText) badgeEl.title = titleText;
  }

  function setRuntimeStatus(state, text) {
    el.runtimeStatus.innerHTML = `<span class="status-dot is-${state}"></span>${escapeHtml(text)}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function updateConsoleCount() {
    if (consoleEntries > 0) {
      el.consoleEmpty.hidden = true;
      el.consoleCount.hidden = false;
      el.consoleCount.textContent = String(consoleEntries);
    } else {
      el.consoleEmpty.hidden = false;
      el.consoleCount.hidden = true;
    }
  }

  function appendConsole(text, type = "stdout") {
    if (text === undefined || text === null) return;
    const div = document.createElement("div");
    div.className = `console-line console-${type}`;
    div.textContent = String(text);
    el.consoleOutput.appendChild(div);
    el.consoleOutput.scrollTop = el.consoleOutput.scrollHeight;
    if (type !== "run-banner") {
      consoleEntries += 1;
      updateConsoleCount();
    }
  }

  function appendRunBanner(label) {
    const div = document.createElement("div");
    div.className = "console-run-banner";
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    div.innerHTML = `<span>${escapeHtml(label)}</span><span style="opacity:0.7;font-weight:500">${escapeHtml(now)}</span>`;
    el.consoleEmpty.hidden = true;
    el.consoleOutput.appendChild(div);
    el.consoleOutput.scrollTop = el.consoleOutput.scrollHeight;
  }

  function appendInputEcho(promptText, userValue) {
    const div = document.createElement("div");
    div.className = "console-line console-input-echo";
    const promptSpan = document.createElement("span");
    promptSpan.textContent = promptText;
    const valueSpan = document.createElement("span");
    valueSpan.className = "input-val";
    valueSpan.textContent = userValue;
    div.appendChild(promptSpan);
    div.appendChild(valueSpan);
    el.consoleOutput.appendChild(div);
    el.consoleOutput.scrollTop = el.consoleOutput.scrollHeight;
    consoleEntries += 1;
    updateConsoleCount();
  }

  function addPlotCard(dataUrl, label, width, height) {
    plotCounter += 1;
    plotsInCurrentRun += 1;
    el.plotsEmpty.hidden = true;
    el.plotsCount.hidden = false;
    el.plotsCount.textContent = String(plotCounter);

    const safeLabel = label || `Figure ${plotCounter}`;
    const filename = `figure-${plotCounter}.png`;

    const card = document.createElement("article");
    card.className = "plot-card";

    const header = document.createElement("div");
    header.className = "plot-card-header";

    const meta = document.createElement("div");
    meta.className = "plot-meta";
    const titleEl = document.createElement("span");
    titleEl.className = "plot-title";
    titleEl.textContent = safeLabel;
    meta.appendChild(titleEl);

    if (width && height) {
      const dimsEl = document.createElement("span");
      dimsEl.className = "plot-dims";
      dimsEl.textContent = `${width}×${height}`;
      meta.appendChild(dimsEl);
    }

    const actions = document.createElement("div");
    actions.className = "plot-actions";

    const dlBtn = document.createElement("a");
    dlBtn.className = "btn btn-secondary btn-sm";
    dlBtn.href = dataUrl;
    dlBtn.download = filename;
    dlBtn.textContent = "Download PNG";
    actions.appendChild(dlBtn);

    header.appendChild(meta);
    header.appendChild(actions);

    const wrap = document.createElement("div");
    wrap.className = "plot-image-wrap";
    const img = document.createElement("img");
    img.src = dataUrl;
    img.alt = safeLabel;
    img.addEventListener("click", () => openLightbox(dataUrl, safeLabel, filename));
    wrap.appendChild(img);

    card.appendChild(header);
    card.appendChild(wrap);
    el.plotsContainer.appendChild(card);
    el.plotsContainer.scrollTop = el.plotsContainer.scrollHeight;
  }

  function clearOutput() {
    el.consoleOutput.innerHTML = "";
    el.consoleOutput.appendChild(el.consoleEmpty);
    consoleEntries = 0;
    updateConsoleCount();

    el.plotsContainer.innerHTML = "";
    el.plotsContainer.appendChild(el.plotsEmpty);
    el.plotsEmpty.hidden = false;
    plotCounter = 0;
    el.plotsCount.hidden = true;
    el.plotsCount.textContent = "0";
    el.execTime.textContent = isReady ? "Ready" : "Loading";
  }

  el.btnClearOutput.addEventListener("click", clearOutput);

  // Lightbox Modal
  function openLightbox(src, title, downloadName = "image.png") {
    el.lightboxImg.src = src;
    el.lightboxTitle.textContent = title;
    el.lightboxDownload.href = src;
    el.lightboxDownload.download = downloadName;
    el.lightboxModal.hidden = false;
  }

  function closeLightbox() {
    el.lightboxModal.hidden = true;
    el.lightboxImg.src = "";
  }

  el.lightboxClose.addEventListener("click", closeLightbox);
  el.lightboxBackdrop.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !el.lightboxModal.hidden) {
      closeLightbox();
    }
  });

  // Global keyboard shortcut (in case focus is outside CodeMirror)
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      runPythonCode();
    }
  });

  // =========================================================================
  // Split-Screen Drag Resizer
  // =========================================================================
  (function setupResizer() {
    let dragging = false;

    el.splitResizer.addEventListener("pointerdown", (e) => {
      dragging = true;
      el.splitResizer.classList.add("is-dragging");
      el.splitResizer.setPointerCapture(e.pointerId);
      document.body.style.userSelect = "none";
    });

    el.splitResizer.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const rect = el.workspace.getBoundingClientRect();
      const isVerticalStack = window.innerWidth <= 860;
      if (isVerticalStack) {
        const pct = ((e.clientY - rect.top) / rect.height) * 100;
        const clamped = Math.max(22, Math.min(78, pct));
        el.paneEditor.style.flex = `0 0 ${clamped}%`;
      } else {
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        const clamped = Math.max(25, Math.min(75, pct));
        el.paneEditor.style.flex = `0 0 ${clamped}%`;
      }
      editor.refresh();
    });

    function stopDrag(e) {
      if (!dragging) return;
      dragging = false;
      el.splitResizer.classList.remove("is-dragging");
      document.body.style.userSelect = "";
      if (e && e.pointerId !== undefined) {
        try {
          el.splitResizer.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      editor.refresh();
    }

    el.splitResizer.addEventListener("pointerup", stopDrag);
    el.splitResizer.addEventListener("pointercancel", stopDrag);
    window.addEventListener("resize", () => editor.refresh());
  })();

  // =========================================================================
  // JS <-> Python Bridges (called from patched Python builtins/libraries)
  // =========================================================================
  window.__pyIdeEchoInput = (promptText, userValue) => {
    appendInputEcho(promptText, userValue);
  };

  window.__pyIdeAddPlot = (dataUrl, label, width, height) => {
    addPlotCard(dataUrl, label, width, height);
  };

  window.__pyIdeLogSystem = (message) => {
    appendConsole(message, "system");
  };

  // =========================================================================
  // Virtual Filesystem Management (Files Tab & Image Uploads)
  // =========================================================================
  const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".tif", ".tiff"]);

  function getExt(name) {
    const idx = name.lastIndexOf(".");
    return idx >= 0 ? name.slice(idx).toLowerCase() : "";
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function mimeFromFilename(name) {
    const ext = getExt(name);
    if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
    if (ext === ".png") return "image/png";
    if (ext === ".gif") return "image/gif";
    if (ext === ".webp") return "image/webp";
    if (ext === ".bmp") return "image/bmp";
    return "application/octet-stream";
  }

  function getOrCreateFilePreviewUrl(filename, fullPath) {
    if (!IMAGE_EXTS.has(getExt(filename))) return null;
    try {
      const bytes = pyodide.FS.readFile(fullPath);
      const blob = new Blob([bytes], { type: mimeFromFilename(filename) });
      const prev = filePreviewUrls.get(filename);
      if (prev) URL.revokeObjectURL(prev);
      const url = URL.createObjectURL(blob);
      filePreviewUrls.set(filename, url);
      return url;
    } catch {
      return null;
    }
  }

  function refreshFilesList() {
    if (!pyodide) return;
    el.filesCwd.innerHTML = `Path: <code>${escapeHtml(pyCwd)}</code>`;

    let entries = [];
    try {
      entries = pyodide.FS.readdir(pyCwd)
        .filter((name) => name !== "." && name !== "..")
        .map((name) => {
          const fullPath = pyCwd.endsWith("/") ? `${pyCwd}${name}` : `${pyCwd}/${name}`;
          let stat;
          try {
            stat = pyodide.FS.stat(fullPath);
          } catch {
            return null;
          }
          const isDir = pyodide.FS.isDir(stat.mode);
          return isDir ? null : { name, fullPath, size: stat.size };
        })
        .filter(Boolean)
        .sort((a, b) => {
          if (a.name === "paris.jpeg") return -1;
          if (b.name === "paris.jpeg") return 1;
          return a.name.localeCompare(b.name);
        });
    } catch {
      entries = [];
    }

    el.filesCount.textContent = String(entries.length);
    el.filesList.innerHTML = "";

    if (entries.length === 0) {
      const p = document.createElement("p");
      p.className = "muted";
      p.style.textAlign = "center";
      p.style.padding = "20px";
      p.textContent = "No files in virtual working directory yet.";
      el.filesList.appendChild(p);
      return;
    }

    for (const file of entries) {
      const item = document.createElement("div");
      item.className = "file-item";

      const thumb = document.createElement("div");
      thumb.className = "file-thumb";
      const previewUrl = getOrCreateFilePreviewUrl(file.name, file.fullPath);
      if (previewUrl) {
        const img = document.createElement("img");
        img.src = previewUrl;
        img.alt = file.name;
        img.addEventListener("click", () => openLightbox(previewUrl, file.name, file.name));
        thumb.appendChild(img);
      } else {
        thumb.textContent = (getExt(file.name).replace(".", "") || "FILE").toUpperCase();
      }

      const info = document.createElement("div");
      info.className = "file-info";
      const nameEl = document.createElement("div");
      nameEl.className = "file-name";
      nameEl.textContent = file.name;

      const metaEl = document.createElement("div");
      metaEl.className = "file-meta";
      const sizeSpan = document.createElement("span");
      sizeSpan.textContent = formatBytes(file.size);
      metaEl.appendChild(sizeSpan);
      if (bundledFiles.has(file.name)) {
        const tag = document.createElement("span");
        tag.className = "file-tag";
        tag.textContent = "Bundled";
        metaEl.appendChild(tag);
      }

      info.appendChild(nameEl);
      info.appendChild(metaEl);

      const actions = document.createElement("div");
      actions.className = "file-actions";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn-secondary btn-sm";
      copyBtn.textContent = "Copy Name";
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(file.name);
        } catch {
          fallbackCopyText(file.name);
        }
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy Name";
        }, 1200);
      });
      actions.appendChild(copyBtn);

      if (!bundledFiles.has(file.name)) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "icon-btn";
        delBtn.title = `Delete ${file.name}`;
        delBtn.textContent = "✕";
        delBtn.addEventListener("click", () => {
          try {
            pyodide.FS.unlink(file.fullPath);
            const url = filePreviewUrls.get(file.name);
            if (url) {
              URL.revokeObjectURL(url);
              filePreviewUrls.delete(file.name);
            }
            refreshFilesList();
          } catch (err) {
            appendConsole(`Failed to remove ${file.name}: ${err.message}`, "stderr");
          }
        });
        actions.appendChild(delBtn);
      }

      item.appendChild(thumb);
      item.appendChild(info);
      item.appendChild(actions);
      el.filesList.appendChild(item);
    }
  }

  async function handleUploadedFiles(fileList) {
    if (!pyodide || !fileList || fileList.length === 0) return;
    let added = 0;
    for (const file of Array.from(fileList)) {
      const safeName = file.name.replace(/[\\/]/g, "_");
      const targetPath = pyCwd.endsWith("/") ? `${pyCwd}${safeName}` : `${pyCwd}/${safeName}`;
      try {
        const buffer = await file.arrayBuffer();
        pyodide.FS.writeFile(targetPath, new Uint8Array(buffer));
        added += 1;
        appendConsole(`[Files] Added "${safeName}" (${formatBytes(file.size)}) to ${pyCwd}`, "system");
      } catch (err) {
        appendConsole(`[Files] Failed to upload "${safeName}": ${err.message}`, "stderr");
      }
    }
    if (added > 0) {
      refreshFilesList();
      switchTab("files");
    }
  }

  el.btnUploadImage.addEventListener("click", () => el.imageUploadInput.click());
  el.imageUploadInput.addEventListener("change", () => {
    handleUploadedFiles(el.imageUploadInput.files);
    el.imageUploadInput.value = "";
  });

  ["dragenter", "dragover"].forEach((evt) => {
    el.filesDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      el.filesDropzone.classList.add("is-dragover");
    });
  });
  ["dragleave", "drop"].forEach((evt) => {
    el.filesDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      el.filesDropzone.classList.remove("is-dragover");
    });
  });
  el.filesDropzone.addEventListener("drop", (e) => {
    handleUploadedFiles(e.dataTransfer?.files);
  });

  // =========================================================================
  // Python Compatibility Patches (Run Once During Startup)
  // =========================================================================
  const PYTHON_COMPAT_BOOTSTRAP = `
import builtins
import base64
import io
import os
import sys
import js

# 1. Interactive input() override using synchronous window.prompt()
def _browser_input(prompt=""):
    sys.stdout.flush()
    sys.stderr.flush()
    prompt_str = "" if prompt is None else str(prompt)
    dialog_prompt = prompt_str if prompt_str else "Enter input:"
    result = js.window.prompt(dialog_prompt)
    if result is None:
        js.window.__pyIdeEchoInput(prompt_str, "<cancelled>")
        raise EOFError("EOF when reading a line (input prompt cancelled)")
    result_str = str(result)
    js.window.__pyIdeEchoInput(prompt_str, result_str)
    return result_str

builtins.input = _browser_input

# 2. Inline Matplotlib rendering (Agg backend + patched plt.show())
os.environ["MPLBACKEND"] = "Agg"
import matplotlib
matplotlib.use("Agg", force=True)
import matplotlib.pyplot as plt

def _flush_matplotlib_figures():
    fignums = list(plt.get_fignums())
    if not fignums:
        return 0
    rendered = 0
    for num in fignums:
        fig = plt.figure(num)
        label = f"Figure {num}"
        if fig._suptitle and fig._suptitle.get_text():
            label = fig._suptitle.get_text()
        elif fig.axes and fig.axes[0].get_title():
            label = fig.axes[0].get_title()

        buf = io.BytesIO()
        fig.savefig(buf, format="png", dpi=130, bbox_inches="tight", facecolor=fig.get_facecolor())
        buf.seek(0)
        png_bytes = buf.getvalue()
        buf.close()

        # Parse PNG dimensions from IHDR header (bytes 16..24)
        width, height = 0, 0
        if len(png_bytes) >= 24 and png_bytes[:8] == b"\\x89PNG\\r\\n\\x1a\\n":
            width = int.from_bytes(png_bytes[16:20], "big")
            height = int.from_bytes(png_bytes[20:24], "big")

        b64 = base64.b64encode(png_bytes).decode("ascii")
        js.window.__pyIdeAddPlot(f"data:image/png;base64,{b64}", label, width, height)
        rendered += 1

    plt.close("all")
    return rendered

def _patched_plt_show(*args, **kwargs):
    _flush_matplotlib_figures()

plt.show = _patched_plt_show
matplotlib.pyplot.show = _patched_plt_show

# 3. OpenCV cv2.imread() Windows/local OS path fallback
import cv2
_orig_cv2_imread = cv2.imread

def _patched_cv2_imread(filename, flags=None):
    path_str = os.fspath(filename) if hasattr(filename, "__fspath__") else str(filename)
    resolved = path_str

    if not os.path.exists(resolved):
        base = path_str.replace("\\\\", "/").split("/")[-1]
        cwd = os.getcwd()
        candidate = os.path.join(cwd, base)
        if os.path.exists(candidate):
            resolved = candidate
        elif os.path.exists(base):
            resolved = base
        else:
            # Case-insensitive fallback in current working directory
            lower_map = {f.lower(): os.path.join(cwd, f) for f in os.listdir(cwd)}
            if base.lower() in lower_map:
                resolved = lower_map[base.lower()]

        if resolved != path_str:
            js.window.__pyIdeLogSystem(f'[cv2.imread] Mapped "{path_str}" -> "./{os.path.basename(resolved)}"')

    if flags is None:
        return _orig_cv2_imread(resolved)
    return _orig_cv2_imread(resolved, flags)

cv2.imread = _patched_cv2_imread

# 4. Pre-bundled NLTK data path & CORS-safe nltk.download() patch
import nltk
import nltk.downloader

os.environ["NLTK_DATA"] = "/nltk_data"
if "/nltk_data" not in nltk.data.path:
    nltk.data.path.insert(0, "/nltk_data")

def _patched_nltk_download(
    info_or_id=None,
    download_dir=None,
    quiet=False,
    force=False,
    halt_on_error=True,
    raise_on_error=False,
    print_error_to=None,
    subcollections=True,
    *args,
    **kwargs,
):
    if not quiet:
        pkg = "all" if info_or_id is None else str(info_or_id)
        print(f"[nltk_data] Using pre-bundled offline data for '{pkg}' (/nltk_data).")
    return True

nltk.download = _patched_nltk_download
nltk.downloader.download = _patched_nltk_download
`;

  // Helper to ensure directories exist in Pyodide FS
  function ensureFsDir(dirPath) {
    const parts = dirPath.split("/").filter(Boolean);
    let current = "";
    for (const part of parts) {
      current += `/${part}`;
      try {
        pyodide.FS.stat(current);
      } catch {
        pyodide.FS.mkdir(current);
      }
    }
  }

  async function mountBundledNltkData() {
    ensureFsDir("/nltk_data");
    await Promise.all(
      NLTK_DATA_FILES.map(async (relPath) => {
        const res = await fetch(`./nltk_data/${relPath}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch ./nltk_data/${relPath} (HTTP ${res.status})`);
        }
        const buf = await res.arrayBuffer();
        const destPath = `/nltk_data/${relPath}`;
        const parentDir = destPath.slice(0, destPath.lastIndexOf("/"));
        ensureFsDir(parentDir);
        pyodide.FS.writeFile(destPath, new Uint8Array(buf));
      })
    );
  }

  async function mountBundledImages() {
    const res = await fetch("./paris.jpeg");
    if (!res.ok) {
      throw new Error(`Failed to fetch ./paris.jpeg (HTTP ${res.status})`);
    }
    const buf = await res.arrayBuffer();
    const targetPath = pyCwd.endsWith("/") ? `${pyCwd}paris.jpeg` : `${pyCwd}/paris.jpeg`;
    pyodide.FS.writeFile(targetPath, new Uint8Array(buf));
    bundledFiles.add("paris.jpeg");
  }

  // =========================================================================
  // Main Startup Initialization
  // =========================================================================
  async function initializeIde() {
    el.startupErrorBox.hidden = true;
    el.btnRun.disabled = true;
    el.btnRunLabel.textContent = "Loading…";
    setRuntimeStatus("loading", "Initializing runtime…");

    try {
      // Step 1: Load Pyodide Core
      setStepState("pyodide", "active");
      setStartupProgress(10, "Loading Pyodide runtime (Python 3)…");

      pyodide = await loadPyodide({ indexURL: PYODIDE_INDEX_URL });
      pyodide.setStdout({ batched: (msg) => appendConsole(msg, "stdout") });
      pyodide.setStderr({
        batched: (msg) => {
          if (typeof msg === "string" && msg.includes("Matplotlib is building the font cache")) {
            return;
          }
          appendConsole(msg, "stderr");
        },
      });

      pyCwd = await pyodide.runPythonAsync("import os; os.getcwd()");
      await pyodide.loadPackage(["micropip"]);

      setStepState("pyodide", "done");

      // Step 2: Load NumPy & Matplotlib
      setStepState("numpy-mpl", "active");
      setStartupProgress(32, "Loading NumPy & Matplotlib…");
      await pyodide.loadPackage(["numpy", "matplotlib"]);
      setBadgeState(el.badgeMatplotlib, "ready", "Matplotlib ready (Agg inline mode)");
      setStepState("numpy-mpl", "done");

      // Step 3: Load OpenCV
      setStepState("opencv", "active");
      setStartupProgress(56, "Loading OpenCV (cv2)…");
      await pyodide.loadPackage(["opencv-python"]);
      setBadgeState(el.badgeOpenCV, "ready", "OpenCV (cv2) ready");
      setStepState("opencv", "done");

      // Step 4: Install NLTK + Mount Pre-Bundled Tokenizer Data
      setStepState("nltk", "active");
      setStartupProgress(76, "Installing NLTK & mounting pre-bundled tokenizers…");
      const micropip = pyodide.pyimport("micropip");
      await micropip.install("nltk");
      await mountBundledNltkData();
      setBadgeState(el.badgeNLTK, "ready", "NLTK ready (offline punkt + punkt_tab)");
      setStepState("nltk", "done");

      // Step 5: Mount paris.jpeg & Apply Compatibility Patches
      setStepState("assets", "active");
      setStartupProgress(92, "Loading paris.jpeg & applying compatibility patches…");
      await mountBundledImages();
      await pyodide.runPythonAsync(PYTHON_COMPAT_BOOTSTRAP);
      refreshFilesList();
      setStepState("assets", "done");

      // Ready!
      setStartupProgress(100, "Python 3 environment ready!");
      isReady = true;
      el.btnRun.disabled = false;
      el.btnRunLabel.textContent = "Run";
      setRuntimeStatus("ready", "Python 3 Ready");
      el.execTime.textContent = "Ready";

      setTimeout(() => {
        el.startupOverlay.classList.add("is-hidden");
        editor.refresh();
      }, 280);
    } catch (err) {
      console.error("IDE initialization failed:", err);
      const activeStep = el.startupSteps.querySelector("li.is-active");
      if (activeStep) {
        activeStep.classList.remove("is-active");
        activeStep.classList.add("is-error");
      }
      if (!el.badgeMatplotlib.classList.contains("is-ready")) {
        setBadgeState(el.badgeMatplotlib, "error", "Failed to load");
      }
      if (!el.badgeOpenCV.classList.contains("is-ready")) {
        setBadgeState(el.badgeOpenCV, "error", "Failed to load");
      }
      if (!el.badgeNLTK.classList.contains("is-ready")) {
        setBadgeState(el.badgeNLTK, "error", "Failed to load");
      }

      setRuntimeStatus("error", "Initialization failed");
      el.startupErrorMsg.textContent = err?.message || String(err);
      el.startupErrorBox.hidden = false;
    }
  }

  el.btnRetryInit.addEventListener("click", () => {
    for (const li of el.startupSteps.querySelectorAll("li")) {
      li.classList.remove("is-active", "is-done", "is-error");
    }
    setBadgeState(el.badgeMatplotlib, "loading");
    setBadgeState(el.badgeOpenCV, "loading");
    setBadgeState(el.badgeNLTK, "loading");
    initializeIde();
  });

  // =========================================================================
  // Execute Python Code
  // =========================================================================
  async function runPythonCode() {
    if (!isReady || isRunning) return;
    const code = editor.getValue();
    if (!code.trim()) return;

    isRunning = true;
    runCounter += 1;
    plotsInCurrentRun = 0;

    el.btnRun.disabled = true;
    el.btnRun.classList.add("is-running");
    el.btnRunLabel.textContent = "Running…";
    setRuntimeStatus("running", "Running script…");

    appendRunBanner(`Run #${runCounter}`);

    const startTime = performance.now();
    let hadError = false;

    try {
      // Clear any leftover figures from previous interrupted runs
      await pyodide.runPythonAsync("import matplotlib.pyplot as _plt; _plt.close('all')");

      // Execute user script in a fresh global scope? Keep __main__ namespace so variables feel natural
      await pyodide.runPythonAsync(code);

      // Flush any figures that were created without an explicit plt.show()
      await pyodide.runPythonAsync("_flush_matplotlib_figures()");
    } catch (err) {
      hadError = true;
      const msg = err?.message ? String(err.message) : String(err);
      appendConsole(msg.trimEnd(), "stderr");
    } finally {
      const elapsed = Math.round(performance.now() - startTime);
      el.execTime.textContent = `${elapsed} ms`;
      isRunning = false;
      el.btnRun.disabled = false;
      el.btnRun.classList.remove("is-running");
      el.btnRunLabel.textContent = "Run";
      setRuntimeStatus(hadError ? "error" : "ready", hadError ? "Finished with error" : "Python 3 Ready");
      refreshFilesList();

      // Auto-focus Plots tab when a run produces inline figures; otherwise show Console
      if (!hadError && plotsInCurrentRun > 0) {
        switchTab("plots");
      } else {
        switchTab("console");
      }
    }
  }

  el.btnRun.addEventListener("click", runPythonCode);

  // =========================================================================
  // Install Extra Packages via micropip
  // =========================================================================
  function setPkgStatus(text, state = "") {
    el.pkgStatus.hidden = !text;
    el.pkgStatus.textContent = text;
    el.pkgStatus.classList.remove("is-success", "is-error");
    if (state) el.pkgStatus.classList.add(`is-${state}`);
  }

  async function installExtraPackages(e) {
    if (e) e.preventDefault();
    if (!isReady) {
      setPkgStatus("Wait for Pyodide to finish loading first.", "error");
      return;
    }

    const raw = el.pkgInput.value.trim();
    if (!raw) return;

    const pkgs = raw
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (pkgs.length === 0) return;

    el.btnInstallPkg.disabled = true;
    el.btnInstallPkg.classList.add("is-installing");
    setPkgStatus(`Installing ${pkgs.join(", ")} via micropip…`);

    try {
      const micropip = pyodide.pyimport("micropip");
      for (const pkg of pkgs) {
        await micropip.install(pkg);
      }
      setPkgStatus(`Installed ${pkgs.join(", ")} successfully.`, "success");
      appendConsole(`[micropip] Successfully installed: ${pkgs.join(", ")}`, "system");
      el.pkgInput.value = "";
    } catch (err) {
      const msg = err?.message || String(err);
      setPkgStatus(`Install failed: ${msg.split("\n").pop()}`, "error");
      appendConsole(`[micropip] Error installing ${pkgs.join(", ")}:\n${msg}`, "stderr");
    } finally {
      el.btnInstallPkg.disabled = false;
      el.btnInstallPkg.classList.remove("is-installing");
    }
  }

  el.pkgForm.addEventListener("submit", installExtraPackages);
  el.btnInstallPkg.addEventListener("click", installExtraPackages);

  // Start booting Python 3 in the browser
  initializeIde();
})();
