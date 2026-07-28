# 一体化前端 PoC 设计

日期：2026-07-28

## 1. 背景与目标

本项目为“一带一路”Online Portal 版本提供统一入口，将现有独立前端串联在一个网站中，降低用户在多个系统之间切换的操作成本。

第一阶段只验证技术流程：

- 一个外层 Portal 可以在三个系统之间切换。
- 每个系统保持独立部署、独立路由和独立数据访问。
- 已登录或已打开页面的 iframe 在切换后保持状态。
- 明确 ConfluxScan 的防嵌入响应头如何调整并验证。
- 为后续统一登录、父子应用通信和正式产品设计保留扩展边界。

第一阶段不追求视觉定稿，也不合并三个项目的源码。

## 2. 已确认的子系统

| ID | 显示名称 | 第一阶段 URL | 当前状态 |
| --- | --- | --- | --- |
| `online-portal` | Online Portal | `https://onlineportal-dev.anchorx.org/` | 可嵌入；未登录时进入 `/login` |
| `conflux-scan` | Conflux Scan | `https://www.confluxscan.org/` | 当前被 `X-Frame-Options: SAMEORIGIN` 阻止 |
| `storage-scan` | Storage Scan | `https://conflux-storage-scan.shouhui-sun.workers.dev/` | 可嵌入 |

外层默认打开 Online Portal，因为它是本项目的主要业务入口。

Storage Scan 的 URL 由应用注册表配置。后续切换正式域名时只更新配置，不修改 iframe 容器代码。

## 3. 实证结论

### 3.1 上海政务服务参考实现

`https://sh.gjzwfw.gov.cn/` 使用外层 HTML 加多个跨域 iframe，并以固定高度展示子系统。它没有通过 CORS 获得 iframe 能力，而是依赖被嵌入页面不返回禁止嵌入的响应头。

该实现不提供通用的跨域 DOM 访问、路由同步或自动高度计算。源码中的 HTTP iframe 还存在 HTTPS 混合内容兼容问题。因此本项目只采用“统一壳层串联独立系统”的思路，不照搬固定高度和非 HTTPS 地址。

### 3.2 CORS 与 iframe 的边界

iframe 顶层导航不受 CORS 控制。子应用在 iframe 中运行时仍保留自己的 origin，它发出的 API 请求与直接打开子应用时相同。

第一阶段外层 Portal 不直接请求三个子系统的 API，因此不新增 CORS 配置。只有未来由外层聚合子系统数据或引入 BFF 时，才单独设计 API CORS 或服务端代理。

跨域父页面不能读取 iframe DOM、路由、localStorage 或登录 token。需要父子通信时，双方必须显式实现 `window.postMessage` 并校验准确的 `origin` 和消息结构。

## 4. 方案比较

### 4.1 方案 A：受控的跨域 iframe

外层 Portal 直接嵌入三个公开 URL。ConfluxScan 移除 `X-Frame-Options: SAMEORIGIN`，改用 CSP `frame-ancestors` 只允许自身和 Portal origin。

优点：

- 改动最小，适合快速验证技术流程。
- 子系统继续独立发布、回滚和维护。
- 不改变子系统 API 和前端路由。
- 不需要内容重写或反向代理。

缺点：

- 外层无法直接控制跨域子应用。
- 统一登录和深层路由同步需要子应用后续配合。
- 多个完整前端同时挂载会占用更多浏览器内存。

### 4.2 方案 B：同域反向代理

外层站点通过路径代理三个系统，并重写响应头、资源路径和必要的 API 请求。

优点：

- 可以绕开 ConfluxScan 的 `SAMEORIGIN`。
- 在部分场景下可简化 Cookie 的站点关系。

缺点：

- 必须处理绝对资源路径、SPA fallback、重定向、Cookie、CSP、Service Worker 和 API CORS。
- 上游任意构建变化都可能破坏代理规则。
- 外层部署承担三个系统的流量与故障。

该方案不进入第一阶段。

### 4.3 方案 C：源码级微前端或直接合并

把三个项目改造成模块，由统一运行时加载。

优点：

- 可实现统一导航、设计系统、状态和登录。
- 可进行更深的交互整合。

缺点：

- 需要改造三个项目的构建、依赖和发布流程。
- 技术验证周期明显更长，耦合度更高。

该方案可作为产品确认后的长期演进方向，但不用于 PoC。

### 4.4 选择

第一阶段采用方案 A。任何 iframe 加载失败时，保留“新窗口打开”作为降级路径。

## 5. 外层 Portal 架构

外层项目使用 Vite、React、TypeScript 和 pnpm。选择该组合是为了与现有 Conflux 前端保持一致，并让 PoC 后续可以直接演进，而不是产生一次性静态页面。

核心模块：

1. **应用注册表**
   - 保存 `id`、显示名称、URL、是否启用和 iframe 权限。
   - URL 不散落在组件内。
   - 后续可按环境替换开发与生产 URL。

2. **Portal Shell**
   - 提供项目标题、系统导航和当前系统标识。
   - 桌面端使用侧边导航，窄屏使用紧凑的顶部切换控件。
   - 外层路由采用 `/apps/:appId`，支持刷新和分享当前系统入口。

3. **Iframe Host**
   - 每个系统第一次打开时才创建 iframe。
   - 创建后保持挂载，未激活的 iframe 使用 CSS 隐藏，避免切换时丢失登录、钱包或页面状态。
   - iframe 使用可视区域剩余高度，滚动由子应用内部承担。
   - 每个 iframe 设置明确的 `title`。

4. **工具栏**
   - 提供重新加载当前系统和新窗口打开。
   - 外层不伪造子应用的后退、前进或登录状态。

## 6. 页面与状态流

1. 用户访问 `/apps/online-portal`。
2. Shell 从应用注册表解析目标系统。
3. Iframe Host 首次创建 Online Portal iframe。
4. Online Portal 自行跳转到 `/login` 并完成手动登录。
5. 用户切换到 Conflux Scan 或 Storage Scan。
6. Shell 隐藏原 iframe 并激活目标 iframe。
7. 用户再次返回 Online Portal 时，原 iframe 和登录状态仍然存在。

浏览器地址栏只记录当前激活的系统，不同步子应用 iframe 内的具体路由。第一阶段也不把浏览器后退键映射为子应用后退。

## 7. ConfluxScan 响应头变更

### 7.1 当前状态

ConfluxScan 的 HTML 响应包含：

```http
X-Frame-Options: SAMEORIGIN
```

这会阻止任意不同 origin 的 Portal 嵌入，即使 Portal 位于 Conflux 的兄弟子域名。

### 7.2 PoC 配置

在 ConfluxScan 的 HTML 文档响应上：

1. 移除 `X-Frame-Options: SAMEORIGIN`。
2. 设置：

```http
Content-Security-Policy: frame-ancestors 'self' http://localhost:5173;
```

PoC 开发服务器固定使用 `http://localhost:5173`。生产部署不保留 localhost；部署流程必须把 `frame-ancestors` 设置为浏览器地址栏中 Portal 的实际 HTTPS origin。

如果 ConfluxScan 后续增加其他 CSP 指令，应把 `frame-ancestors` 合并到同一安全策略中，不能覆盖已有策略。

### 7.3 生效范围

响应头修改必须覆盖：

- 首页 HTML。
- 区块、交易、地址等 SPA 深层路由返回的 HTML。
- 重定向后的最终 HTML。

JS、CSS、图片等静态资源不需要 `frame-ancestors`。

修改可以在源站或 Cloudflare 响应头规则中完成，但只能有一个明确的最终策略。发布后清理相关 HTML 缓存。

### 7.4 影响

修改只改变哪些父页面可以嵌入 ConfluxScan：

- 用户直接打开 ConfluxScan 时行为不变。
- ConfluxScan API、路由和静态资源不变。
- 同源策略仍阻止 Portal 访问 ConfluxScan DOM 和存储。
- 不增加 API CORS 要求。
- 不在白名单中的网站仍不能嵌入。

### 7.5 回滚

恢复 `X-Frame-Options: SAMEORIGIN` 并移除 Portal 的 `frame-ancestors` 许可，然后清理 HTML 缓存。回滚操作必须同时把应用注册表中的 Conflux Scan 入口切换为仅新窗口打开；外层不能依靠 iframe `load` 事件自动判断响应头回滚。

## 8. Storage Scan 响应头

Storage Scan 当前没有防嵌入响应头，PoC 可以直接使用。

正式部署时，应在其 HTML 响应中增加与 ConfluxScan 相同的 Portal 白名单策略。正式策略不得使用 `*`，也不得长期保留 localhost。

## 9. Online Portal 登录边界

第一阶段允许用户在 iframe 内手动登录。现有前端把 access token 和 refresh token 保存在 Online Portal origin 的 localStorage 中，并通过 Bearer token 请求 API，因此父 Portal 不需要、也不能直接读写这些 token。

第一阶段明确不做：

- 把账号密码传给 iframe。
- 通过 URL 传长期 token。
- 从父页面操作登录表单 DOM。
- 绕过 Online Portal 的鉴权。

后续自动登录优先选择正式的 OIDC/SSO。若只能渐进改造，则采用短期一次性 code：Portal 后端签发 code，Online Portal 后端一次性换取自己的会话，随后立即从 URL 移除 code。具体协议单独设计和安全评审。

## 10. 安全设计

- 外层 Portal 的 CSP `frame-src` 只允许三个登记的 HTTPS origin。
- 子系统的 `frame-ancestors` 只允许自身和准确的 Portal origin。
- 第一阶段不为完整业务应用增加 iframe `sandbox`。这些应用需要脚本、同源存储、表单和可能的钱包弹窗；宽松 sandbox 会增加兼容复杂度而提供有限收益。安全边界依赖固定的受信任 origin 白名单。
- iframe 使用 `referrerpolicy="strict-origin-when-cross-origin"`。
- 仅按实际需求授予 Permissions Policy；复制功能可授予 `clipboard-write`，不默认开放摄像头、麦克风或定位。
- 所有地址必须使用 HTTPS，localhost 开发环境除外。
- 未来 `postMessage` 必须使用准确的 `targetOrigin`，接收端同时校验 `event.origin`、`event.source`、协议版本和消息 schema。

## 11. 错误处理

跨域 iframe 的 `load` 事件不能可靠证明页面已经成功渲染，浏览器也不会向父页面暴露所有拦截原因。因此第一阶段采用以下策略：

- 工具栏始终提供新窗口打开。
- 首次加载显示进度状态，但不把 `load` 当作业务就绪信号。
- 自动化检查直接验证响应头，提前发现 XFO/CSP 回归。
- 子系统加载异常时显示可重试提示，不清除其他已挂载 iframe。
- 未登记或禁用的 `appId` 回退到 Online Portal。

未来如需准确的就绪、路由或登录状态，应由可修改的子应用发送版本化 `READY` 消息。

## 12. 测试与验收

### 12.1 响应头检查

- ConfluxScan HTML 不再返回 `X-Frame-Options: SAMEORIGIN`。
- ConfluxScan CSP 允许当前 PoC origin，拒绝未授权 origin。
- Online Portal 和 Storage Scan 不返回冲突的 XFO/CSP。
- 首页与至少一个深层路由使用相同的 ConfluxScan 嵌入策略。

### 12.2 浏览器流程

- 默认进入 Online Portal 登录页。
- 可以切换到 Conflux Scan 并看到真实页面。
- 可以切换到 Storage Scan 并看到真实页面。
- 返回 Online Portal 后，iframe 没有重新创建。
- 重新加载和新窗口打开可用。
- 刷新 `/apps/:appId` 后仍进入对应系统。

### 12.3 兼容性

- Chrome、Edge、Firefox 和 Safari 各完成一次桌面端人工冒烟。
- 以 390×844 视口验证导航和 iframe 可操作性。
- 检查 Online Portal 登录、验证码和可能的钱包弹窗在 iframe 中是否受到第三方存储或弹窗策略影响。

### 12.4 回归

- ConfluxScan、Online Portal 和 Storage Scan 仍可分别直接打开。
- 子系统的 API 请求不因外层 Portal 而改变 origin。
- 浏览器控制台没有 CSP、混合内容或 frame-ancestors 阻止错误。

## 13. 第一阶段非目标

- 自动登录或绕过登录。
- 统一钱包连接。
- 跨系统共享全局状态。
- 同步 iframe 内的深层路由。
- 自动读取跨域页面高度。
- 反向代理或重写子应用资源。
- 微前端改造。
- 正式品牌视觉与产品信息架构定稿。

## 14. 完成标准

第一阶段 PoC 在以下条件全部满足时完成：

1. 三个系统可从同一个 Portal 导航进入。
2. ConfluxScan 通过受控 CSP 白名单在 Portal 中显示。
3. Online Portal 可以在 iframe 内手动登录。
4. Storage Scan 使用已确认的 Workers URL 显示。
5. 切换系统不会丢失已创建 iframe 的状态。
6. 响应头自动检查和浏览器冒烟测试通过。
7. 每个系统都有重新加载和新窗口打开的降级入口。
