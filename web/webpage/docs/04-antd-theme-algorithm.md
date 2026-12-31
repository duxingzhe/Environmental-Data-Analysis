# Ant Design 如何由主题色推算明/暗模式与色阶

> 分析对象：当前工程安装的 `antd@6.7.3`、`@ant-design/colors@6.x`、`@ant-design/fast-color`。
> 示例均使用本项目的 `colorPrimary: '#0E7C6B'` 实际生成，结论以源码为准。

## 0. 结论摘要

Ant Design 并不是“给亮色主题加个滤镜”得到暗色主题，而是分两步：

1. **先从种子色生成一套 10 级色板**：以主色为中心，向浅色方向生成 5 级、向深色方向生成 4 级，主色位于第 6 级。
2. **暗色模式不直接复用这套色板**，而是把浅色色板按固定比例混合到深色背景 `#141414` 上，重新生成一套“暗色友好”的 10 级色板；同时中性色（文字、背景、边框）的推导方向也反转。

整体链路是：

```text
SeedToken（设计师给的基础值）
  → Algorithm：defaultAlgorithm / darkAlgorithm 生成 MapToken（派生值）
    → formatToken 生成 AliasToken（组件使用的语义 token）
      → cssVar: true 时输出 --ant-* CSS 变量
```

## 1. 关键源码入口

| 文件 | 作用 |
| --- | --- |
| `node_modules/antd/es/theme/getDesignToken.js` | 合并 seed + 自定义 token，选择算法并产出 token |
| `node_modules/antd/es/theme/themes/seed.js` | 默认种子 token，如 `colorPrimary: '#1677ff'` |
| `node_modules/antd/es/theme/themes/default/index.js` | 明亮模式算法入口 |
| `node_modules/antd/es/theme/themes/dark/index.js` | 暗黑模式算法入口 |
| `node_modules/antd/es/theme/themes/shared/genColorMapToken.js` | 把 10 级色板映射到 `colorPrimary` / `colorPrimaryHover` 等语义 token |
| `node_modules/antd/es/theme/themes/default/colors.js` | 明亮模式的中性色与色板映射 |
| `node_modules/antd/es/theme/themes/dark/colors.js` | 暗黑模式的中性色与色板映射 |
| `node_modules/antd/es/theme/themes/*/colorAlgorithm.js` | `getAlphaColor` / `getSolidColor` 的明暗差异 |
| `node_modules/@ant-design/colors/es/generate.js` | 真正的 10 级色板生成算法 |
| `node_modules/antd/es/theme/util/alias.js` | 派生出 `colorTextHeading` 等 AliasToken |

可以在浏览器或 Node 中直接观察结果：

```js
import { theme } from 'antd';

const light = theme.getDesignToken({
  token: { colorPrimary: '#0E7C6B' },
  algorithm: theme.defaultAlgorithm,
});

const dark = theme.getDesignToken({
  token: { colorPrimary: '#0E7C6B' },
  algorithm: theme.darkAlgorithm,
});
```

## 2. Seed → Map → Alias 三层

`getDesignToken.js` 的逻辑可以简化为：

```js
const algorithm = config.algorithm ?? defaultTheme;
const mergedToken = { ...seedToken, ...config.token };

return getComputedToken(mergedToken, { override: config.token }, algorithm, formatToken);
```

含义：

- **SeedToken**：设计师手填的少量基础值，如 `colorPrimary`、`colorBgBase`、`colorTextBase`、`borderRadius`。
- **MapToken**：算法从 seed 派生出的大量值，如 `colorPrimaryHover`、`colorTextSecondary`、`colorBgContainer`、`colorBorder`。
- **AliasToken**：面向组件语义的名字，如 `colorTextHeading`、`colorTextLabel`、`colorSplit`。
- **组件 Token**：在 AliasToken 基础上再加组件级映射，如 `Button` 的 `colorPrimary` / `colorTextLightSolid` 组合。

自定义 token（本项目中的 `colorBrandInk`、`colorNavBg` 等）会作为普通字段透传，**不会被算法自动派生明/暗版本**；这一点正是本项目暗黑适配时需要特别处理的地方。

## 3. 明亮模式：从主题色生成 10 级色板

色板由 `@ant-design/colors` 的 `generate(color)` 生成。源码中的常量：

| 常量 | 值 | 含义 |
| --- | --- | --- |
| `hueStep` | `2` | 每级色相偏移 |
| `saturationStep` | `0.16` | 浅色方向饱和度递减步长 |
| `saturationStep2` | `0.05` | 深色方向饱和度递增步长 |
| `brightnessStep1` | `0.05` | 浅色方向明度递增步长 |
| `brightnessStep2` | `0.15` | 深色方向明度递减步长 |
| `lightColorCount` | `5` | 主色之上生成 5 级浅色 |
| `darkColorCount` | `4` | 主色之下生成 4 级深色 |

生成规则（HSV 空间）：

- 生成第 `i` 级浅色（`i = 5 → 1`）：
  - 色相：若 `h ∈ [60, 240]`，则 `h - 2i`；否则 `h + 2i`。
  - 饱和度：`s - 0.16i`，并限制在 `0.06 ~ 0.1`（最浅一级）。
  - 明度：`v + 0.05i`。
- 第 6 级就是传入的种子色本身。
- 生成第 `i` 级深色（`i = 1 → 4`）：
  - 色相方向与浅色方向相反：`h + 2i` 或 `h - 2i`。
  - 饱和度：`s + 0.05i`，最后一级额外用 `+0.16`。
  - 明度：`v - 0.15i`，并 clamp 到 `[0, 1]`。

本项目的 `#0E7C6B` 转为 HSV 约为 `h=171, s=0.887, v=0.486`。第 1 级浅色约为：

```text
h = 171 - 2×5 = 161
s = 0.887 - 0.16×5 = 0.087 → 限制为 0.10
v = 0.486 + 0.05×5 = 0.736
```

实际生成的明亮模式 10 级色板：

| 级别 | 色值 | 角色 |
| --- | --- | --- |
| 1 | `#acbdb7` | 极浅背景 |
| 2 | `#84b0a3` | 浅背景 hover |
| 3 | `#60a392` | 边框 |
| 4 | `#419684` | 边框 hover |
| 5 | `#258a77` | hover |
| 6 | `#0e7c6b` | **种子主色** |
| 7 | `#05574d` | active |
| 8 | `#00302c` | 文本 hover |
| 9 | `#000a0a` | 文本 |
| 10 | `#000000` | 文本 active |

> 快捷路径：如果 seed 等于 Antd 内置预设色（如 `#1677FF`），`default/index.js` 会直接取人工调好的 `presetPalettes`；自定义色才走上面的公式。

## 4. 暗黑模式：把色板“混合”到深色背景上

暗黑模式的色板入口是 `generateDarkPalette`：

```js
return presetDarkPaletteMap.get(baseColor) ?? generate(baseColor, { theme: 'dark' });
```

若种子色是预设色，直接使用 `presetDarkPalettes`；否则调用 `generate(color, { theme: 'dark' })`，默认背景色为 `#141414`。

此时 `generate.js` 不再返回原始 10 级色板，而是按 `darkColorMap` 把背景色与浅色色板混合：

```js
background.mix(lightPalette[index], amount)
```

`darkColorMap`（`index` 为 0 基索引）：

| 暗色级别 | 取浅色色板索引 | 混合比例 amount |
| --- | --- | --- |
| 1 | 7 | 15% |
| 2 | 6 | 25% |
| 3 | 5 | 30% |
| 4 | 5 | 45% |
| 5 | 5 | 65% |
| 6 | 5 | 85% |
| 7 | 4 | 90% |
| 8 | 3 | 95% |
| 9 | 2 | 97% |
| 10 | 1 | 98% |

因此暗色模式下：

- 低级别（1~4）是很接近背景的深色，用作背景、边框；
- 第 6 级才是可用的主色；
- 高级别（7~10）反而变成浅色，用作暗背景上的文字和强调色。

本项目 `#0E7C6B` 生成的暗色 10 级色板：

| 级别 | 色值 | 角色 |
| --- | --- | --- |
| 1 | `#111818` | 极深背景 |
| 2 | `#102522` | 深背景 |
| 3 | `#12332e` | 边框 / 主色背景 |
| 4 | `#11433b` | 边框 hover |
| 5 | `#10584d` | active |
| 6 | `#0f6c5e` | **暗色模式主色** |
| 7 | `#237e6d` | hover（比主色浅） |
| 8 | `#3f907e` | 浅强调 |
| 9 | `#5e9f8e` | 更浅强调 |
| 10 | `#82ada0` | 最浅强调 |

注意：两种模式下都保持“`hover` 比 `colorPrimary` 更亮、`active` 比 `colorPrimary` 更暗”的关系。暗色模式之所以要重排索引，是因为它的色板整体向深色背景混合，若不重排，第 7 级之后就会变得过深、无法表达 hover 语义。

## 5. 色阶 → 语义 token 的映射

`genColorMapToken.js` 使用 1 基索引把色板映射为语义 token：

| 语义 token | 取色板第几级 |
| --- | --- |
| `colorPrimaryBg` | 1 |
| `colorPrimaryBgHover` | 2 |
| `colorPrimaryBorder` | 3 |
| `colorPrimaryBorderHover` | 4 |
| `colorPrimaryHover` | 5 |
| `colorPrimary` | 6 |
| `colorPrimaryActive` | 7 |
| `colorPrimaryTextHover` | 8 |
| `colorPrimaryText` | 9 |
| `colorPrimaryTextActive` | 10 |

但两套算法传入的色板映射对象不同。暗色 `dark/colors.js` 故意重排了索引：

| 语义索引 | 明亮模式取 0 基色板 | 暗黑模式取 0 基色板 |
| --- | --- | --- |
| 1 | 0 | 0 |
| 2 | 1 | 1 |
| 3 | 2 | 2 |
| 4 | 3 | 3 |
| 5 | 4 | 6 |
| 6 | 5 | 5 |
| 7 | 6 | 4 |
| 8 | 4 | 6 |
| 9 | 5 | 5 |
| 10 | 6 | 4 |

此外，暗色算法还会覆盖：

```js
colorPrimaryBg = colorPrimaryBorder;
colorPrimaryBgHover = colorPrimaryBorderHover;
```

本项目实际生成的 `colorPrimary` 系列：

| Token | 明亮模式 | 暗黑模式 |
| --- | --- | --- |
| `colorPrimary` | `#0e7c6b` | `#0f6c5e` |
| `colorPrimaryHover` | `#258a77` | `#237e6d` |
| `colorPrimaryActive` | `#05574d` | `#10584d` |
| `colorPrimaryBg` | `#acbdb7` | `#12332e` |
| `colorPrimaryBgHover` | `#84b0a3` | `#11433b` |
| `colorPrimaryBorder` | `#60a392` | `#12332e` |
| `colorPrimaryText` | `#0e7c6b` | `#0f6c5e` |

可以看到：暗色模式下 `colorPrimary` 并不等于传入的 `#0E7C6B`，而是色板混合后的 `#0f6c5e`。

## 6. 中性色：文字、背景、边框如何推导

中性色由 `generateNeutralColorPalettes(bgBase, textBase)` 生成，两套算法共用结构，但基础色和 `getSolidColor` 方向相反。

### 明亮模式

- `colorTextBase = #000`，`colorBgBase = #fff`
- 文字使用黑色透明度：
  - `colorText`: `rgba(0,0,0,0.88)`
  - `colorTextSecondary`: `rgba(0,0,0,0.65)`
  - `colorTextTertiary`: `rgba(0,0,0,0.45)`
  - `colorTextQuaternary`: `rgba(0,0,0,0.25)`
- `getSolidColor` 使用 `darken`：从白底压暗得到边框和布局背景。
  - `colorBgContainer`: `#ffffff`
  - `colorBgLayout`: `#f5f5f5`
  - `colorBorder`: `#d9d9d9`
  - `colorBorderSecondary`: `#f0f0f0`

### 暗黑模式

- `colorTextBase = #fff`，`colorBgBase = #000`
- 文字使用白色透明度：
  - `colorText`: `rgba(255,255,255,0.85)`
  - `colorTextSecondary`: `rgba(255,255,255,0.65)`
  - `colorTextTertiary`: `rgba(255,255,255,0.45)`
  - `colorTextQuaternary`: `rgba(255,255,255,0.25)`
- `getSolidColor` 在暗色算法里使用 `lighten`：从黑底提亮得到容器、浮层和边框。
  - `colorBgContainer`: `#141414`
  - `colorBgElevated`: `#1f1f1f`
  - `colorBgLayout`: `#000000`
  - `colorBorder`: `#424242`
  - `colorBorderSecondary`: `#303030`
- `colorFill` 系列透明度也更大（`0.18 / 0.12 / 0.08 / 0.04`），用于暗色下的悬停和填充。

`alias.js` 再把这些 MapToken 映射为组件常用语义，例如：

- `colorTextHeading = colorText`
- `colorTextLabel = colorTextSecondary`
- `colorTextDescription = colorTextTertiary`
- `colorTextPlaceholder = colorTextQuaternary`
- `colorSplit` 由 `colorBorderSecondary` 与 `colorBgContainer` 计算得到

## 7. cssVar 与本项目实践

本项目开启了：

```js
cssVar: true,
algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
token: {
  colorPrimary: '#0E7C6B',
  colorNavBg: '#1B3A4B',
  colorBrandInk: '#103D61',
  ...
}
```

Antd 会把生成后的 token 输出成 CSS 变量（kebab-case），例如：

```css
--ant-color-primary
--ant-color-text
--ant-color-text-secondary
--ant-color-bg-container
--ant-color-nav-bg
--ant-color-brand-ink
```

关键区别：

- `colorPrimary` / `colorText` / `colorBgContainer` 等是**算法派生 token**，会随明暗模式自动变化。
- `colorNavBg` / `colorBrandInk` 等是**自定义 token**，原样透传，不会变成亮/暗两套。

因此本项目采用了分层策略：

1. 位于浅色背景图上的文字（品牌名、`h1`、介绍正文）继续使用 `colorBrandInk`。
2. 位于会变深的卡片、标签上的文字使用 `var(--ant-color-text*)` 语义 token。
3. 深色表面上的强调色用 `color-mix(in srgb, var(--ant-color-primary) 45%, var(--ant-color-text))` 计算，避免固定主色在暗背景上过暗。
4. `color-scheme` 通过自定义 `colorScheme` token 同步，避免原生控件仍按浅色渲染。

## 8. 使用建议

- 优先使用接近 Antd 预设色的主色，能直接复用人工调校过的 `presetPalettes` / `presetDarkPalettes`。
- 自定义主色时，用 `theme.getDesignToken()` 打印明暗两套结果，重点检查第 6、7、9 级是否满足对比度要求。
- 组件样式不要写死 `colorPrimary` 的中间色，应该引用语义 token（如 `colorPrimaryHover`、`colorTextSecondary`）。
- 自定义 token 若同时用于浅色和深色表面，需要自己提供明暗两个值，或像本项目一样在 CSS 中按表面类型选择不同 token。
- 切换暗黑模式时，不要只替换背景；文字、边框、填充、阴影都来自不同 token 组，必须整体联动。
