# 当前依赖、目录结构与组件配置

> 本文档记录当前工程快照，供后续开发参考。版本以 `package.json` 为准。

## 1. 运行脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | 生产构建，输出到 `dist/` |
| `npm run lint` | 运行 ESLint |
| `npm run preview` | 预览构建产物 |

当前验证状态（本次文档编写时）：

- `npm run build`：通过，仅有 chunk 超过 500 kB 的提示。
- `npm run lint`：通过。

## 2. 运行时依赖

| 依赖 | 版本 | 当前用途 |
| --- | --- | --- |
| `react` | `^19.3.1` | 页面与组件 |
| `react-dom` | `^19.3.1` | `createRoot` 挂载 |
| `react-router` | `^8.5.4` | `createBrowserRouter`、`Navigate`、`useNavigate` |
| `antd` | `^6.7.3` | `ConfigProvider`、`App`、`Form`、`Input`、`Button` 等 |
| `@ant-design/icons` | `^6.3.4` | 全部图标 |
| `axios` | `^1.22.0` | 已声明，尚未在源码中使用（预留给后续 API 请求） |
| `dayjs` | `^1.11.23` | 已声明，尚未使用（预留给时间处理） |
| `@ant-design/charts` | `^2.6.7` | 已声明，尚未使用（预留给环境数据可视化） |
| `react-markdown` | `^10.1.0` | 已声明，尚未使用（预留给说明文档渲染） |
| `@tanem/react-nprogress` | `^7.1.15` | 已声明，尚未使用（预留给路由加载进度） |

> 注意：当前工程已不再依赖 `react-router-dom`。`RouterProvider` 从 `react-router/dom` 导入，页面内 `useNavigate` 从 `react-router` 导入。

## 3. 开发依赖

| 依赖 | 用途 |
| --- | --- |
| `vite` `^8.4.0` | 构建工具 |
| `@vitejs/plugin-react` `^6.3.0` | React 转换插件 |
| `@vitejs/devtools*` | Vite Devtools 支持，仅 `serve` 阶段启用 |
| `eslint` `^10.15.0` | 代码检查 |
| `@eslint/js` | ESLint 推荐配置 |
| `eslint-plugin-react-hooks` | Hooks 规则 |
| `eslint-plugin-react-refresh` | React Refresh 规则 |
| `globals` | 浏览器全局变量 |
| `@types/react`、`@types/react-dom` | React 类型定义 |

## 4. 目录结构

```text
webpage/
├─ docs/                         # 设计参考文档（本目录）
│  ├─ 01-style-design.md
│  ├─ 02-component-design.md
│  └─ 03-dependencies-structure.md
├─ public/
│  ├─ background.png             # 登录/错误页背景图
│  ├─ favicon.svg
│  └─ icons.svg
├─ src/
│  ├─ components/                # 可复用组件
│  │  ├─ AuthLayout.jsx          # 认证类页面公共布局
│  │  ├─ AuthLayout.css
│  │  ├─ Features.jsx            # 特性标签列表
│  │  ├─ Features.css
│  │  └─ FormField.jsx           # Form.Item + Input 封装
│  ├─ router/
│  │  └─ Router.jsx              # 路由表
│  ├─ style/
│  │  └─ Token.jsx               # envTheme 主题配置
│  ├─ views/
│  │  ├─ layout/
│  │  │  ├─ Login.jsx
│  │  │  └─ Login.css            # 登录表单专属样式
│  │  └─ error/
│  │     ├─ Error.jsx
│  │     └─ Error.css            # 404 卡片专属样式
│  ├─ index.css                  # 全局基础样式
│  └─ main.jsx                   # 应用入口
├─ index.html
├─ vite.config.js
├─ eslint.config.js
├─ package.json
└─ package-lock.json
```

## 5. 入口与路由配置

`src/main.jsx`：

```jsx
<ConfigProvider theme={envTheme}>
  <RouterProvider router={router} />
</ConfigProvider>
```

- `envTheme` 来自 `src/style/Token.jsx`。
- `index.html` 使用 `lang="zh-CN"`，标题为“环境数据登记系统”。

路由表（`src/router/Router.jsx`）：

| 路径 | 行为 | 组件 |
| --- | --- | --- |
| `/` | `<Navigate to="/login" replace />` | — |
| `/login` | 登录页 | `Login` |
| `*` | 404 页 | `Error` |

## 6. 组件配置速查

### AuthLayout

- 路径：`src/components/AuthLayout.jsx`
- Props：`badge`、`title`、`description`、`features`、`cardClassName`、`children`
- 职责：页面骨架 + `<AntApp>` 上下文 + 引入 `AuthLayout.css`

### Features

- 路径：`src/components/Features.jsx`
- Props：`items: Array<{ icon, text }>`
- 职责：特性标签列表，样式前缀 `features-`

### FormField

- 路径：`src/components/FormField.jsx`
- Props：`label`、`name`、`rules`、`prefix`、`password`、`...inputProps`
- 职责：`Form.Item` 与 `Input / Input.Password` 的组合封装

### Login

- 路径：`src/views/layout/Login.jsx`
- 使用 `AuthLayout` + `FormField`
- `LoginCard` 内调用 `AntApp.useApp()` 获取 `message`
- 提交当前为演示行为：校验通过后提示认证服务待接入

### Error

- 路径：`src/views/error/Error.jsx`
- 使用 `AuthLayout`，`cardClassName="error-card"`
- 按钮通过 `useNavigate()` 返回 `/`

## 7. 主题配置

`src/style/Token.jsx`：

```js
const envTheme = {
  cssVar: true,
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
};
```

所有页面样式通过 `var(--ant-color-*)` 和 `color-mix()` 使用这些 token；不要把颜色再写死在组件样式里。
