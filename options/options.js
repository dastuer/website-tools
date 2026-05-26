const DEFAULT_SETTINGS = {
  theme: "dark",
  toastDuration: 2500,
  defaultScript: "",
  excludedSites: "",
};

async function loadSettings() {
  const { settings } = await chrome.storage.local.get("settings");
  const merged = { ...DEFAULT_SETTINGS, ...settings };

  document.getElementById("theme").value = merged.theme;
  document.getElementById("toastDuration").value = merged.toastDuration;
  document.getElementById("defaultScript").value = merged.defaultScript;
  document.getElementById("excludedSites").value = merged.excludedSites;
}

async function saveSettings() {
  const settings = {
    theme: document.getElementById("theme").value,
    toastDuration: Number(document.getElementById("toastDuration").value),
    defaultScript: document.getElementById("defaultScript").value,
    excludedSites: document.getElementById("excludedSites").value,
  };

  await chrome.storage.local.set({ settings });

  // 通知 content scripts 设置已更新
  const tabs = await chrome.tabs.query({});
  tabs.forEach((tab) => {
    if (tab.id) {
      chrome.tabs
        .sendMessage(tab.id, { type: "SETTINGS_UPDATED", settings })
        .catch(() => {});
    }
  });

  // 简单的保存反馈
  const btn = document.getElementById("saveBtn");
  btn.textContent = "已保存";
  btn.style.background = "#27ae60";
  setTimeout(() => {
    btn.textContent = "保存设置";
    btn.style.background = "";
  }, 1500);
}

async function resetSettings() {
  if (!confirm("确定恢复所有设置到默认值吗？")) return;
  await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
  loadSettings();
}

document.getElementById("saveBtn").addEventListener("click", saveSettings);
document.getElementById("resetBtn").addEventListener("click", resetSettings);

loadSettings();
