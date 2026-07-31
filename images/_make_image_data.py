# -*- coding: utf-8 -*-
"""把需要「放大 / 下載」的圖片，轉成 base64 data URL 寫進 js/圖片資料.js，
   讓 file:// 直接開啟時也能『另存新檔』下載，不會跳到黑畫面。

   會自動收錄：
     - images/順向球.png
     - images/禮物盒位置_*.png（有幾張就收幾張）
   之後若新增/更換這些圖片，重新執行本檔即可。"""
import os
import glob
import base64
import io
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BASE)
OUT = os.path.join(ROOT, "js", "圖片資料.js")

# 內嵌下載用的圖片會先「縮圖 + 重新壓縮」，避免 js/圖片資料.js 過大拖慢載入。
MAX_SIDE = 1600      # 最長邊上限（像素）
JPEG_QUALITY = 82    # JPEG 壓縮品質


def collect():
    paths = []
    # 順向球（任何常見副檔名）
    for pat in ("順向球.png", "順向球.jpg", "順向球.jpeg"):
        p = os.path.join(BASE, pat)
        if os.path.exists(p):
            paths.append(p)
    # 禮物盒位置照片（png / jpg / jpeg 都收）
    for ext in ("png", "jpg", "jpeg"):
        for p in sorted(glob.glob(os.path.join(BASE, "禮物盒位置_*." + ext))):
            paths.append(p)
    return paths


def to_data_url(path):
    """縮圖 + 重新壓縮，回傳 base64 data URL。
       .jpg/.jpeg → 壓成 JPEG；.png → 維持 PNG。"""
    ext = os.path.splitext(path)[1].lower()
    img = Image.open(path)

    # 依最長邊等比例縮小
    w, h = img.size
    scale = min(1.0, MAX_SIDE / max(w, h))
    if scale < 1.0:
        img = img.resize(
            (max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)

    buf = io.BytesIO()
    if ext in (".jpg", ".jpeg"):
        img.convert("RGB").save(
            buf, "JPEG", quality=JPEG_QUALITY, optimize=True)
        mime = "image/jpeg"
    else:
        img.save(buf, "PNG", optimize=True)
        mime = "image/png"

    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return "data:" + mime + ";base64," + b64


def main():
    paths = collect()
    lines = []
    for path in paths:
        rel = "images/" + os.path.basename(path)
        data = to_data_url(path)
        lines.append('  "' + rel + '": "' + data + '"')
        print("  收錄:", rel, "(", round(len(data) / 1024), "KB )")

    with open(OUT, "w", encoding="utf-8") as f:
        f.write("/* 自動產生：內嵌圖片的 base64 data URL，供 file:// 直接下載用。 */\n")
        f.write("const IMAGE_DATA_URLS = {\n")
        f.write(",\n".join(lines))
        f.write("\n};\n")

    print("已寫入:", OUT, "（共", len(paths), "張圖）")


if __name__ == "__main__":
    main()
