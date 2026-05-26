document.addEventListener("DOMContentLoaded", () => {
  const toolsGrid = document.getElementById("toolsGrid");
  const searchInput = document.getElementById("searchInput");
  const tabs = document.querySelectorAll(".tab");
  const openOptions = document.getElementById("openOptions");
  const openHelp = document.getElementById("openHelp");

  let currentCategory = "all";

  // Render tools based on category and search
  function renderTools(category = "all", query = "") {
    const q = query.toLowerCase().trim();
    const filtered = TOOLS_REGISTRY.filter((tool) => {
      const matchCategory = category === "all" || tool.category === category;
      const matchSearch =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {
      toolsGrid.innerHTML = `<div class="empty-state">没有找到匹配的工具</div>`;
      return;
    }

    toolsGrid.innerHTML = filtered
      .map(
        (tool) => `
      <div class="tool-item" data-tool-id="${tool.id}" data-action="${tool.action}">
        <div class="tool-icon">${tool.icon}</div>
        <div class="tool-info">
          <div class="tool-name">${tool.name}</div>
          <div class="tool-desc">${tool.description}</div>
        </div>
        <button class="tool-toggle ${tool.enabled !== false ? "active" : ""}"
                data-toggle-id="${tool.id}" title="启用/禁用"></button>
      </div>
    `
      )
      .join("");

    // Attach event listeners
    document.querySelectorAll(".tool-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        if (e.target.closest(".tool-toggle")) return;
        const action = item.dataset.action;
        executeTool(action);
      });
    });

    document.querySelectorAll(".tool-toggle").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.toggleId;
        toggleTool(id, btn);
      });
    });
  }

  // Execute a tool action in the active tab
  async function executeTool(action) {
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (!tab?.id) return;

      await chrome.tabs.sendMessage(tab.id, {
        type: "EXECUTE_TOOL",
        action,
      });

      // Small visual feedback
      window.close();
    } catch (err) {
      console.error("Failed to execute tool:", err);
    }
  }

  // Toggle tool enabled/disabled state
  async function toggleTool(toolId, btn) {
    const isActive = btn.classList.toggle("active");
    await Storage.set({ [`tool_${toolId}_enabled`]: isActive });
  }

  // Restore toggle states from storage
  async function restoreToggleStates() {
    const keys = TOOLS_REGISTRY.map((t) => `tool_${t.id}_enabled`);
    const result = await Storage.get(keys);
    TOOLS_REGISTRY.forEach((tool) => {
      const key = `tool_${tool.id}_enabled`;
      if (key in result) {
        tool.enabled = result[key];
      }
    });
  }

  // Tab switching
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      currentCategory = tab.dataset.category;
      renderTools(currentCategory, searchInput.value);
    });
  });

  // Search
  searchInput.addEventListener("input", () => {
    renderTools(currentCategory, searchInput.value);
  });

  // Footer links
  openOptions.addEventListener("click", (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });

  openHelp.addEventListener("click", (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: "https://github.com" });
  });

  // Init
  restoreToggleStates().then(() => renderTools());
});
