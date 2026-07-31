# -*- coding: utf-8 -*-
"""把正面(順傑羊-拼圖圖案2.png) 與 背面(順傑相關拼圖.jpg) 排成可列印的 A4 橫版。
   雙面列印用：正面 1 張、背面 2 版（長邊翻頁=左右鏡像、短邊翻頁=上下鏡像）。
   正反圖置中於相同的「拼圖區」，確保裁成 12 片時正背面對齊。"""
import os
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
FRONT_SRC = os.path.join(BASE, "順傑羊-拼圖圖案2.png")
BACK_SRC = os.path.join(BASE, "順傑相關拼圖.jpg")

DPI = 300
MM = DPI / 25.4
# A4 橫版
PAGE_W = round(297 * MM)   # 3508
PAGE_H = round(210 * MM)   # 2480
MARGIN = round(5 * MM)     # 約 59px（5mm）
BG = (255, 255, 255)

# 拼圖區（正反面共用同一矩形，才能對齊）
AREA_X = MARGIN
AREA_Y = MARGIN
AREA_W = PAGE_W - 2 * MARGIN
AREA_H = PAGE_H - 2 * MARGIN


def fit_centered(img):
    """保持比例縮放，置中貼進拼圖區，回傳一張 A4 白底頁。"""
    img = img.convert("RGBA")
    scale = min(AREA_W / img.width, AREA_H / img.height)
    new_w = max(1, round(img.width * scale))
    new_h = max(1, round(img.height * scale))
    resized = img.resize((new_w, new_h), Image.LANCZOS)

    page = Image.new("RGB", (PAGE_W, PAGE_H), BG)
    x = AREA_X + (AREA_W - new_w) // 2
    y = AREA_Y + (AREA_H - new_h) // 2
    page.paste(resized, (x, y), resized)
    return page


def save_both(page, name):
    png = os.path.join(BASE, name + ".png")
    jpg = os.path.join(BASE, name + ".jpg")
    page.save(png, "PNG", dpi=(DPI, DPI))
    page.save(jpg, "JPEG", quality=92, dpi=(DPI, DPI))
    print(f"  輸出 {name}.png / {name}.jpg")


def main():
    front = fit_centered(Image.open(FRONT_SRC))
    back = fit_centered(Image.open(BACK_SRC))

    save_both(front, "列印A4_正面")
    # 背面：長邊翻頁 → 左右鏡像
    save_both(back.transpose(Image.FLIP_LEFT_RIGHT), "列印A4_背面_長邊翻頁_左右鏡像")
    # 背面：短邊翻頁 → 上下鏡像
    save_both(back.transpose(Image.FLIP_TOP_BOTTOM), "列印A4_背面_短邊翻頁_上下鏡像")

    print(f"完成。A4 橫版 {PAGE_W} x {PAGE_H} px @ {DPI}dpi，邊距約 5mm。")


if __name__ == "__main__":
    main()
