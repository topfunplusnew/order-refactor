import { ref, onMounted } from "vue";
import { getUserConfig } from "@/api/theme";

const CONFIG_KEY = "page-design-config";

// 默认配置值
const defaultConfig = {
  labelFontSize: 14,
  labelWidth: 100,
  inputSize: "default",
  buttonSize: "default",
  showPlaceholder: true,
  headerFontSize: 14,
  cellFontSize: 14,
  fixedHeaderFontSize: 14,
  fixedCellFontSize: 14,
  tableButtonSize: "default",
  headerTextColor: "#515a6e",
  headerBackgroundColor: "#f8f8f9",
};

// 全局配置状态
const pageDesignConfig = ref({ ...defaultConfig });

/**
 * 应用设计配置到 CSS 变量
 * @param {Object} config - 配置对象
 */
function applyDesignConfig(config) {
  const root = document.documentElement;

  // 表单相关 CSS 变量
  root.style.setProperty(
    "--page-design-label-font-size",
    `${config.labelFontSize}px`
  );
  root.style.setProperty("--page-design-label-width", `${config.labelWidth}px`);

  // 表格相关 CSS 变量
  root.style.setProperty(
    "--page-design-header-font-size",
    `${config.headerFontSize}px`
  );
  root.style.setProperty(
    "--page-design-cell-font-size",
    `${config.cellFontSize}px`
  );
  root.style.setProperty(
    "--page-design-fixed-header-font-size",
    `${config.fixedHeaderFontSize}px`
  );
  root.style.setProperty(
    "--page-design-fixed-cell-font-size",
    `${config.fixedCellFontSize}px`
  );
  
  // 表格字体颜色 CSS 变量
  root.style.setProperty(
    "--page-design-header-text-color",
    config.headerTextColor || "#515a6e"
  );
  
  // 表格背景颜色 CSS 变量
  root.style.setProperty(
    "--page-design-header-background-color",
    config.headerBackgroundColor || "#f8f8f9"
  );

  // 输入框大小配置 - 通过 data 属性控制
  root.setAttribute("data-input-size", config.inputSize || "default");
  
  // Placeholder 显示配置 - 通过 data 属性控制
  root.setAttribute("data-show-placeholder", config.showPlaceholder ? "true" : "false");
}

/**
 * 加载设计配置
 */
async function loadDesignConfig() {
  try {
    const response = await getUserConfig(CONFIG_KEY);
    if (response.data) {
      try {
        const savedConfig = response.data.data;
        if (savedConfig && typeof savedConfig === "object") {
          // 合并保存的配置和默认配置
          const mergedConfig = { ...defaultConfig, ...savedConfig };
          pageDesignConfig.value = mergedConfig;
          applyDesignConfig(mergedConfig);
        } else {
          // 如果没有保存的配置，使用默认配置
          applyDesignConfig(defaultConfig);
        }
      } catch (e) {
        console.error("解析保存的设计配置失败", e);
        applyDesignConfig(defaultConfig);
      }
    } else {
      // 如果没有保存的配置，使用默认配置
      applyDesignConfig(defaultConfig);
    }
  } catch (error) {
    console.error("获取设计配置失败", error);
    // 出错时使用默认配置
    applyDesignConfig(defaultConfig);
  }
}

/**
 * 更新设计配置
 * @param {Object} newConfig - 新的配置对象
 */
function updateDesignConfig(newConfig) {
  pageDesignConfig.value = { ...pageDesignConfig.value, ...newConfig };
  applyDesignConfig(pageDesignConfig.value);
}

/**
 * 重置设计配置为默认值
 */
function resetDesignConfig() {
  pageDesignConfig.value = { ...defaultConfig };
  applyDesignConfig(defaultConfig);
}

/**
 * 页面设计配置 Hook
 * @param {Object} options - 配置选项
 * @param {Boolean} options.immediate - 是否立即加载（默认：true）
 * @returns {Object} 返回配置对象和相关方法
 */
export function usePageDesign(options = {}) {
  const { immediate = true } = options;

  if (immediate) {
    onMounted(() => {
      loadDesignConfig();
    });
  }

  return {
    config: pageDesignConfig,
    loadDesignConfig,
    updateDesignConfig,
    resetDesignConfig,
    applyDesignConfig,
  };
}
