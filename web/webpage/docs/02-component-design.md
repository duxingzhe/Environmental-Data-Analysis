# 组件封装思路

## 1. 分层结构

```text
路由页面（views）
  └─ AuthLayout（公共认证类页面骨架）
       ├─ Features（左侧特性标签）
       └─ children（各页面自己的卡片内容）
            └─ FormField（登录表单字段）
```

设计原则：

- **公共布局只写一份**：页头、介绍区、卡片容器、页脚由 `AuthLayout` 统一提供。
- **页面只关心业务内容**：`Login` 和 `Error` 只传入文案、特性数据以及卡片内部 JSX。
- **可复用单元下沉**：特性列表和表单字段独立成组件，后续登记表单、错误页或引导页可直接复用。
- **样式就近管理**：组件自己的样式与组件同目录，避免全局样式互相覆盖。

## 2. AuthLayout

路径：`src/components/AuthLayout.jsx`，样式：`src/components/AuthLayout.css`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `badge` | `string` | — | 介绍区徽标文案 |
| `title` | `string` | — | 同时用于页头品牌和 `h1` |
| `description` | `string` | — | 介绍区正文 |
| `features` | `Array<{ icon, text }>` | `[]` | 交给 `Features` 渲染 |
| `cardClassName` | `string` | `''` | 追加到 `.auth-card` 上的页面级类名 |
| `children` | `ReactNode` | — | 卡片内部内容 |

使用示例：

```jsx
<AuthLayout
  badge="规范登记 · 智慧监管"
  title="环境数据登记系统"
  description="统一登记、汇聚与管理环境监测及资源数据……"
  features={features}
>
  <LoginCard />
</AuthLayout>
```

关键点：

- 内部用 `<AntApp>` 包裹，提供 `message` / `notification` 等上下文，同时承载 Antd 的 CSS 变量。
- 卡片容器自动生成：`className={`auth-card${cardClassName ? ` ${cardClassName}` : ''}`}`。
- 导入 `AuthLayout.css`，因此所有使用它的页面都共享同一套布局样式。

## 3. Features

路径：`src/components/Features.jsx`，样式：`src/components/Features.css`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `Array<{ icon, text }>` | `[]` | `icon` 为 Ant Design 图标组件，`text` 为展示文案 |

渲染结构：

```jsx
<ul className="features-list">
  <li className="features-item">
    <span className="features-icon"><Icon /></span>
    {text}
  </li>
</ul>
```

样式类名统一使用 `features-` 前缀，窄屏下的 `margin-top` 也写在组件自己的 CSS 中，便于独立迁移。

## 4. FormField

路径：`src/components/FormField.jsx`。

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | `Form.Item` 标签 |
| `name` | `string` | — | 表单字段名 |
| `rules` | `array` | `[]` | Antd 校验规则 |
| `prefix` | `ReactNode` | — | 输入框前缀图标 |
| `password` | `boolean` | `false` | 为 `true` 时渲染 `Input.Password` |
| `...inputProps` | — | — | 透传给 `Input` / `Input.Password`，如 `placeholder`、`autoComplete` |

组件固定使用 `size="large"`，其余输入属性完全透传，因此既能在登录页使用，也能用于后续环境数据登记表单。

登录页中的用法：

```jsx
<FormField
  label="用户名"
  name="username"
  prefix={<UserOutlined />}
  placeholder="请输入用户名"
  autoComplete="username"
  rules={[{ required: true, message: '请输入用户名' }]}
/>
<FormField
  label="密码"
  name="password"
  prefix={<LockOutlined />}
  placeholder="请输入密码"
  autoComplete="current-password"
  password
  rules={[{ required: true, message: '请输入密码' }]}
/>
```

## 5. 页面组织

### Login（`src/views/layout/Login.jsx`）

- 定义 `title`、`features` 数组和 `LoginCard` 组件。
- `LoginCard` 通过 `AntApp.useApp()` 获取 `message`，提交时展示“认证服务待接入”的提示。
- 作为 `AuthLayout` 的 `children` 注入卡片内容。

> `AntApp.useApp()` 必须在 `AuthLayout` 渲染出的 `<AntApp>` 子树中调用。因此 `LoginCard` 是作为 children 组件渲染的；不要把 `useApp()` 放在返回 `AuthLayout` 的父组件里。

### Error（`src/views/error/Error.jsx`）

- 定义 404 场景的 `notes` 数组：监测点位未备案、台账记录不存在、访问路径已留痕。
- 使用 `useNavigate()`，点击“返回系统首页”跳转 `/`。
- 传入 `cardClassName="error-card"`，让 `Error.css` 只作用于错误卡片。

## 6. 后续复用建议

- 新增认证类页面：直接使用 `AuthLayout` + 自己的 `features` 与卡片内容。
- 新增表单页面：复用 `FormField`；如需新输入类型，可扩展 `password` 之外的模式，而不改动各页面。
- 页面专属样式放在 `src/views/**` 下，公共样式放在 `src/components/` 下；类名前缀保持 `auth-` / `features-` / 页面名，便于定位归属。
