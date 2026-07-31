# -*- coding: utf-8 -*-
"""把 images/來源/1~12 裁（補白）成正方形，拼成 4欄 x 3列，輸出 PNG 與 JPG。"""
import os
import glob
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(BASE, "來源")

CELL = 512            # 每格邊長（像素）
COLS, ROWS = 4, 3     # 4 欄 x 3 列
BG = (255, 255, 255)  # 補白背景色（白）


def find_source(n):
    """依編號找到來源檔（副檔名不限）。"""
    hits = glob.glob(os.path.join(SRC_DIR, f"{n}.*"))
    hits = [h for h in hits if not h.lower().endswith(".py")]
    if not hits:
        raise FileNotFoundError(f"找不到來源圖 {n}.*（在 {SRC_DIR}）")
    return sorted(hits)[0]


def pad_to_square(img):
    """不裁切：以最長邊為邊長，置中補白成正方形。"""
    img = img.convert("RGBA")
    side = max(img.size)
    canvas = Image.new("RGBA", (side, side), BG + (255,))
    x = (side - img.width) // 2
    y = (side - img.height) // 2
    canvas.paste(img, (x, y), img)          # 用 alpha 當遮罩，透明處顯示白底
    return canvas.convert("RGB")


def main():
    board = Image.new("RGB", (CELL * COLS, CELL * ROWS), BG)
    for i in range(1, 13):
        src = find_source(i)
        img = Image.open(src)
        sq = pad_to_square(img).resize((CELL, CELL), Image.LANCZOS)
        idx = i - 1
        col = idx % COLS
        row = idx // COLS
        board.paste(sq, (col * CELL, row * CELL))
        print(f"  第{i:>2}格 <- {os.path.basename(src)}")

    png_path = os.path.join(BASE, "拼圖合併.png")
    jpg_path = os.path.join(BASE, "拼圖合併.jpg")
    board.save(png_path, "PNG")
    board.save(jpg_path, "JPEG", quality=92)
    print("完成：")
    print("  " + png_path)
    print("  " + jpg_path)
    print(f"  尺寸 {board.width} x {board.height}")


if __name__ == "__main__":
    main()
