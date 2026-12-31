# 样式设计思路

## 1. 设计目标

系统定位为「环境数据登记系统」，整体视觉围绕资源环境数据的登记、汇聚与监管展开：

- **背景**：`public/background.png`，浅蓝渐变加网络节点纹理，契合“监测网络 / 数据台账”的意象。
- **主色**：蓝绿生态色，Antd 主色为 `#0E7C6B`（`colorPrimary`），辅助深蓝为 `#1B3A4B`（`colorNavBg`）、标题墨蓝为 `#103D61`（`colorBrandInk`）。
- **质感**：左侧文字介绍 + 右侧毛玻璃卡片，卡片半透明、模糊、细边框、柔和投影，突出数据录入区域。
- **文案风格**：使用“监测点位、台账备案、登记记录、访问留痕”等资源环境领域词汇，而不是通用后台话术。

## 2. 颜色治理：Token 单一来源

所有基础色集中在 `src/style/Token.jsx` 的 `envTheme.token` 中：

| Token | 值 | 用途 |
| --- | --- | --- |
| `colorPrimary` | `#0E7C6B` | Antd 主色、品牌标识、强调色 |
| `colorScheme` | `dark` / `light` | 与 `isDarkMode` 同步的原生控件配色 |
| `colorNavBg` | `#1B3A4B` | 深蓝导航/阴影基色 |
| `colorBrandInk` | `#103D61` | 标题与正文墨蓝 |
| `colorEventWarn` | `#E8A33D` | 预警色（预留） |
| `colorEventCritical` | `#D9534F` | 严重事件色（预留） |
| `colorTableHeaderBg` | `#E6EEF0` | 表头背景（预留） |
| `borderRadius` | `6` | Antd 基础圆角 |

`envTheme.cssVar = true`，Antd 会生成 kebab-case CSS 变量，例如：

```css
var(--ant-color-primary)
var(--ant-color-nav-bg)
var(--ant-color-brand-ink)
var(--ant-color-bg-container)
```

业务样式中不再出现硬编码 `#hex` / `rgba()`；透明色、混合色、`text-shadow`、渐变端点都通过 `color-mix()` 从基础 token 计算得出，例如：

```css
background: color-mix(in srgb, var(--ant-color-bg-container) 88%, transparent);
box-shadow: 0 24px 60px color-mix(in srgb, var(--ant-color-nav-bg) 16%, transparent);
```

这样后期只需调整 `envTheme.token` 或替换为暗色主题，页面整体配色即可联动。

> 注意：`cssVar` 变量由 Antd 的 `<App>` 组件包裹层提供，而不是单靠 `ConfigProvider`。因此 `AuthLayout` 内部使用 `<AntApp>` 包裹所有内容；任何依赖主题变量的页面都必须位于该子树内。

## 3. 页面骨架与响应式

`AuthLayout.css` 负责公共骨架：

- `.auth-page`：`position: fixed; inset: 0`，全屏铺底，叠一层 token 化渐变后加载背景图。
- `.auth-header` / `.auth-main` / `.auth-footer`：统一最大宽度 `min(1280px, calc(100% - 96px))`，水平居中。
- `.auth-main`：`grid-template-columns: minmax(0, 1fr) 420px`，左侧介绍区、右侧卡片区，`gap: 64px`。
- 卡片 `.auth-card`：圆角 20px、半透明白底、18px 模糊、基于 `colorNavBg` 的柔和阴影。
- 断点：
  - `<= 960px`：主区域单列，宽度收至 `min(560px, calc(100% - 40px))`，卡片与介绍区上下排列。
  - `<= 480px`：页头与卡片内边距进一步收缩，隐藏页头标签。

`Features.css` 自己管理特性标签在窄屏下的 `margin-top`，避免布局规则散落在布局样式中。

## 4. 暗黑模式适配

`envTheme.algorithm` 当前为 `theme.darkAlgorithm`。暗色算法会把 `--ant-color-bg-container` 变为深色、把 `--ant-color-text*` 变为浅色，但自定义 `colorBrandInk` 仍是固定墨蓝。因此按文字所在背景分成两类处理：

- **浅色背景图上的文字**（品牌名、`h1`、介绍正文、页脚）继续使用 `colorBrandInk`，保证在浅蓝背景图上可读。
- **会切换为深色的表面**（登录卡片、页头标签、徽标、特性标签、404 卡片）改用 Antd 语义文字 token：
  - `--auth-on-surface` → `var(--ant-color-text)`
  - `--auth-on-surface-secondary` → `var(--ant-color-text-secondary)`
  - `--auth-on-surface-tertiary` → `var(--ant-color-text-tertiary)`
- **深色表面上的强调色**不能用固定 `colorPrimary`（暗色算法下仍偏暗），改为 `color-mix(in srgb, var(--ant-color-primary) 45%, var(--ant-color-text))`，亮/暗模式下分别得到深绿与浅薄荷绿。
- `.auth-page` 的 `color-scheme` 读取 `var(--ant-color-scheme)`，与主题模式同步，避免原生控件仍按浅色渲染。

以上变量定义在 `.auth-page` 上，并通过继承传递给 `Features` 和错误页卡片；组件单独使用时有 `--ant-color-*` 回退值。

## 5. 样式文件分工

| 文件 | 职责 |
| --- | --- |
| `src/index.css` | 全局字体栈、`h1/h2/code` 基础排版、`#root` 全屏布局 |
| `src/components/AuthLayout.css` | 公共页面骨架、品牌区、介绍区、卡片、页脚、通用按钮 |
| `src/components/Features.css` | 特性列表，类名统一使用 `features-` 前缀 |
| `src/views/layout/Login.css` | 登录表单的专属样式 |
| `src/views/error/Error.css` | 404 数字与错误卡片专属样式 |

## 6. 已知待统一项

- 当前构建有单 chunk 超过 500 kB 的提示，后续可按路由做代码分割。
