"""Mesh STEP files to compact JSON (mm) for the site renders. Scratch tool for the Buoy page."""
import json, sys
from pathlib import Path
import cadquery as cq

def mesh(path, tol=0.15, ang=0.2):
    shape = cq.importers.importStep(str(path)).val()
    bb = shape.BoundingBox()
    verts, tris = shape.tessellate(tol, ang)
    return {"bbox": [[bb.xmin, bb.ymin, bb.zmin], [bb.xmax, bb.ymax, bb.zmax]],
            "verts": [round(c, 3) for v in verts for c in (v.x, v.y, v.z)],
            "tris": [i for t in tris for i in t]}

out = Path(sys.argv[1]); out.mkdir(exist_ok=True)
for name, path in (a.split("=", 1) for a in sys.argv[2:]):
    m = mesh(path)
    (out / f"{name}.json").write_text(json.dumps(m))
    lo, hi = m["bbox"]
    print(f"{name}: {len(m['tris'])//3} tris, size mm "
          f"{hi[0]-lo[0]:.1f} x {hi[1]-lo[1]:.1f} x {hi[2]-lo[2]:.1f}, z {lo[2]:.1f}..{hi[2]:.1f}")
