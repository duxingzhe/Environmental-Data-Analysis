#!/usr/bin/env python3
"""计算 Ant Design 明亮模式（defaultAlgorithm）下主题色的 1-9 级色阶。

端口自 @ant-design/colors@6.x 的 generate(color)，不依赖 Node/npm。
只输出主题色本身的色阶，不包含中性色（文字/背景/边框等）派生 token。

用法：
    python docs/calculate_ant_design_light_color.py
    python docs/calculate_ant_design_light_color.py 1677FF
    python docs/calculate_ant_design_light_color.py '#0E7C6B'
"""

from __future__ import annotations

import math
import re
import sys

HUE_STEP = 2
SATURATION_STEP = 0.16
SATURATION_STEP_2 = 0.05
BRIGHTNESS_STEP_1 = 0.05
BRIGHTNESS_STEP_2 = 0.15
LIGHT_COLOR_COUNT = 5
DARK_COLOR_COUNT = 4


def js_round(value: float) -> int:
    """复现 JavaScript Math.round（正数四舍五入，.5 向上）。"""
    return math.floor(value + 0.5)


def normalize_hex(color: str) -> str:
    """接受 3/6 位十六进制，返回带 # 的 6 位大写色值。"""
    raw = color.strip().lstrip("#")
    if re.fullmatch(r"[0-9a-fA-F]{3}", raw):
        raw = "".join(ch * 2 for ch in raw)
    if not re.fullmatch(r"[0-9a-fA-F]{6}", raw):
        raise ValueError(f"无效色值: {color!r}，请使用 3 位或 6 位十六进制色值")
    return "#" + raw.upper()


def hex_to_rgb(color: str) -> tuple[int, int, int]:
    raw = normalize_hex(color).lstrip("#")
    return int(raw[0:2], 16), int(raw[2:4], 16), int(raw[4:6], 16)


def rgb_to_hex(rgb: tuple[int, int, int]) -> str:
    r, g, b = (max(0, min(255, int(v))) for v in rgb)
    return f"#{r:02X}{g:02X}{b:02X}"


def rgb_to_hsv(rgb: tuple[int, int, int]) -> tuple[int, float, float]:
    r, g, b = rgb
    maximum = max(r, g, b)
    minimum = min(r, g, b)
    delta = maximum - minimum

    if delta == 0:
        hue = 0
    elif maximum == r:
        hue = js_round(60 * ((g - b) / delta + (6 if g < b else 0)))
    elif maximum == g:
        hue = js_round(60 * ((b - r) / delta + 2))
    else:
        hue = js_round(60 * ((r - g) / delta + 4))

    saturation = 0.0 if maximum == 0 else delta / maximum
    value = maximum / 255
    return hue, saturation, value


def hsv_to_rgb(hsv: tuple[float, float, float]) -> tuple[int, int, int]:
    hue, saturation, value = hsv
    hue = hue % 360
    vv = js_round(value * 255)

    if saturation <= 0:
        return vv, vv, vv

    hh = hue / 60
    sector = math.floor(hh)
    fraction = hh - sector
    p = js_round(value * (1.0 - saturation) * 255)
    q = js_round(value * (1.0 - saturation * fraction) * 255)
    t = js_round(value * (1.0 - saturation * (1.0 - fraction)) * 255)

    if sector == 0:
        return vv, t, p
    if sector == 1:
        return q, vv, p
    if sector == 2:
        return p, vv, t
    if sector == 3:
        return p, q, vv
    if sector == 4:
        return t, p, vv
    return q, vv, p


def get_hue(hsv: tuple[int, float, float], i: int, light: bool) -> int:
    hue = hsv[0]
    rounded = js_round(hue)
    if 60 <= rounded <= 240:
        hue = rounded - HUE_STEP * i if light else rounded + HUE_STEP * i
    else:
        hue = rounded + HUE_STEP * i if light else rounded - HUE_STEP * i
    return hue % 360


def get_saturation(hsv: tuple[int, float, float], i: int, light: bool) -> float:
    _, saturation, _ = hsv
    if js_round(hsv[0]) == 0 and saturation == 0:
        return saturation

    if light:
        saturation = saturation - SATURATION_STEP * i
    elif i == DARK_COLOR_COUNT:
        saturation = saturation + SATURATION_STEP
    else:
        saturation = saturation + SATURATION_STEP_2 * i

    saturation = min(saturation, 1.0)
    if light and i == LIGHT_COLOR_COUNT and saturation > 0.1:
        saturation = 0.1
    saturation = max(saturation, 0.06)
    return js_round(saturation * 100) / 100


def get_value(hsv: tuple[int, float, float], i: int, light: bool) -> float:
    value = hsv[2] + BRIGHTNESS_STEP_1 * i if light else hsv[2] - BRIGHTNESS_STEP_2 * i
    value = max(0.0, min(1.0, value))
    return js_round(value * 100) / 100


def generate_light_palette(color: str) -> list[str]:
    """复现 @ant-design/colors generate(color)：10 级色板，第 6 级为种子色。"""
    hsv = rgb_to_hsv(hex_to_rgb(color))
    patterns = []

    for i in range(LIGHT_COLOR_COUNT, 0, -1):
        patterns.append(
            hsv_to_rgb(
                (
                    get_hue(hsv, i, True),
                    get_saturation(hsv, i, True),
                    get_value(hsv, i, True),
                )
            )
        )

    patterns.append(hex_to_rgb(color))

    for i in range(1, DARK_COLOR_COUNT + 1):
        patterns.append(
            hsv_to_rgb(
                (
                    get_hue(hsv, i, False),
                    get_saturation(hsv, i, False),
                    get_value(hsv, i, False),
                )
            )
        )

    return [rgb_to_hex(rgb) for rgb in patterns]


def main() -> None:
    color = sys.argv[1] if len(sys.argv) > 1 else "#0E7C6B"
    palette = generate_light_palette(color)

    print(f"Ant Design 明亮模式色阶（colorPrimary={normalize_hex(color)}）")
    print("色阶  色值")
    for step, hex_color in enumerate(palette[:9], start=1):
        print(f"{step:>2}    {hex_color}")


if __name__ == "__main__":
    main()
