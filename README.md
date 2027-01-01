# PyWeb Studio — Unified Browser Python 3 IDE

A zero-build, iPad-friendly, GitHub Pages-ready Python 3 IDE powered by [Pyodide](https://pyodide.org/) and [CodeMirror 5](https://codemirror.net/). Everything runs **100% client-side** inside your browser—user scripts and exported PNG/PDF files are never uploaded to any server or saved to GitHub.

## Live Demo
- **GitHub Pages:** https://nishuraj2570-commits.github.io/python-on-a-webiste-/

## Features
- **Zero-build static architecture:** Root-level `index.html`, `style.css`, `app.js`, and `.nojekyll` using strictly relative paths (`./...`).
- **One unified environment (zero switching):**
  - Auto-loaded on startup with progress indicator: Python stdlib (`statistics`, `math`, `random`, `json`, `csv`, `re`, etc.), `numpy`, `matplotlib`, `opencv-python` (`cv2`), and `nltk`.
  - Automatic zero-click loading on **Run** via `pyodide.loadPackagesFromImports(code)` for `pandas`, `scipy`, `scikit-learn` (`sklearn`), `Pillow` (`PIL`), `sympy`, `seaborn`, `beautifulsoup4` (`bs4`), `networkx`, `statsmodels`, and more.
  - Automatic `micropip.install()` fallback for unresolved pure-Python imports (with common alias mapping like `bs4` → `beautifulsoup4`, `sklearn` → `scikit-learn`, `PIL` → `pillow`), plus an optional **`+ Package`** toolbar button.
- **Multi-file runnable Python tabs:** Pre-created `main.py` and `program2.py` with touch-friendly `+ New File`, rename, and close controls (last tab protected). All open tabs sync into Pyodide's virtual working directory before each run so files can `import` each other, and persist locally in `localStorage`.
- **iPad-friendly local PNG, A4 PDF & Share export:** Optional **Title / Question** box + **Download PNG** (`scale: 2`), **Download PDF** (auto-paginated A4 via `jsPDF`), and **Share / Photos** (native Web Share API when supported, with local PNG download fallback). Uses a pure-white print-ready layout with the header, full code block, console text (including `input()` echoes), and base64 Matplotlib/OpenCV plots.
- **Compatibility fixes built in:**
  - Interactive `input()` override echoing prompts and values to the Console.
  - Inline Matplotlib `Agg` rendering with patched `plt.show()` and PNG download.
  - Bundled `paris.jpeg`, **Upload Image** / drag-and-drop in **Files**, and `cv2.imread()` Windows/OS path fallback (`r"C:\Users\Admin\Downloads\paris.jpeg"` → `./paris.jpeg`).
  - Pre-bundled offline English NLTK `punkt` and `punkt_tab` tokenizers under `./nltk_data/tokenizers/`, mounted at `/nltk_data` with `nltk.download()` monkey-patched to succeed offline.
- **6 Starter Examples:** `input()` & `statistics.mean()`, `statistics` module, Matplotlib chart, OpenCV `paris.jpeg`, NLTK `PorterStemmer`, and a Combined multi-library example (`statistics` + `cv2` + `matplotlib` + `nltk`).

## Local Preview
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080/`.
