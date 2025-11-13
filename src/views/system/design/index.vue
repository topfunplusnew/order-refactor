<template>
  <div class="app-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>页面样式定制</span>
          <div>
            <el-button @click="handleReset">重置配置</el-button>
            <el-button type="primary" @click="handleSave">保存配置</el-button>
          </div>
        </div>
      </template>

      <!-- 顶部搜索表单区域 -->
      <div class="design-area search-area" @click="openSearchDialog">
        <div class="area-overlay">
          <el-icon class="edit-icon"><Edit /></el-icon>
          <span>点击此处自定义搜索表单样式</span>
        </div>
        <el-form
          ref="searchFormRef"
          :model="searchForm"
          :inline="true"
          :label-width="config.labelWidth + 'px'"
          class="search-form-preview"
          :style="{
            '--label-font-size': config.labelFontSize + 'px',
          }">
          <el-form-item label="客户名称">
            <el-input
              v-model="searchForm.customer"
              :placeholder="config.showPlaceholder ? '请输入客户名称' : ''"
              :size="config.inputSize" />
          </el-form-item>
          <el-form-item label="供应商">
            <el-input
              v-model="searchForm.supplier"
              :placeholder="config.showPlaceholder ? '请输入供应商' : ''"
              :size="config.inputSize" />
          </el-form-item>
          <el-form-item>
            <el-button :size="config.buttonSize" type="primary">搜索</el-button>
            <el-button :size="config.buttonSize">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <br />

      <!-- 底部表格区域 -->
      <div class="design-area table-area" @click="openTableDialog">
        <div class="area-overlay">
          <el-icon class="edit-icon"><Edit /></el-icon>
          <span>点击此处自定义表格样式</span>
        </div>
        <el-table
          :data="tableData"
          border
          class="table-preview"
          :style="{
            '--header-font-size': config.headerFontSize + 'px',
            '--cell-font-size': config.cellFontSize + 'px',
            '--fixed-header-font-size': config.fixedHeaderFontSize + 'px',
            '--fixed-cell-font-size': config.fixedCellFontSize + 'px',
            '--header-text-color': config.headerTextColor,
            '--header-background-color': config.headerBackgroundColor,
          }">
          <el-table-column
            prop="id"
            label="ID"
            width="80"
            fixed="left"
            class-name="fixed-column">
            <template #header>
              <span class="fixed-header">ID</span>
            </template>
            <template #default="scope">
              <span class="fixed-cell">{{ scope.row.id }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="name"
            label="名称"
            width="120">
            <template #header>
              <span class="normal-header">名称</span>
            </template>
            <template #default="scope">
              <span class="normal-cell">{{ scope.row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="status"
            label="状态"
            width="100">
            <template #header>
              <span class="normal-header">状态</span>
            </template>
            <template #default="scope">
              <span class="normal-cell">{{ scope.row.status }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="date"
            label="日期"
            width="150">
            <template #header>
              <span class="normal-header">日期</span>
            </template>
            <template #default="scope">
              <span class="normal-cell">{{ scope.row.date }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            width="150"
            fixed="right"
            class-name="fixed-column">
            <template #header>
              <span class="fixed-header">操作</span>
            </template>
            <template #default>
              <el-button
                :size="config.tableButtonSize || config.buttonSize"
                type="primary"
                link
                >编辑</el-button
              >
              <el-button
                :size="config.tableButtonSize || config.buttonSize"
                type="danger"
                link
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 搜索表单样式设置弹窗 -->
    <el-dialog
      v-model="searchDialogVisible"
      title="自定义搜索表单样式"
      width="500px"
      @close="handleSearchDialogClose">
      <el-form
        ref="searchConfigFormRef"
        :model="searchConfig"
        label-width="150px">
        <el-form-item label="表单Label字体大小">
          <el-input-number
            v-model="searchConfig.labelFontSize"
            :min="10"
            :max="24"
            :step="1" />
          <span style="margin-left: 10px">px</span>
        </el-form-item>
        <el-form-item label="Label宽度">
          <el-input-number
            v-model="searchConfig.labelWidth"
            :min="60"
            :max="300"
            :step="10" />
          <span style="margin-left: 10px">px</span>
        </el-form-item>
        <el-form-item label="输入框大小">
          <el-radio-group v-model="searchConfig.inputSize">
            <el-radio label="large">大</el-radio>
            <el-radio label="default">默认</el-radio>
            <el-radio label="small">小</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="按钮大小">
          <el-radio-group v-model="searchConfig.buttonSize">
            <el-radio label="large">大</el-radio>
            <el-radio label="default">默认</el-radio>
            <el-radio label="small">小</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="显示Placeholder">
          <el-switch v-model="searchConfig.showPlaceholder" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="searchDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSearchConfigSave"
          >确定</el-button
        >
      </template>
    </el-dialog>

    <!-- 表格样式设置弹窗 -->
    <el-dialog
      v-model="tableDialogVisible"
      title="自定义表格样式"
      width="500px"
      @close="handleTableDialogClose">
      <el-form
        ref="tableConfigFormRef"
        :model="tableConfig"
        label-width="150px">
        <el-form-item label="表头字体大小">
          <el-input-number
            v-model="tableConfig.headerFontSize"
            :min="10"
            :max="24"
            :step="1" />
          <span style="margin-left: 10px">px</span>
        </el-form-item>
        <el-form-item label="单元格字体大小">
          <el-input-number
            v-model="tableConfig.cellFontSize"
            :min="10"
            :max="24"
            :step="1" />
          <span style="margin-left: 10px">px</span>
        </el-form-item>
        <el-form-item label="固定列表头字体大小">
          <el-input-number
            v-model="tableConfig.fixedHeaderFontSize"
            :min="10"
            :max="24"
            :step="1" />
          <span style="margin-left: 10px">px</span>
        </el-form-item>
        <el-form-item label="固定列单元格字体大小">
          <el-input-number
            v-model="tableConfig.fixedCellFontSize"
            :min="10"
            :max="24"
            :step="1" />
          <span style="margin-left: 10px">px</span>
        </el-form-item>
        <el-form-item label="表格按钮大小">
          <el-radio-group v-model="tableConfig.tableButtonSize">
            <el-radio label="large">大</el-radio>
            <el-radio label="default">默认</el-radio>
            <el-radio label="small">小</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="表头字体颜色">
          <el-color-picker v-model="tableConfig.headerTextColor" />
          <span style="margin-left: 10px; color: #909399; font-size: 12px"
            >（默认：#515a6e）</span
          >
        </el-form-item>
        <el-form-item label="表头背景颜色">
          <el-color-picker v-model="tableConfig.headerBackgroundColor" />
          <span style="margin-left: 10px; color: #909399; font-size: 12px"
            >（默认：#f8f8f9）</span
          >
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="tableDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleTableConfigSave"
          >确定</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
  import { ref, reactive, onMounted } from "vue";
  import { ElMessage } from "element-plus";
  import { Edit } from "@element-plus/icons-vue";
  import { getUserConfig, saveUserConfig } from "@/api/theme";
  import { usePageDesign } from "@/hooks/usePageDesign";

  const CONFIG_KEY = "page-design-config";

  // 使用页面设计配置 hook
  const { updateDesignConfig } = usePageDesign({ immediate: false });

  // 搜索表单数据
  const searchForm = reactive({
    customer: "",
    supplier: "",
  });

  // 表格数据
  const tableData = ref([
    { id: 1, name: "示例数据1", status: "启用", date: "2024-01-01" },
    { id: 2, name: "示例数据2", status: "禁用", date: "2024-01-02" },
    { id: 3, name: "示例数据3", status: "启用", date: "2024-01-03" },
  ]);

  // 当前配置（合并后的）
  const config = reactive({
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
  });

  // 搜索表单配置（临时）
  const searchConfig = reactive({
    labelFontSize: 14,
    labelWidth: 100,
    inputSize: "default",
    buttonSize: "default",
    showPlaceholder: true,
  });

  // 表格配置（临时）
  const tableConfig = reactive({
    headerFontSize: 14,
    cellFontSize: 14,
    fixedHeaderFontSize: 14,
    fixedCellFontSize: 14,
    tableButtonSize: "default",
    headerTextColor: "#515a6e",
    headerBackgroundColor: "#f8f8f9",
  });

  // 弹窗显示状态
  const searchDialogVisible = ref(false);
  const tableDialogVisible = ref(false);

  // 表单引用
  const searchFormRef = ref();
  const searchConfigFormRef = ref();
  const tableConfigFormRef = ref();

  // 打开搜索表单设置弹窗
  function openSearchDialog() {
    // 同步当前配置到临时配置
    searchConfig.labelFontSize = config.labelFontSize;
    searchConfig.labelWidth = config.labelWidth;
    searchConfig.inputSize = config.inputSize;
    searchConfig.buttonSize = config.buttonSize;
    searchConfig.showPlaceholder = config.showPlaceholder;
    searchDialogVisible.value = true;
  }

  // 打开表格设置弹窗
  function openTableDialog() {
    // 同步当前配置到临时配置
    tableConfig.headerFontSize = config.headerFontSize;
    tableConfig.cellFontSize = config.cellFontSize;
    tableConfig.fixedHeaderFontSize = config.fixedHeaderFontSize;
    tableConfig.fixedCellFontSize = config.fixedCellFontSize;
    tableConfig.tableButtonSize = config.tableButtonSize;
    tableConfig.headerTextColor = config.headerTextColor;
    tableConfig.headerBackgroundColor = config.headerBackgroundColor;
    tableDialogVisible.value = true;
  }

  // 保存搜索表单配置
  function handleSearchConfigSave() {
    // 更新当前配置
    config.labelFontSize = searchConfig.labelFontSize;
    config.labelWidth = searchConfig.labelWidth;
    config.inputSize = searchConfig.inputSize;
    config.buttonSize = searchConfig.buttonSize;
    config.showPlaceholder = searchConfig.showPlaceholder;

    // 更新全局设计配置（仅更新搜索表单相关的配置）
    updateDesignConfig({
      labelFontSize: config.labelFontSize,
      labelWidth: config.labelWidth,
      inputSize: config.inputSize,
      showPlaceholder: config.showPlaceholder,
    });

    searchDialogVisible.value = false;
    ElMessage.success("搜索表单样式已更新");
  }

  // 保存表格配置
  function handleTableConfigSave() {
    // 更新当前配置
    config.headerFontSize = tableConfig.headerFontSize;
    config.cellFontSize = tableConfig.cellFontSize;
    config.fixedHeaderFontSize = tableConfig.fixedHeaderFontSize;
    config.fixedCellFontSize = tableConfig.fixedCellFontSize;
    config.tableButtonSize = tableConfig.tableButtonSize;
    config.headerTextColor = tableConfig.headerTextColor;
    config.headerBackgroundColor = tableConfig.headerBackgroundColor;
    
    // 更新全局设计配置（仅更新表格相关的配置）
    updateDesignConfig({
      headerFontSize: config.headerFontSize,
      cellFontSize: config.cellFontSize,
      fixedHeaderFontSize: config.fixedHeaderFontSize,
      fixedCellFontSize: config.fixedCellFontSize,
      headerTextColor: config.headerTextColor,
      headerBackgroundColor: config.headerBackgroundColor,
    });
    
    tableDialogVisible.value = false;
    ElMessage.success("表格样式已更新");
  }

  // 关闭搜索表单弹窗
  function handleSearchDialogClose() {
    // 可以在这里重置临时配置
  }

  // 关闭表格弹窗
  function handleTableDialogClose() {
    // 可以在这里重置临时配置
  }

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

  // 重置配置
  async function handleReset() {
    try {
      // 重置所有配置为默认值
      Object.keys(defaultConfig).forEach((key) => {
        config[key] = defaultConfig[key];
      });

      // 保存重置后的配置到后端
      const configData = { ...defaultConfig };
      const valueObj = {
        data: configData,
      };
      await saveUserConfig(CONFIG_KEY, valueObj);

      // 更新全局设计配置
      updateDesignConfig(configData);

      ElMessage.success("配置已重置为默认值");
    } catch (error) {
      console.error("重置配置失败", error);
      ElMessage.error("重置配置失败");
    }
  }

  // 保存配置到后端
  async function handleSave() {
    try {
      const configData = {
        labelFontSize: config.labelFontSize,
        labelWidth: config.labelWidth,
        inputSize: config.inputSize,
        buttonSize: config.buttonSize,
        showPlaceholder: config.showPlaceholder,
        headerFontSize: config.headerFontSize,
        cellFontSize: config.cellFontSize,
        fixedHeaderFontSize: config.fixedHeaderFontSize,
        fixedCellFontSize: config.fixedCellFontSize,
        tableButtonSize: config.tableButtonSize,
        headerTextColor: config.headerTextColor,
        headerBackgroundColor: config.headerBackgroundColor,
      };
      // 参考 useColumnVisibility.js 的保存方式，将配置包装在 data 属性中
      const valueObj = {
        data: configData,
      };
      await saveUserConfig(CONFIG_KEY, valueObj);

      // 更新全局设计配置
      updateDesignConfig(configData);

      ElMessage.success("配置已保存");
    } catch (error) {
      console.error("保存配置失败", error);
      ElMessage.error("保存配置失败");
    }
  }

  // 加载配置
  async function loadConfig() {
    try {
      const response = await getUserConfig(CONFIG_KEY);
      // 参考 useColumnVisibility.js 的加载方式，从 response.data.data 中读取配置
      if (response.data) {
        try {
          // 后端返回结构：response.data.data
          const savedConfig = response.data.data;

          // 检查 savedConfig 是否为有效对象
          if (savedConfig && typeof savedConfig === "object") {
            if (savedConfig.labelFontSize !== undefined) {
              config.labelFontSize = savedConfig.labelFontSize;
            }
            if (savedConfig.labelWidth !== undefined) {
              config.labelWidth = savedConfig.labelWidth;
            }
            if (savedConfig.inputSize !== undefined) {
              config.inputSize = savedConfig.inputSize;
            }
            if (savedConfig.buttonSize !== undefined) {
              config.buttonSize = savedConfig.buttonSize;
            }
            if (savedConfig.headerFontSize !== undefined) {
              config.headerFontSize = savedConfig.headerFontSize;
            }
            if (savedConfig.cellFontSize !== undefined) {
              config.cellFontSize = savedConfig.cellFontSize;
            }
            if (savedConfig.fixedHeaderFontSize !== undefined) {
              config.fixedHeaderFontSize = savedConfig.fixedHeaderFontSize;
            }
            if (savedConfig.fixedCellFontSize !== undefined) {
              config.fixedCellFontSize = savedConfig.fixedCellFontSize;
            }
            if (savedConfig.showPlaceholder !== undefined) {
              config.showPlaceholder = savedConfig.showPlaceholder;
            }
            if (savedConfig.tableButtonSize !== undefined) {
              config.tableButtonSize = savedConfig.tableButtonSize;
            }
            if (savedConfig.headerTextColor !== undefined) {
              config.headerTextColor = savedConfig.headerTextColor;
            }
            if (savedConfig.headerBackgroundColor !== undefined) {
              config.headerBackgroundColor = savedConfig.headerBackgroundColor;
            }
          }
        } catch (e) {
          console.error("解析保存的配置失败", e);
        }
      }
    } catch (error) {
      console.error("获取配置失败", error);
    }
  }

  onMounted(async () => {
    await loadConfig();
    // 加载配置后，立即应用配置到全局
    updateDesignConfig({
      labelFontSize: config.labelFontSize,
      labelWidth: config.labelWidth,
      inputSize: config.inputSize,
      buttonSize: config.buttonSize,
      showPlaceholder: config.showPlaceholder,
      headerFontSize: config.headerFontSize,
      cellFontSize: config.cellFontSize,
      fixedHeaderFontSize: config.fixedHeaderFontSize,
      fixedCellFontSize: config.fixedCellFontSize,
      tableButtonSize: config.tableButtonSize,
      headerTextColor: config.headerTextColor,
      headerBackgroundColor: config.headerBackgroundColor,
    });
  });
</script>

<style scoped lang="scss">
  .box-card {
    margin: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .design-area {
    position: relative;
    padding: 20px;
    border: 2px dashed #dcdfe6;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      border-color: #409eff;
      background-color: #f0f9ff;

      .area-overlay {
        opacity: 1;
      }
    }
  }

  .area-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background-color: rgba(255, 255, 255, 0.9);
    opacity: 0;
    transition: opacity 0.3s;
    z-index: 10;
    border-radius: 4px;

    .edit-icon {
      font-size: 48px;
      color: #409eff;
      margin-bottom: 10px;
    }

    span {
      font-size: 16px;
      color: #409eff;
      font-weight: 500;
    }
  }

  .search-area {
    .search-form-preview {
      :deep(.el-form-item__label) {
        font-size: var(--label-font-size, 14px) !important;
      }
    }
  }

  .table-area {
    .table-preview {
      :deep(.el-table__header) {
        .normal-header {
          font-size: var(--header-font-size, 14px) !important;
        }

        .fixed-header {
          font-size: var(--fixed-header-font-size, 14px) !important;
        }
      }

      :deep(.el-table__body) {
        .normal-cell {
          font-size: var(--cell-font-size, 14px) !important;
        }

        .fixed-cell {
          font-size: var(--fixed-cell-font-size, 14px) !important;
        }
      }
      
      :deep(.el-table__header) {
        th {
          background-color: var(--header-background-color, #f8f8f9) !important;
        }
        
        .normal-header {
          color: var(--header-text-color, #515a6e) !important;
        }
        
        .fixed-header {
          color: var(--header-text-color, #515a6e) !important;
        }
      }
    }
  }
</style>
