# 一体化前端 iframe PoC

日期：2026-07-28

## 1. 目标

做一个最小的一体化页面，通过 iframe 集合以下三个系统：

| 名称 | URL |
| --- | --- |
| Online Portal | `https://onlineportal-dev.anchorx.org/` |
| Conflux Scan | `https://www.confluxscan.org/` |
| Storage Scan | `https://conflux-storage-scan.shouhui-sun.workers.dev/` |

第一阶段只跑通 iframe 串联和跨域配置。自动登录、统一状态、父子页面通信、正式视觉设计等需求在开发过程中再确认。

## 2. 页面

项目使用 Vite、React、TypeScript 和 pnpm，只实现一个响应式 2+1 网格页面：

- 桌面端第一行并排显示 Online Portal 和 Conflux Scan，第二行由 Storage
  Scan 横跨两列。
- `720px` 及以下改为三个全宽区块纵向排列。
- 三个系统同时创建和显示。
- 每个区块包含系统名称、新窗口链接和对应 iframe。
- Portal 提供自有头部与尾部。
- 桌面端右侧固定导航通过锚点定位三个 iframe 区块和页面顶部；`960px`
  及以下移动到视口底部。
- iframe 桌面端高度为 `900px`，窄屏高度为 `760px`；页面通过外层纵向滚动浏览不同系统。
- 不提供系统切换按钮、激活状态或切换逻辑。
- iframe 内部自行滚动，外层不读取跨域页面高度。

页面不修改三个子系统的内容，也不直接调用它们的 API。

## 3. 跨域配置

### 3.1 CORS

加载 iframe 页面本身不需要 CORS。子系统在 iframe 中仍使用自己的 origin，请求 API 的方式与独立打开时相同。

第一阶段外层页面不对三个系统发起 `fetch`，因此不增加 API CORS 配置。

如果后续外层需要直接调用某个子系统 API，再由该 API 精确允许 Portal origin。例如，本地 PoC origin 固定为：

```http
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
```

涉及 Cookie 时还需要：

```http
Access-Control-Allow-Credentials: true
```

此时不能把 `Access-Control-Allow-Origin` 设置为 `*`。第一阶段不实现该流程。

### 3.2 外层 Portal

部署时，Portal CSP 中的 `frame-src` 只允许三个 iframe 来源。下面只展示本项目需要增加或合并的部分：

```http
Content-Security-Policy: frame-src https://www.confluxscan.org https://onlineportal-dev.anchorx.org https://conflux-storage-scan.shouhui-sun.workers.dev;
```

如果部署环境已有 CSP，应把 `frame-src` 合并进去，不能覆盖已有安全策略。

### 3.3 Conflux Scan

Conflux Scan 当前返回：

```http
X-Frame-Options: SAMEORIGIN
```

它会阻止 Portal 跨域嵌入。PoC 需要在 Conflux Scan 的 CDN 或源站执行：

1. 从所有 HTML 响应中移除 `X-Frame-Options: SAMEORIGIN`。
2. 增加只允许 Portal 的 CSP。

本地 PoC 使用：

```http
Content-Security-Policy: frame-ancestors 'self' http://localhost:5173;
```

部署后把 localhost 替换为 Portal 浏览器地址栏中的实际 HTTPS origin。不要直接完全放开，也不要使用已废弃的 `X-Frame-Options: ALLOW-FROM`。

该修改只改变 iframe 嵌入权限，不改变 Conflux Scan 的页面、API、路由或直接访问行为。修改后需要清理 CDN HTML 缓存，并检查首页和一个深层路由的响应头。

### 3.4 Online Portal 与 Storage Scan

两个站点当前都没有阻止 iframe 的 XFO 或 `frame-ancestors`，PoC 可以直接嵌入。

Online Portal 第一阶段在 iframe 内正常显示登录页面，由用户手动登录；不传递账号、密码或 token。

正式上线前，可在两个站点增加与 Conflux Scan 相同的 `frame-ancestors` Portal 白名单，防止其他网站任意嵌入。

## 4. iframe 属性

第一阶段使用受信任的固定 URL，不增加 `sandbox`，避免阻止 Online Portal 的脚本、表单、存储或弹窗。

每个 iframe 设置：

- 明确的 `title`。
- `referrerpolicy="strict-origin-when-cross-origin"`。
- 仅在确有需要时增加 `allow` 权限。

## 5. 验收

第一阶段完成标准：

1. 桌面端按照上方两个、下方一个的 2+1 网格同时显示三个 iframe，窄屏为单列。
2. Online Portal 在 iframe 中显示登录页。
3. Conflux Scan 修改响应头后可以在 iframe 中显示。
4. Storage Scan 可以在 iframe 中显示。
5. 页面没有系统切换按钮或隐藏的 iframe。
6. 三个系统都能通过区块链接在新窗口打开。
7. 右侧或底部锚点导航可以定位三个系统和页面顶部，且不会重新加载 iframe。
8. 浏览器控制台没有由本 PoC 引入的 XFO、`frame-ancestors`、CORS 或混合内容拦截错误。

除此之外的功能在 PoC 开发过程中逐项确认，不提前扩展。
