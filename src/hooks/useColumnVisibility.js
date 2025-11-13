import { ref, watch, onMounted } from "vue";
import { getUserConfig, saveUserConfig } from "@/api/theme";

/**
 * 列显隐控制 Composable
 * 用于管理表格列的显示/隐藏状态，使用后端 API 存储用户配置
 *
 * @param {Object} options - 配置选项
 * @param {Array|Object} options.columns - 列配置数组或对象
 * @param {String} options.uniqueKey - 唯一标识 key，用于后端存储
 * @param {Boolean} options.autoSave - 是否自动保存（默认：true）
 * @param {Boolean} options.immediate - 是否立即加载（默认：true）
 * @returns {Object} 返回 columns、loadColumnVisibility、saveColumnVisibility、resetColumnVisibility
 *
 * @example
 * // 在组件中使用
 * const { columns, loadColumnVisibility, saveColumnVisibility } = useColumnVisibility({
 *   columns: tableColumns,
 *   uniqueKey: 'supplier-table-columns',
 *   autoSave: true
 * })
 */
export function useColumnVisibility(options = {}) {
  const {
    columns: initialColumns,
    uniqueKey,
    autoSave = true,
    immediate = true,
  } = options;

  // 列配置（响应式）
  const columns = ref(initialColumns);

  // 加载状态
  const loading = ref(false);

  /**
   * 从后端加载列显隐配置
   */
  async function loadColumnVisibility() {
    if (!uniqueKey) {
      console.warn("useColumnVisibility: uniqueKey 未提供，跳过加载");
      return;
    }

    loading.value = true;
    const configKey = `table-column-visibility-${uniqueKey}`;

    try {
      const response = await getUserConfig(configKey);
      console.log(`loadColumnVisibility response:`, response);
      if (response.data) {
        try {
          // 后端返回结构：response.data.data
          const savedVisibility = response.data.data;

          // 检查 savedVisibility 是否为有效对象
          if (savedVisibility && typeof savedVisibility === "object") {
            // 更新列的 visible 状态
            if (Array.isArray(columns.value)) {
              columns.value.forEach((col) => {
                // 使用 col.key 作为字符串键来查找
                const keyStr = String(col.key);
                if (keyStr in savedVisibility) {
                  col.visible = savedVisibility[keyStr];
                }
              });
            } else if (columns.value && typeof columns.value === "object") {
              Object.keys(columns.value).forEach((key) => {
                const col = columns.value[key];
                const keyStr = String(col.key);
                if (keyStr in savedVisibility) {
                  col.visible = savedVisibility[keyStr];
                }
              });
            }
          }
        } catch (e) {
          console.error("解析保存的列显隐状态失败", e);
        }
      }
    } catch (error) {
      console.error("获取列显隐状态失败", error);
    } finally {
      loading.value = false;
    }
  }

  /**
   * 保存列显隐配置到后端
   */
  async function saveColumnVisibility() {
    if (!uniqueKey) {
      console.warn("useColumnVisibility: uniqueKey 未提供，跳过保存");
      return;
    }

    const configKey = `table-column-visibility-${uniqueKey}`;
    const visibilityMap = {};

    // 生成可见性映射（使用字符串键）
    if (Array.isArray(columns.value)) {
      columns.value.forEach((col) => {
        if (col.key !== undefined) {
          visibilityMap[String(col.key)] = col.visible !== false;
        }
      });
    } else {
      Object.values(columns.value).forEach((col) => {
        if (col.key !== undefined) {
          visibilityMap[String(col.key)] = col.visible !== false;
        }
      });
    }

    try {
      // value 对象只能有一个属性，将 visibilityMap 包装在 data 属性中
      const valueObj = {
        data: visibilityMap,
      };
      await saveUserConfig(configKey, valueObj);
    } catch (error) {
      console.error("保存列显隐状态失败", error);
      throw error;
    }
  }

  /**
   * 重置列显隐配置为默认值
   */
  function resetColumnVisibility() {
    if (Array.isArray(columns.value)) {
      columns.value.forEach((col) => {
        col.visible = true;
      });
    } else {
      Object.values(columns.value).forEach((col) => {
        col.visible = true;
      });
    }
  }

  // 如果启用自动保存，监听列显隐变化
  if (autoSave) {
    watch(
      columns,
      () => {
        saveColumnVisibility();
      },
      { deep: true }
    );
  }

  // 如果启用立即加载，在组件挂载时加载配置
  if (immediate) {
    onMounted(() => {
      loadColumnVisibility();
    });
  }

  return {
    columns,
    loading,
    loadColumnVisibility,
    saveColumnVisibility,
    resetColumnVisibility,
  };
}
