"""Loopback-only static server for the built studio, matching deployment security headers."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1] / "dist"
port = int(sys.argv[1]) if len(sys.argv) > 1 else 7200
headers = {}
for line in (root / "_headers").read_text().splitlines():
    if line.startswith("/*"):
        continue
    if line.startswith("  ") and ":" in line:
        key, value = line.strip().split(":", 1)
        if key not in ("Strict-Transport-Security", "Cache-Control", "Service-Worker-Allowed"):
            headers[key] = value.strip()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)

    def end_headers(self):
        for key, value in headers.items():
            self.send_header(key, value)
        if self.path.split("?", 1)[0] == "/sw.js":
            self.send_header("Service-Worker-Allowed", "/")
            self.send_header("Cache-Control", "no-store")
        else:
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404, "Directory listing disabled")
        return None

if __name__ == "__main__":
    if not (root / "index.html").is_file():
        raise SystemExit("Production build missing. Run ./scripts/build-local.sh.")
    with ThreadingHTTPServer(("127.0.0.1", port), Handler) as server:
        print(f"Field Atlas Studio: http://127.0.0.1:{port}", flush=True)
        server.serve_forever()
