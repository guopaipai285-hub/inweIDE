#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
Generate a mindmap-like Mood Board framework diagram as SVG (no external deps).

Why SVG:
  - This repo doesn't ship with matplotlib installed.
  - SVG is crisp, light, and can be embedded directly into the web UI.

Usage:
  python3 scripts/generate_robot_moodboard_framework.py
  python3 scripts/generate_robot_moodboard_framework.py --out public/moodboard/robot_moodboard_framework.svg
"""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Dim:
    name: str
    en: str
    keywords: list[str]
    x: float
    y: float
    color: str


def _svg_escape(s: str) -> str:
    return (
        s.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&#39;")
    )


def _hex_points(cx: float, cy: float, r: float) -> str:
    pts: list[str] = []
    for i in range(6):
        a = (math.pi / 3) * i - math.pi / 2
        pts.append(f"{cx + r * math.cos(a):.2f},{cy + r * math.sin(a):.2f}")
    return " ".join(pts)


def _round_rect(x: float, y: float, w: float, h: float, r: float) -> str:
    return f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" rx="{r:.2f}" ry="{r:.2f}" />'


def render_svg() -> str:
    # Canvas
    # Projector-friendly 16:9 canvas. Keep everything visible in one screen.
    W, H = 1920, 1080

    colors = {
        "bg": "#F5F5F5",
        "primary": "#1A1A2E",
        "secondary": "#16213E",
        "accent": "#E94560",
        "accent2": "#0F3460",
        "highlight": "#FFC107",
        "text": "#ECF0F1",
        "placeholder": "#34495E",
        "muted": "#7F8C8D",
        "border": "#E0E0E0",
    }

    cx, cy = W / 2, H / 2
    center_r = 120

    dims = [
        # Intentionally not perfectly symmetric: prioritize no-overlap and one-screen readability.
        Dim("形态", "FORM", ["圆润", "方正", "流线", "几何", "有机", "模块化"], 300, 200, "#E74C3C"),
        Dim("结构", "STRUCTURE", ["关节暴露", "一体化", "分体式", "框架感", "内骨骼", "外装甲"], 1620, 190, "#9B59B6"),
        Dim("细节", "DETAILS", ["螺丝钉", "散热孔", "LED灯", "液压管", "接口", "铭牌"], 1700, 560, "#3498DB"),
        Dim("材质", "MATERIAL", ["磨砂金属", "亮面塑料", "碳纤维", "橡胶", "玻璃", "织物"], 1550, 900, "#1ABC9C"),
        Dim("配色", "COLOR", ["白+橙", "黑+红", "银+蓝", "灰+黄", "全黑", "高对比"], 360, 900, "#F39C12"),
        Dim("氛围词", "MOOD", ["友好亲和", "硬核科技", "复古未来", "极简冷淡", "赛博朋克", "工业机能"], 200, 560, "#E67E22"),
    ]

    # Layout constants
    module_w, module_h = 300, 320
    title_h = 52
    pad = 12
    img_h = 120
    kw_h = 116
    corner = 16

    def line_to_center(x: float, y: float) -> tuple[float, float]:
        dx, dy = cx - x, cy - y
        dist = math.sqrt(dx * dx + dy * dy) or 1.0
        # stop before the hexagon edge
        stop = (dist - center_r - 22) / dist
        return (x + dx * stop, y + dy * stop)

    # SVG header
    out: list[str] = []
    out.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
    out.append(f'<rect width="{W}" height="{H}" fill="{colors["bg"]}"/>')

    # Title
    out.append(
        f'<text x="{cx}" y="90" text-anchor="middle" font-size="44" font-weight="800" fill="{colors["primary"]}">'
        f'{_svg_escape("机器人设计风格情绪板 · 六维拆解框架")}</text>'
    )
    out.append(
        f'<text x="{cx}" y="130" text-anchor="middle" font-size="22" font-style="italic" fill="{colors["muted"]}">'
        f'{_svg_escape("ROBOT DESIGN MOOD BOARD · 6D FRAMEWORK")}</text>'
    )

    # Tip (top-right)
    tip_x, tip_y, tip_w, tip_h = W - 360, 60, 320, 58
    out.append(
        f'<rect x="{tip_x}" y="{tip_y}" width="{tip_w}" height="{tip_h}" rx="14" ry="14" fill="{colors["highlight"]}" opacity="0.92"/>'
    )
    out.append(
        f'<text x="{tip_x + tip_w/2}" y="{tip_y + 41}" text-anchor="middle" font-size="18" font-weight="800" fill="{colors["primary"]}">'
        f'{_svg_escape("💡 提示：先定氛围词，再选其他维度")}</text>'
    )

    # Center hexagon
    out.append(
        f'<polygon points="{_hex_points(cx, cy, center_r)}" fill="{colors["accent2"]}" stroke="{colors["accent"]}" stroke-width="10" opacity="0.92"/>'
    )
    out.append(
        f'<text x="{cx}" y="{cy-6}" text-anchor="middle" font-size="36" font-weight="900" fill="white">{_svg_escape("机器人")}</text>'
    )
    out.append(
        f'<text x="{cx}" y="{cy+34}" text-anchor="middle" font-size="26" font-weight="900" fill="{colors["highlight"]}">{_svg_escape("核心")}</text>'
    )

    # Dimension modules
    for d in dims:
        end_x, end_y = line_to_center(d.x, d.y)
        out.append(
            f'<line x1="{d.x}" y1="{d.y}" x2="{end_x:.2f}" y2="{end_y:.2f}" stroke="{d.color}" stroke-width="7" stroke-dasharray="12 12" opacity="0.6"/>'
        )
        out.append(
            f'<circle cx="{end_x:.2f}" cy="{end_y:.2f}" r="11" fill="{d.color}" stroke="white" stroke-width="4"/>'
        )

        x0, y0 = d.x - module_w / 2, d.y - module_h / 2
        out.append(
            f'<rect x="{x0}" y="{y0}" width="{module_w}" height="{module_h}" rx="{corner}" ry="{corner}" fill="white" stroke="{d.color}" stroke-width="7" opacity="0.96"/>'
        )
        # Title bar
        out.append(
            f'<rect x="{x0+6}" y="{y0+6}" width="{module_w-12}" height="{title_h}" rx="{corner-6}" ry="{corner-6}" fill="{d.color}" />'
        )
        out.append(
            f'<text x="{d.x}" y="{y0 + 38}" text-anchor="middle" font-size="18" font-weight="900" fill="white">'
            f'{_svg_escape(f"{d.name} · {d.en}")}</text>'
        )

        # Image placeholder
        ph_x, ph_y = x0 + pad, y0 + title_h + 18
        out.append(
            f'<rect x="{ph_x}" y="{ph_y}" width="{module_w-2*pad}" height="{img_h}" rx="14" ry="14" fill="{colors["placeholder"]}" opacity="0.18" stroke="{colors["muted"]}" stroke-width="4" stroke-dasharray="10 10"/>'
        )
        out.append(
            f'<text x="{d.x}" y="{ph_y + 64}" text-anchor="middle" font-size="44" opacity="0.35">📷</text>'
        )
        out.append(
            f'<text x="{d.x}" y="{ph_y + 98}" text-anchor="middle" font-size="14" font-weight="700" fill="{colors["muted"]}" opacity="0.8">'
            f'{_svg_escape("把参考图放这里")}</text>'
        )

        # Keywords area
        kw_x, kw_y = x0 + pad, y0 + title_h + 18 + img_h + 16
        out.append(
            f'<rect x="{kw_x}" y="{kw_y}" width="{module_w-2*pad}" height="{kw_h}" rx="14" ry="14" fill="#F8F9FA" stroke="{colors["border"]}" stroke-width="3" />'
        )

        # Chips: 2 columns × 3 rows
        chip_w, chip_h = 124, 26
        gap_x, gap_y = 12, 10
        start_x = d.x - chip_w - gap_x / 2
        start_y = kw_y + 22
        for j, kw in enumerate(d.keywords[:6]):
            row, col = divmod(j, 2)
            cx0 = start_x + col * (chip_w + gap_x)
            cy0 = start_y + row * (chip_h + gap_y)
            out.append(
                f'<rect x="{cx0}" y="{cy0}" width="{chip_w}" height="{chip_h}" rx="18" ry="18" fill="{d.color}" opacity="0.14"/>'
            )
            out.append(
                f'<text x="{cx0 + chip_w/2}" y="{cy0 + 18}" text-anchor="middle" font-size="13" font-weight="900" fill="{d.color}">'
                f'{_svg_escape(kw)}</text>'
            )

    # Compact instruction strip (keeps the whole diagram within one screen).
    out.append(
        f'<text x="40" y="{H - 24}" font-size="16" font-weight="800" fill="{colors["primary"]}">'
        f'{_svg_escape("步骤：①选氛围词  ②六维各选1-2个  ③搜集参考图  ④检查是否统一  ⑤输出情绪板")}</text>'
    )

    out.append("</svg>")
    return "\n".join(out)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="public/moodboard/robot_moodboard_framework.svg")
    args = parser.parse_args()

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(render_svg(), encoding="utf-8")
    print(f"Wrote {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
