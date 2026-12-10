"""Serve the repo root and save POSTed PNG data URLs to scripts/buoy_renders/out/<name>.png.

    python3 scripts/buoy_renders/server.py   # then open http://127.0.0.1:8777/scripts/buoy-renders/render.html?run
"""
import base64, http.server, pathlib, urllib.parse
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(__file__).resolve().parent / "out"
OUT.mkdir(exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def do_POST(self):
        name = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)["name"][0]
        data = self.rfile.read(int(self.headers["Content-Length"])).decode()
        (OUT / f"{pathlib.Path(name).name}.png").write_bytes(base64.b64decode(data.split(",", 1)[1]))
        self.send_response(204); self.end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("127.0.0.1", 8777), H).serve_forever()
