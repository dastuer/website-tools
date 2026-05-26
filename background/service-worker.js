/**
 * Background Service Worker
 * 处理扩展级事件和跨页面通信
 */

// 安装事件
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    // 首次安装：设置默认配置
    chrome.storage.local.set({
      settings: {
        theme: "dark",
        language: "zh-CN",
        autoUpdate: true,
      },
    });
    console.log("网站工具箱已安装");
  }
});

// 消息处理
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case "TAKE_SCREENSHOT":
      chrome.tabs.captureVisibleTab(
        null,
        { format: "png" },
        (dataUrl) => {
          if (chrome.runtime.lastError) {
            sendResponse({
              success: false,
              error: chrome.runtime.lastError.message,
            });
            return;
          }
          // 通过 downloads API 保存截图
          chrome.downloads.download(
            {
              url: dataUrl,
              filename: `screenshot-${Date.now()}.png`,
              saveAs: true,
            },
            () => {
              sendResponse({ success: true });
            }
          );
        }
      );
      return true; // 异步响应

    case "GET_SETTINGS":
      chrome.storage.local.get("settings", (result) => {
        sendResponse(result.settings || {});
      });
      return true;

    case "SAVE_SETTINGS":
      chrome.storage.local.set({ settings: message.settings }, () => {
        sendResponse({ success: true });
      });
      return true;
  }
});

// 右键菜单（示例）
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "wt-color-picker",
    title: "使用取色器",
    contexts: ["page"],
  });

  chrome.contextMenus.create({
    id: "wt-highlight-links",
    title: "高亮所有链接",
    contexts: ["page"],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab?.id) return;

  const actionMap = {
    "wt-color-picker": "colorPicker",
    "wt-highlight-links": "highlightLinks",
  };

  const action = actionMap[info.menuItemId];
  if (action) {
    chrome.tabs.sendMessage(tab.id, { type: "EXECUTE_TOOL", action });
  }
});
