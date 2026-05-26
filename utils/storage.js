/**
 * Chrome Storage 封装工具
 * 统一处理 chrome.storage.local 的读写操作
 */
const Storage = {
  async get(keys) {
    return new Promise((resolve) => {
      chrome.storage.local.get(keys, (result) => resolve(result));
    });
  },

  async set(items) {
    return new Promise((resolve) => {
      chrome.storage.local.set(items, () => resolve());
    });
  },

  async remove(keys) {
    return new Promise((resolve) => {
      chrome.storage.local.remove(keys, () => resolve());
    });
  },

  async clear() {
    return new Promise((resolve) => {
      chrome.storage.local.clear(() => resolve());
    });
  },
};
