# Portal 2+1 网格设计

日期：2026-07-29

## 目标

把三个始终显示的 iframe 从单列改成桌面端 2+1 网格：

- 第一行：Online Portal、Conflux Scan，各占一列。
- 第二行：Storage Scan，横跨两列。
- `720px` 及以下：三个区块恢复为单列。

不增加切换、折叠、懒加载、自动登录或跨 iframe 通信。

## 页面结构

`App` 继续从固定的 `portalApps` 注册表渲染三个区块。Storage Scan
根据稳定的应用 ID 获得 `portal-section--wide` 修饰类，明确表达它横跨整行；
布局不依赖数组中的最后一个位置。

`.portal-content` 在桌面端使用两个等宽的 `minmax(0, 1fr)` 网格列。
普通区块占一列，`.portal-section--wide` 使用 `grid-column: 1 / -1`。
窄屏媒体查询改回单列，并取消宽区块的跨列设置。

iframe 桌面端继续使用 `900px` 高度，窄屏继续使用 `760px` 高度。
每个区块仍包含标题和安全的新窗口链接。

## Conflux Scan 嵌入

2026-07-29 实测 Conflux Scan 首页和 `/blocks` HTML 响应均返回：

```http
X-Frame-Options: SAMEORIGIN
```

推荐在 Conflux Scan 的 Cloudflare Response Header Transform Rule 或源站中：

1. 删除所有 HTML 响应的 `X-Frame-Options`。
2. 设置允许自身与 Portal 的 CSP。例如本地 PoC：

```http
Content-Security-Policy: frame-ancestors 'self' http://localhost:5173;
```

正式部署时，将 `http://localhost:5173` 替换为 Portal 浏览器地址栏中的
准确 HTTPS origin。规则必须覆盖 SPA 首页和深层 HTML 路由。

如果不能修改现有 CDN，优先部署一份可控的 ConfluxScan 前端实例并设置相同
响应头。反向代理整个现有站点只能作为临时 PoC 方案，因为还要重写资源 URL、
Cookie、CSP、API 地址和跳转；单纯修改 Portal CORS、iframe 属性或前端
JavaScript 无法绕过 XFO。

## 测试与验收

- 自动化测试确认 Storage Scan 区块具有宽区块修饰类，另两个没有。
- 原有三个 iframe 同时显示、无按钮、安全外链测试继续通过。
- 生产构建通过。
- 桌面浏览器中第一行显示两个等宽区块，第二行 Storage Scan 占满整行。
- Online Portal 和 Storage Scan 继续实际加载。
- Conflux Scan 在修改其响应头前继续显示浏览器阻断结果。
