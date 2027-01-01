# PyWeb Studio — Browser Python 3 IDE

A zero-build, GitHub Pages-ready Python 3 IDE powered by [Pyodide](https://pyodide.org/) and [CodeMirror 5](https://codemirror.net/). Everything runs directly inside your browser—no backend server required.

## Live Demo
- **GitHub Pages:** https://nishuraj2570-commits.github.io/python-on-a-webiste-/

## Features
- **Zero-build static architecture:** Root-level `index.html`, `style.css`, `app.js`, and `.nojekyll` using strictly relative paths (`./...`).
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
