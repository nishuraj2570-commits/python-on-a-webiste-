# PyWeb Studio — Browser Python 3 IDE

A zero-build, GitHub Pages-ready Python 3 IDE powered by [Pyodide](https://pyodide.org/) and [CodeMirror 5](https://codemirror.net/). Everything runs **100% client-side** inside your browser—user code and exported files are never sent to any server or saved to GitHub.

## Live Demo
- **GitHub Pages:** https://nishuraj2570-commits.github.io/python-on-a-webiste-/

## Features
- **Zero-build static architecture:** Root-level `index.html`, `style.css`, `app.js`, and `.nojekyll` using strictly relative paths (`./...`).
- **Multi-file runnable Python tabs:** Pre-created `main.py` and `program2.py` with touch-friendly `+ New File`, rename, and close controls (protecting the last remaining tab). All tabs are synced into Pyodide's virtual working directory before each run so files can `import` each other, and saved locally in `localStorage`.
- **Local PNG, A4 PDF & iPadOS Share export:** Optional **Title / Question** box + **Download PNG** (`scale: 2`), **Download PDF** (auto-paginated A4 via `jsPDF`), and **Share** (native Web Share API for Save to Photos / Files on iPadOS, with local PNG download fallback). Built on a pure-white print-ready layout containing the header, full code block, console text (including `input()` echoes), and base64 Matplotlib/OpenCV plots.
- **Pre-loaded Python libraries:** Standard library (`statistics`, etc.), `numpy`, `matplotlib`, `opencv-python` (`cv2`), and `nltk`.
- **Interactive `input()` support:** Synchronous prompt override that echoes both prompts and entered values directly into the Console.
- **Inline Matplotlib rendering:** Configured with the `Agg` backend and patched `plt.show()` to render crisp inline PNGs with **Download PNG** and lightbox zoom.
- **OpenCV & Windows path fallback:** Bundles `paris.jpeg`, supports uploading additional images via the **Files** tab (or drag-and-drop), and automatically maps local OS paths (e.g., `r"C:\Users\Admin\Downloads\paris.jpeg"`) to Pyodide's virtual filesystem.
- **Offline, CORS-safe NLTK data:** Pre-bundles English `punkt` and `punkt_tab` tokenizers under `./nltk_data/tokenizers/`, mounts them at `/nltk_data`, and patches `nltk.download(...)` to succeed offline without network/CORS errors.
- **On-demand package installer:** Install additional pure-Python packages anytime via `micropip`.
- **5 Starter Templates:** `input()` & `statistics.mean()`, `statistics` module, Matplotlib chart, OpenCV `paris.jpeg`, and NLTK tokenization + `PorterStemmer`.

## Local Preview
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080/`.
