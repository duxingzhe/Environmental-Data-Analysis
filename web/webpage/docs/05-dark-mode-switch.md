# 暗黑模式切换与配置查看

> 本文只说明当前工程的暗黑模式状态来源、配置生成位置和验证方式，不涉及任何页面切换控件。
> 当前状态是“手动修改状态值来验证逻辑”，不是正式的用户开关。

## 1. 配置链路

暗黑模式由三个文件串联：

```text
src/store/themeStore.js   ← isDarkMode 状态源
        ↓
src/views/App.jsx         ← 读取状态，生成主题配置并传给 ConfigProvider
        ↓
src/style/Token.jsx       ← getThemeConfig(isDarkMode) 返回 algorithm / token
```

### 1.1 状态源

`src/store/themeStore.js`：

```js
import { create } from 'zustand';

export const useThemeStore = create((set) => ({
  isDarkMode: false,
  toggleTheme: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
}));
```

- `isDarkMode` 是当前唯一需要改的状态值。
- `toggleTheme` 只是提供的状态变更函数，当前没有在页面上绑定任何入口。

### 1.2 配置生成

`src/style/Token.jsx`：

```js
export const getThemeConfig = (isDarkMode) => ({
  cssVar: true,
  algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
  token: {
    colorPrimary: '#0E7C6B',
    colorScheme: isDarkMode ? 'dark' : 'light',
    borderRadius: 6,
    colorNavBg: '#1B3A4B',
    colorBrandInk: '#103D61',
    colorEventWarn: '#E8A33D',
    colorEventCritical: '#D9534F',
    colorTableHeaderBg: '#E6EEF0',
  },
});
```

要点：

- `algorithm` 和 `colorScheme` 都由 `isDarkMode` 推导，不需要分别维护。
- `colorNavBg`、`colorBrandInk` 等自定义 token 原样透传，不会因为算法切换自动变成亮/暗两套。
- `cssVar: true` 会把最终 token 输出为 `--ant-*` CSS 变量，业务样式通过变量取值。

### 1.3 应用入口

`src/views/App.jsx`：

```jsx
export default function App() {
  const isDarkMode = useThemeStore((state) => state.isDarkMode);
  return (
    <ConfigProvider theme={getThemeConfig(isDarkMode)}>
      <RouterProvider router={router} />
    </ConfigProvider>
  );
}
```

`src/main.jsx` 只负责挂载这个 `App`：

```jsx
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

## 2. 切换方式

### 方式一：直接改初始值（当前验证用）

编辑 `src/store/themeStore.js`：

```js
isDarkMode: false,  // 明亮模式
```

改为：

```js
isDarkMode: true,   // 暗黑模式
```

保存后 Vite HMR 会重新渲染，`ConfigProvider` 随即切换到 `theme.darkAlgorithm`。反向切回明亮模式时把值改回 `false` 即可。

这是目前最直接、最适合验证逻辑的方式。

### 方式二：在代码中调用状态函数

如果需要在某段逻辑里临时切换，而不需要页面入口，可以调用 store 中的函数：

```js
import { useThemeStore } from '../store/themeStore.js';

const toggleTheme = useThemeStore((state) => state.toggleTheme);
toggleTheme();
```

或在组件外读取/修改：

```js
const state = useThemeStore.getState();
state.toggleTheme();
```

因为 store 用 `zustand` 创建，状态变化会触发订阅它的 `App` 重新渲染，从而重建 `theme` 配置。

### 方式三：后续可扩展的设置来源

当前尚未接入以下方式，仅作为后续改造方向记录：

- 从 `localStorage` 读取初始值，刷新后保持用户选择；
- 从 `window.matchMedia('(prefers-color-scheme: dark)').matches` 读取系统偏好；
- 从构建期环境变量（如 `import.meta.env.VITE_DARK_MODE`）读取默认值。

这些方式最终都只需要替换 `src/store/themeStore.js` 中 `isDarkMode` 的初始值来源，不需要改动 `Token.jsx` 或 `App.jsx`。

## 3. 查看当前配置

### 3.1 看源码

按以下顺序查看即可确认当前配置：

1. `src/store/themeStore.js`：`isDarkMode` 当前是 `true` 还是 `false`。
2. `src/style/Token.jsx`：`algorithm` 与 `colorScheme` 如何由该值推导。
3. `src/views/App.jsx`：配置是否传给 `ConfigProvider`。

### 3.2 看浏览器中的实际变量

在页面元素（例如 `.auth-page`）上查看 computed style，重点关注：

| CSS 变量 | 明亮模式 | 暗黑模式 |
| --- | --- | --- |
| `--ant-color-scheme` | `light` | `dark` |
| `--ant-color-bg-container` | `#ffffff` | `#141414` |
| `--ant-color-text` | `rgba(0,0,0,0.88)` | `rgba(255,255,255,0.85)` |
| `--ant-color-primary` | `#0e7c6b` | `#0f6c5e` |

若这些值与模式不一致，说明状态没有传到 `ConfigProvider`，或样式脱离了 `<AntApp>` 包裹层。

### 3.3 用 Node 打印完整 token

```js
import { theme } from 'antd';

const isDarkMode = true; // 对应 store 中的值
const config = {
  token: { colorPrimary: '#0E7C6B' },
  algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
};

const token = theme.getDesignToken(config);
console.log({
  colorPrimary: token.colorPrimary,
  colorText: token.colorText,
  colorBgContainer: token.colorBgContainer,
  colorBorder: token.colorBorder,
});
```

暗黑模式下应看到 `colorBgContainer: '#141414'`、`colorText: 'rgba(255,255,255,0.85)'`。

### 3.4 查看主题色阶

项目内提供了两个独立脚本，可直接查看当前主题色在两种模式下的 1–9 级色板：

```bash
python docs/calculate_ant_design_light_color.py '#0E7C6B'
python docs/calculate_ant_design_dark_color.py '#0E7C6B'
```

更换主题色时，把参数替换成新的 seed color 即可。

## 4. 验证清单

修改 `isDarkMode` 后，建议按下面顺序确认：

1. 页面背景上的标题、介绍文字仍清晰（这部分使用固定 `colorBrandInk`，因为背景图本身是浅色）。
2. 登录卡片标题、副标题、底部提示在暗色卡片上变为浅色文字。
3. 特性标签、页头标签、404 数字在深色表面上可读。
4. 浏览器 computed style 中 `--ant-color-scheme` 与状态一致。
5. `npm run build` 与 `npm run lint` 通过。

## 5. 注意事项

- 不要直接在 `Token.jsx` 里硬编码 `algorithm`；它是 `getThemeConfig(isDarkMode)` 根据状态计算出来的。
- `getThemeConfig` 是纯函数，调用时传入不同值只会返回不同配置对象，不会改变 store 状态。
- 自定义 token 不会自动派生暗色版本；如果新增自定义色并同时用于浅色和深色表面，需要自己处理两套值或在 CSS 中按表面选择语义 token。
- 已有样式中 `--auth-on-surface*` 系列变量来自 Antd 语义文字 token，会跟随模式变化，无需单独修改。
