# Floating Anchor Navigation Design

日期：2026-07-29

## 目标

参考上海政务服务窗口的页面壳与右侧固定服务导航，为当前 Portal 增加：

- Portal 自有头部与尾部。
- 保留现有三个 iframe 同时加载的 2+1 主体布局。
- 桌面端右侧固定锚点导航。
- 窄屏端底部固定锚点导航。

锚点导航只滚动页面，不切换、隐藏或重新加载 iframe。

## 信息结构

`App` 的最外层改为普通页面容器，内部依次包含：

1. `header.portal-header`
2. `main.portal-content`
3. `nav.portal-shortcuts`
4. `footer.portal-footer`

页面顶部容器使用 `id="portal-top"`。三个 iframe 区块分别使用现有应用 ID：

- `online-portal`
- `conflux-scan`
- `storage-scan`

`portalApps` 注册表增加 `navLabel`，集中保存导航显示文字：

| 目标 | 导航文字 |
| --- | --- |
| `#online-portal` | Online Portal Login |
| `#conflux-scan` | Conflux Scan |
| `#storage-scan` | Storage Scan |
| `#portal-top` | Back to Top |

## 行为

导航使用普通 `<a href="#...">`，不引入 React 状态或滚动监听。点击后由浏览器
更新 URL hash，并通过 CSS `scroll-behavior: smooth` 平滑滚动。区块设置
`scroll-margin-top`，确保标题不会紧贴视口顶部。

当用户启用 reduced motion 时，滚动恢复为即时定位。

## 桌面布局

右侧导航固定在视口右侧 `16px`，垂直居中，宽度 `128px`。导航使用与页头一致的
深绿色，每个链接是独立的全宽行，包含短序号和文字，不使用图片资源。

主体在宽屏为右侧导航预留空间，避免导航覆盖 iframe。现有第一行双列、第二行
Storage Scan 跨两列的规则保持不变。

## 窄屏布局

在 `960px` 及以下，导航移动到视口底部并横向排列为四等分。页面增加底部安全
空间，避免固定导航覆盖尾部。`720px` 及以下继续使用现有单列 iframe 布局。

## 页尾

页尾显示 `Conflux Integrated Portal` 和
`Connected services remain operated by their respective applications.`。
页尾只提供归属与边界说明，不复制子系统导航或状态。

## 可访问性与测试

- 锚点导航使用 `aria-label="Portal sections"`。
- 每个 iframe 区块拥有稳定 `id`。
- 所有导航项使用可聚焦链接，并提供清晰的 focus 样式。
- 自动化测试验证四个导航目标、三个区块 ID、Portal 页尾以及原有 iframe 行为。
- 浏览器验收验证点击导航后 URL hash 和滚动位置改变，iframe 元素仍保持挂载。
