<template>
  <div class="search-field-control">
    <!-- 控制按钮 -->
    <el-button icon="Setting" @click="dialogVisible = true">字段控制</el-button>

    <!-- 控制面板对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="搜索字段控制"
      width="500px"
      append-to-body>
      <div v-loading="loading" class="control-panel">
        <el-checkbox-group v-model="checkedFields">
          <div
            v-for="(label, field) in fieldMap"
            :key="field"
            class="field-item">
            <el-checkbox :label="field">
              {{ label }}
            </el-checkbox>
          </div>
        </el-checkbox-group>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleCancel">取 消</el-button>
          <el-button type="primary" @click="handleConfirm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
  import { ref, watch, onMounted } from "vue";
  import { ElMessage } from "element-plus";
  import { getUserConfig, saveUserConfig } from "@/api/theme";

  /**
   * 搜索字段控制组件
   * 用于控制搜索表单中哪些字段显示/隐藏
   * 使用后端 API 存储用户配置
   */

  const props = defineProps({
    // 字段映射对象，格式：{ fieldName: '中文名', ... }
    fieldMap: {
      type: Object,
      required: true,
      default: () => ({}),
    },
    // 唯一标识 key，用于后端存储
    uniqueKey: {
      type: String,
      required: true,
    },
    // 初始显示状态（可选），格式：{ fieldName: true/false, ... }
    initialVisibility: {
      type: Object,
      default: () => ({}),
    },
  });

  const emit = defineEmits(["update:visibility"]);

  // 对话框显示状态
  const dialogVisible = ref(false);

  // 加载状态
  const loading = ref(false);

  // 选中的字段（选中的表示显示，未选中的表示隐藏）
  const checkedFields = ref([]);

  // 从后端读取保存的字段显示状态
  async function loadSavedVisibility() {
    loading.value = true;
    const configKey = `search-field-visibility-${props.uniqueKey}`;

    try {
      const response = await getUserConfig(configKey);
      console.log(`loadSavedVisibility response:`, response);
      if (response.data) {
        try {
          // 后端返回结构：response.data.data
          const savedVisibility = response.data.data;

          // 检查 savedVisibility 是否为有效对象
          if (savedVisibility && typeof savedVisibility === "object") {
            // 将保存的状态转换为 checkedFields 数组
            checkedFields.value = Object.keys(savedVisibility).filter(
              (field) => savedVisibility[field] === true
            );

            // 如果有初始状态，合并初始状态
            if (
              props.initialVisibility &&
              typeof props.initialVisibility === "object" &&
              Object.keys(props.initialVisibility).length > 0
            ) {
              Object.keys(props.initialVisibility).forEach((field) => {
                if (
                  props.initialVisibility[field] &&
                  !checkedFields.value.includes(field)
                ) {
                  checkedFields.value.push(field);
                }
              });
            }

            // 确保所有字段都有默认值（如果不在保存的状态中，默认显示）
            if (props.fieldMap && typeof props.fieldMap === "object") {
              Object.keys(props.fieldMap).forEach((field) => {
                if (!(field in savedVisibility)) {
                  checkedFields.value.push(field);
                }
              });
            }
          } else {
            // savedVisibility 无效，使用默认值
            setDefaultVisibility();
          }
        } catch (e) {
          console.error("解析保存的字段显示状态失败", e);
          // 解析失败，使用默认值（所有字段都显示）
          setDefaultVisibility();
        }
      } else {
        // 没有保存的状态，使用初始状态或默认所有字段都显示
        setDefaultVisibility();
      }
    } catch (error) {
      console.error("获取字段显示状态失败", error);
      // 获取失败，使用默认值（所有字段都显示）
      setDefaultVisibility();
    } finally {
      loading.value = false;
    }
  }

  // 设置默认显示状态
  function setDefaultVisibility() {
    if (
      props.initialVisibility &&
      typeof props.initialVisibility === "object" &&
      Object.keys(props.initialVisibility).length > 0
    ) {
      checkedFields.value = Object.keys(props.initialVisibility).filter(
        (field) => props.initialVisibility[field] === true
      );
    } else if (props.fieldMap && typeof props.fieldMap === "object") {
      // 默认所有字段都显示
      checkedFields.value = Object.keys(props.fieldMap);
    } else {
      checkedFields.value = [];
    }
  }

  // 生成字段显示状态 map
  function generateVisibilityMap() {
    const visibilityMap = {};
    if (props.fieldMap && typeof props.fieldMap === "object") {
      Object.keys(props.fieldMap).forEach((field) => {
        visibilityMap[field] = checkedFields.value.includes(field);
      });
    }
    return visibilityMap;
  }

  // 保存字段显示状态到后端
  async function saveVisibility() {
    const configKey = `search-field-visibility-${props.uniqueKey}`;
    const visibilityMap = generateVisibilityMap();

    try {
      // value 对象只能有一个属性，将 visibilityMap 包装在 data 属性中
      const valueObj = {
        data: visibilityMap,
      };
      await saveUserConfig(configKey, valueObj);
    } catch (error) {
      console.error("保存字段显示状态失败", error);
      ElMessage.error("保存配置失败，请稍后重试");
      throw error;
    }
  }

  // 确认按钮
  async function handleConfirm() {
    try {
      const visibilityMap = generateVisibilityMap();
      await saveVisibility();
      emit("update:visibility", visibilityMap);
      dialogVisible.value = false;
      ElMessage.success("配置已保存");
    } catch (error) {
      // 错误已在 saveVisibility 中处理
    }
  }

  // 取消按钮
  function handleCancel() {
    // 取消时恢复之前的状态
    loadSavedVisibility();
    dialogVisible.value = false;
  }

  // 监听 fieldMap 变化，重新加载
  watch(
    () => props.fieldMap,
    () => {
      loadSavedVisibility();
    },
    { immediate: false }
  );

  // 组件挂载时加载保存的状态并触发初始 emit
  onMounted(async () => {
    await loadSavedVisibility();
    // 初始化时也触发一次 emit，让父组件知道初始状态
    const visibilityMap = generateVisibilityMap();
    emit("update:visibility", visibilityMap);
  });
</script>

<style scoped lang="scss">
  .search-field-control {
    display: inline-block;
    margin: 0 8px;
  }

  .control-panel {
    max-height: 400px;
    overflow-y: auto;
    padding: 10px 0;

    .field-item {
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      :deep(.el-checkbox) {
        width: 100%;

        .el-checkbox__label {
          font-size: 14px;
        }
      }
    }
  }

  .dialog-footer {
    text-align: right;
  }
</style>
