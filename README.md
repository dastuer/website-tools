# 网站工具箱 (Website Tools)

一款 Chrome 浏览器扩展，在任意网页上提供实用的自定义工具集合。

## 功能列表

### 页面工具
| 工具 | 说明 |
|------|------|
| 高亮所有链接 | 一键高亮页面中的所有超链接，方便识别可点击区域 |
| 阅读模式 | 移除页面干扰元素，聚焦文章正文内容 |
| 一键回到顶部 | 平滑滚动回页面顶部 |
| 暗黑模式 | 为任意网页强制启用暗色主题 |

### 开发工具
| 工具 | 说明 |
|------|------|
| 元素检查器 | 悬停高亮 DOM 元素，查看标签、ID、尺寸等信息 |
| 取色器 | 使用 EyeDropper API 拾取页面任意位置的颜色值并复制 |
| CSS 查看器 | 统计并输出当前页面的样式表信息到控制台 |
| 控制台日志 | 在页面底部实时显示 console 输出，方便调试 |

### 媒体工具
| 工具 | 说明 |
|------|------|
| 图片批量下载 | 提取页面中符合条件的图片并列出 |
| 视频倍速控制 | 循环切换视频播放速度（1x → 1.5x → 2x → 0.5x） |
| 网页截图 | 截取当前可视区域并保存为 PNG |

### 自定义工具
| 工具 | 说明 |
|------|------|
| 自定义脚本 | 在页面上下文中运行任意 JavaScript 代码 |
| 自动刷新 | 设定间隔时间自动刷新当前页面 |
| 文本提取器 | 提取页面纯文本内容并复制到剪贴板 |

## 安装与使用

### 开发模式加载
1. 打开 Chrome，访问 `chrome://extensions/`
2. 开启右上角「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择本项目的根目录

### 使用方式
- 点击浏览器工具栏中的扩展图标打开工具面板
- 通过分类标签或搜索框快速定位工具
- 点击工具右侧开关可启用/禁用该工具
- 右键菜单也可快捷使用部分工具（取色器、高亮链接）

## 项目结构

```
website-tools/
├── manifest.json              # 扩展配置（Manifest V3）
├── popup/
│   ├── popup.html             # 弹窗页面
│   ├── popup.css              # 弹窗样式
│   ├── popup.js               # 弹窗逻辑
│   └── tools-registry.js      # 工具注册表（添加新工具的入口）
├── content/
│   ├── content.js             # 注入到网页的内容脚本（工具实现）
│   └── content.css            # 注入到网页的样式
├── background/
│   └── service-worker.js      # 后台 Service Worker
├── options/
│   ├── options.html           # 设置页面
│   └── options.js             # 设置逻辑
├── utils/
│   └── storage.js             # Chrome Storage 封装
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## 添加新工具

在 `popup/tools-registry.js` 中注册工具：

```js
{
  id: "my-new-tool",
  name: "我的新工具",
  description: "工具的功能描述",
  icon: "🛠️",
  category: "page",   // page | dev | media | custom
  action: "myNewTool",
}
```

然后在 `content/content.js` 的 `tools` 对象中实现对应方法：

```js
myNewTool() {
  // 工具逻辑
  showToast("工具已执行");
}
```

## 技术栈

- **Manifest V3** — Chrome 扩展最新规范
- **纯 JavaScript** — 无外部依赖，轻量高效
- **Chrome Storage API** — 持久化用户设置和工具状态
- **Chrome Scripting API** — 动态注入脚本到目标页面

## 许可证

MIT License
