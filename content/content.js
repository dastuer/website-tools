/**
 * Content Script - 注入到每个网页
 * 接收来自 popup 的消息，调用对应工具模块
 */
(function () {
  "use strict";

  // 避免重复注入
  if (window.__websiteToolsLoaded) return;
  window.__websiteToolsLoaded = true;

  // Toast 工具函数
  function showToast(message, duration = 2500) {
    let toast = document.querySelector(".wt-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "wt-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), duration);
  }

  // 工具实现集合
  const tools = {
    // ========== 页面工具 ==========

    highlightLinks() {
      const links = document.querySelectorAll("a[href]");
      links.forEach((link) => link.classList.toggle("wt-highlight-link"));
      showToast(
        links.length === 0
          ? "页面未发现链接"
          : `已高亮 ${links.length} 个链接`
      );
    },

    readingMode() {
      // 如果已启用，退出阅读模式
      if (document.querySelector(".wt-reading-mode")) {
        document.querySelectorAll(".wt-reading-mode").forEach((el) => {
          el.classList.remove("wt-reading-mode");
        });
        document
          .querySelectorAll(".wt-reading-mode-overlay")
          .forEach((el) => el.remove());
        showToast("已退出阅读模式");
        return;
      }

      // 尝试获取文章主体内容
      const article =
        document.querySelector("article") ||
        document.querySelector('[role="main"]') ||
        document.querySelector("main") ||
        document.querySelector(".content") ||
        document.querySelector("#content") ||
        document.querySelector(".post-body");

      if (!article) {
        showToast("未找到文章内容区域");
        return;
      }

      article.classList.add("wt-reading-mode");

      // 添加半透明遮罩
      const overlay = document.createElement("div");
      overlay.className = "wt-reading-mode-overlay";
      document.body.appendChild(overlay);

      showToast("已进入阅读模式");
    },

    scrollToTop() {
      window.scrollTo({ top: 0, behavior: "smooth" });
      showToast("回到顶部");
    },

    darkMode() {
      document.documentElement.classList.toggle("wt-dark-mode");
      const isDark = document.documentElement.classList.contains("wt-dark-mode");
      showToast(isDark ? "暗黑模式已开启" : "暗黑模式已关闭");
    },

    // ========== 开发工具 ==========

    elementInspector() {
      // 如果已激活则关闭
      if (window.__wtInspectorActive) {
        deactivateInspector();
        return;
      }

      window.__wtInspectorActive = true;
      let tooltip = null;
      let highlighted = null;

      function deactivateInspector() {
        window.__wtInspectorActive = false;
        document.removeEventListener("mousemove", onMouseMove, true);
        document.removeEventListener("click", onClick, true);
        document.removeEventListener("keydown", onKeydown, true);
        if (tooltip) tooltip.remove();
        if (highlighted) highlighted.classList.remove("wt-inspector-highlight");
        document.body.style.cursor = "";
        showToast("元素检查器已关闭");
      }

      function onMouseMove(e) {
        e.stopPropagation();
        const el = document.elementFromPoint(e.clientX, e.clientY);
        if (!el || el === tooltip) return;

        if (highlighted) highlighted.classList.remove("wt-inspector-highlight");
        highlighted = el;
        el.classList.add("wt-inspector-highlight");
        document.body.style.cursor = "crosshair";

        if (!tooltip) {
          tooltip = document.createElement("div");
          tooltip.className = "wt-inspector-tooltip";
          document.body.appendChild(tooltip);
        }

        const tag = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : "";
        const cls = el.classList.length
          ? "." + [...el.classList].filter((c) => !c.startsWith("wt-")).join(".")
          : "";
        const rect = el.getBoundingClientRect();
        tooltip.textContent = `<${tag}${id}${cls}>  ${Math.round(rect.width)}×${Math.round(rect.height)}`;
        tooltip.style.left = e.clientX + 14 + "px";
        tooltip.style.top = e.clientY + 14 + "px";
      }

      function onClick(e) {
        e.preventDefault();
        e.stopPropagation();
        const el = highlighted;
        if (!el) return;

        const info = {
          tag: el.tagName.toLowerCase(),
          id: el.id || null,
          classes: [...el.classList].filter((c) => !c.startsWith("wt-")),
          text: el.textContent?.trim().slice(0, 100),
        };
        console.log("[网站工具箱] Element:", info);
        showToast(`已复制元素信息到控制台`);
      }

      function onKeydown(e) {
        if (e.key === "Escape") {
          deactivateInspector();
        }
      }

      document.addEventListener("mousemove", onMouseMove, true);
      document.addEventListener("click", onClick, true);
      document.addEventListener("keydown", onKeydown, true);

      showToast("元素检查器已激活 | 点击元素复制信息 | ESC 退出");
      window.__wtInspectorDeactivate = deactivateInspector;
    },

    colorPicker() {
      if (!window.EyeDropper) {
        showToast("浏览器不支持 EyeDropper API");
        return;
      }

      const dropper = new window.EyeDropper();
      dropper
        .open()
        .then((result) => {
          const hex = result.sRGBHex;
          navigator.clipboard.writeText(hex).then(() => {
            showToast(`已复制颜色: ${hex}`);
          });
        })
        .catch(() => {
          showToast("取色已取消");
        });
    },

    cssViewer() {
      const styles = [...document.styleSheets];
      let totalRules = 0;
      let externalCount = 0;
      let inlineCount = 0;

      styles.forEach((sheet) => {
        try {
          totalRules += sheet.cssRules?.length || 0;
          if (sheet.href) externalCount++;
          else inlineCount++;
        } catch {
          externalCount++;
        }
      });

      const computedBody = getComputedStyle(document.body);
      console.log("[网站工具箱] CSS 统计:", {
        样式表总数: styles.length,
        外部样式表: externalCount,
        内联样式表: inlineCount,
        CSS规则总数: totalRules,
        body字体: computedBody.fontFamily,
        body颜色: computedBody.color,
        body背景: computedBody.backgroundColor,
      });
      showToast(`已输出 CSS 信息到控制台 (${styles.length} 个样式表)`);
    },

    consoleLog() {
      // 重写 console 方法，同时在页面上显示
      if (window.__wtConsoleActive) {
        window.__wtConsoleActive = false;
        document.querySelectorAll(".wt-console-panel").forEach((el) => el.remove());
        showToast("页面日志已关闭");
        return;
      }

      window.__wtConsoleActive = true;
      const panel = document.createElement("div");
      panel.className = "wt-console-panel";
      panel.style.cssText = `
        position:fixed; bottom:0; left:0; right:0; height:200px;
        background:#1a1a2e; color:#eaeaea; z-index:2147483647;
        font-family:monospace; font-size:12px; padding:10px;
        overflow-y:auto; border-top:2px solid #e94560;
      `;
      document.body.appendChild(panel);

      const methods = ["log", "warn", "error", "info"];
      const originals = {};
      methods.forEach((m) => {
        originals[m] = console[m];
        console[m] = (...args) => {
          originals[m].apply(console, args);
          const line = document.createElement("div");
          const colors = { log: "#eaeaea", warn: "#f0c674", error: "#e94560", info: "#4a90d9" };
          line.style.color = colors[m] || "#eaeaea";
          line.textContent = `[${m}] ${args.map((a) => (typeof a === "object" ? JSON.stringify(a, null, 2) : String(a))).join(" ")}`;
          panel.appendChild(line);
          panel.scrollTop = panel.scrollHeight;
        };
      });

      showToast("页面日志已开启 | 再次点击关闭");

      // 存储原始方法供恢复
      window.__wtConsoleOriginals = originals;
    },

    // ========== 媒体工具 ==========

    imageDownloader() {
      const images = [...document.querySelectorAll("img")]
        .map((img) => ({
          src: img.src,
          width: img.naturalWidth,
          height: img.naturalHeight,
          alt: img.alt || "",
        }))
        .filter((img) => img.src && img.width > 50 && img.height > 50);

      if (images.length === 0) {
        showToast("未发现符合条件的图片");
        return;
      }

      console.log("[网站工具箱] 发现图片:", images);
      showToast(`发现 ${images.length} 张图片，详见控制台`);
    },

    videoSpeed() {
      const videos = document.querySelectorAll("video");
      if (videos.length === 0) {
        showToast("页面未发现视频元素");
        return;
      }

      // 循环切换速度: 1 -> 1.5 -> 2 -> 0.5 -> 1
      const speeds = [1, 1.5, 2, 0.5];
      const current = videos[0].playbackRate;
      const nextIndex = (speeds.indexOf(current) + 1) % speeds.length;
      const nextSpeed = speeds[nextIndex];

      videos.forEach((v) => (v.playbackRate = nextSpeed));
      showToast(`播放速度: ${nextSpeed}x`);
    },

    takeScreenshot() {
      // 通过消息通知 background 脚本进行截图
      chrome.runtime.sendMessage({ type: "TAKE_SCREENSHOT" }, (response) => {
        if (response?.success) {
          showToast("截图已保存");
        } else {
          showToast("截图失败: " + (response?.error || "未知错误"));
        }
      });
    },

    // ========== 自定义工具 ==========

    customScript() {
      // 如果已打开则关闭
      if (document.querySelector(".wt-script-prompt")) {
        document.querySelector(".wt-script-prompt").remove();
        return;
      }

      const wrapper = document.createElement("div");
      wrapper.className = "wt-script-prompt";
      wrapper.innerHTML = `
        <div style="font-size:15px; font-weight:600; margin-bottom:12px;">运行自定义脚本</div>
        <textarea placeholder="在此输入 JavaScript 代码..." spellcheck="false"></textarea>
        <div>
          <button class="btn-run">运行</button>
          <button class="btn-cancel">取消</button>
        </div>
      `;
      document.body.appendChild(wrapper);

      const textarea = wrapper.querySelector("textarea");
      textarea.focus();

      wrapper.querySelector(".btn-run").addEventListener("click", () => {
        const code = textarea.value.trim();
        if (!code) return;
        try {
          const result = eval(code);
          console.log("[网站工具箱] 脚本执行结果:", result);
          showToast("脚本执行成功，结果见控制台");
        } catch (err) {
          console.error("[网站工具箱] 脚本执行错误:", err);
          showToast("脚本执行出错: " + err.message);
        }
        wrapper.remove();
      });

      wrapper.querySelector(".btn-cancel").addEventListener("click", () => {
        wrapper.remove();
      });

      textarea.addEventListener("keydown", (e) => {
        if (e.key === "Escape") wrapper.remove();
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          wrapper.querySelector(".btn-run").click();
        }
      });
    },

    autoRefresh() {
      if (window.__wtAutoRefreshTimer) {
        clearInterval(window.__wtAutoRefreshTimer);
        window.__wtAutoRefreshTimer = null;
        showToast("自动刷新已关闭");
        return;
      }

      const seconds = prompt("输入刷新间隔（秒）：", "30");
      if (!seconds || isNaN(seconds) || seconds <= 0) return;

      window.__wtAutoRefreshTimer = setInterval(() => {
        location.reload();
      }, Number(seconds) * 1000);

      showToast(`自动刷新已开启（每 ${seconds} 秒）`);
    },

    removeFcMessage() {
      const elements = document.querySelectorAll(".fc-message-root");
      const count = elements.length;
      elements.forEach((el) => el.remove());
      document.body.style.overflow = "auto";
      showToast(count > 0 ? `已移除 ${count} 个弹窗遮罩，滚动已恢复` : "未发现 .fc-message-root 元素，已设置 overflow:auto");
    },

    blockAds() {
      const selectors = [".ap_container", ".adsbygoogle"];
      let total = 0;
      selectors.forEach((sel) => {
        const els = document.querySelectorAll(sel);
        total += els.length;
        els.forEach((el) => el.remove());
      });
      showToast(total > 0 ? `已移除 ${total} 个广告元素` : "未发现广告元素");
    },

    textExtractor() {
      const content = document.body.innerText;
      navigator.clipboard
        .writeText(content)
        .then(() => showToast("页面文本已复制到剪贴板"))
        .catch(() => {
          console.log("[网站工具箱] 提取的文本:", content);
          showToast("复制失败，文本已输出到控制台");
        });
    },
  };

  function deactivateInspector() {
    if (window.__wtInspectorDeactivate) {
      window.__wtInspectorDeactivate();
    }
  }

  // 监听来自 popup 的消息
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "EXECUTE_TOOL") {
      const action = message.action;
      if (tools[action]) {
        tools[action]();
        sendResponse({ success: true });
      } else {
        showToast("工具未实现: " + action);
        sendResponse({ success: false, error: "Tool not implemented" });
      }
    }
    return true;
  });

  // 站点专用工具自动执行
  const SITE_AUTO_TOOLS = {
    "kjgx668.blogspot.com": ["removeFcMessage", "blockAds"],
  };

  const AUTO_REMOVE_SELECTORS = {
    removeFcMessage: {
      selectors: [".fc-message-root"],
      onRemove: () => { document.body.style.overflow = "auto"; },
    },
    blockAds: {
      selectors: [".ap_container", ".adsbygoogle"],
      onRemove: null,
    },
  };

  const currentHost = location.hostname;
  for (const [host, actions] of Object.entries(SITE_AUTO_TOOLS)) {
    if (!currentHost.includes(host)) continue;

    const actionList = Array.isArray(actions) ? actions : [actions];
    actionList.forEach((action) => {
      if (tools[action]) tools[action]();
    });

    // 统一 MutationObserver：监听所有需要自动移除的选择器
    const allSelectors = actionList
      .flatMap((a) => AUTO_REMOVE_SELECTORS[a]?.selectors || []);
    if (allSelectors.length > 0) {
      const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType !== 1) continue;
            for (const sel of allSelectors) {
              if (node.matches?.(sel)) {
                node.remove();
                AUTO_REMOVE_SELECTORS[
                  actionList.find((a) => AUTO_REMOVE_SELECTORS[a]?.selectors.includes(sel))
                ]?.onRemove?.();
              }
              node.querySelectorAll?.(sel).forEach((el) => {
                el.remove();
                AUTO_REMOVE_SELECTORS[
                  actionList.find((a) => AUTO_REMOVE_SELECTORS[a]?.selectors.includes(sel))
                ]?.onRemove?.();
              });
            }
          }
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
  }
})();
