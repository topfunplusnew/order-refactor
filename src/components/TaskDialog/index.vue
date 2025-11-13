<template>
  <teleport to="body">
    <transition name="dialog-fade">
      <el-dialog
        v-if="dialogVisible"
        v-model="dialogVisible"
        :title="title"
        :width="width"
        :close-on-click-modal="closeOnClickModal"
        :close-on-press-escape="closeOnPressEscape"
        :show-close="false"
        :append-to-body="true"
        :destroy-on-close="destroyOnClose"
        :before-close="handleBeforeClose"
        :class="['task-dialog', { 'is-minimizing': isMinimizing }]"
        @open="handleOpen"
        @close="handleClose"
        @opened="handleOpened"
        @closed="handleClosed">
        <!-- 自定义标题栏 -->
        <template #header="{ titleId, titleClass }">
          <div class="task-dialog-header">
            <span :id="titleId" :class="titleClass">{{ title }}</span>
            <div class="dialog-actions">
              <el-button
                text
                circle
                class="minimize-btn"
                @click="handleMinimize"
                title="最小化">
                <el-icon><Minus /></el-icon>
              </el-button>
              <el-button
                text
                circle
                class="close-btn"
                @click="handleClose"
                title="关闭">
                <el-icon><Close /></el-icon>
              </el-button>
            </div>
          </div>
        </template>

        <!-- 内容插槽 -->
        <slot></slot>

        <!-- 自定义底部 -->
        <template v-if="showFooter" #footer>
          <slot name="footer">
            <div class="dialog-footer">
              <el-button v-if="showCancel" @click="handleCancel">
                {{ cancelText }}
              </el-button>
              <el-button
                v-if="showConfirm"
                type="primary"
                @click="handleConfirm">
                {{ confirmText }}
              </el-button>
            </div>
          </slot>
        </template>
      </el-dialog>
    </transition>
  </teleport>
</template>

<script setup>
  import { ref, computed, watch, onMounted, onUnmounted, nextTick } from "vue";
  import { Minus, Close } from "@element-plus/icons-vue";
  import useTaskbarStore from "@/store/modules/taskbar";

  const props = defineProps({
    // 弹窗唯一标识
    dialogId: {
      type: String,
      required: true,
    },
    // 关联的任务ID（用于任务栏联动）
    taskId: {
      type: String,
      default: null,
    },
    // 弹窗标题
    title: {
      type: String,
      default: "提示",
    },
    // 是否显示
    modelValue: {
      type: Boolean,
      default: false,
    },
    // 弹窗宽度
    width: {
      type: [String, Number],
      default: "50%",
    },
    // 点击遮罩层是否关闭
    closeOnClickModal: {
      type: Boolean,
      default: true,
    },
    // 按 ESC 是否关闭
    closeOnPressEscape: {
      type: Boolean,
      default: true,
    },
    // 关闭时是否销毁内容
    destroyOnClose: {
      type: Boolean,
      default: false,
    },
    // 是否显示底部
    showFooter: {
      type: Boolean,
      default: true,
    },
    // 是否显示取消按钮
    showCancel: {
      type: Boolean,
      default: true,
    },
    // 是否显示确定按钮
    showConfirm: {
      type: Boolean,
      default: true,
    },
    // 取消按钮文字
    cancelText: {
      type: String,
      default: "取消",
    },
    // 确定按钮文字
    confirmText: {
      type: String,
      default: "确定",
    },
    // 关联的路由路径（用于跨路由恢复）
    routePath: {
      type: String,
      default: null,
    },
    // 打开弹窗的事件名称（用于跨路由恢复）
    openEvent: {
      type: String,
      default: null,
    },
  });

  const emit = defineEmits([
    "update:modelValue",
    "open",
    "close",
    "opened",
    "closed",
    "confirm",
    "cancel",
    "minimize",
  ]);

  const taskbarStore = useTaskbarStore();
  const dialogVisible = ref(false);
  const isMinimizing = ref(false);

  // 是否用户主动关闭（用于区分最小化和用户关闭）
  const isUserClosed = ref(false);

  // 清理任务的函数（需要在 watch 之前定义）
  const cleanupTask = (
    skipTaskRemoval = false,
    skipWindowUnregister = false
  ) => {
    // skipWindowUnregister 为 true 时跳过窗口注销（用于最小化场景）
    if (!skipWindowUnregister) {
      // 注销窗口
      taskbarStore.unregisterWindow(props.dialogId);
    }
    // 如果有关联任务，检查任务是否被固定，如果未固定则删除
    // skipTaskRemoval 为 true 时跳过任务删除（用于最小化场景）
    // 只有在用户主动关闭时才删除任务，最小化时保留任务
    if (props.taskId && !skipTaskRemoval && isUserClosed.value) {
      const task = taskbarStore.getTaskById(props.taskId);
      // 只删除未固定的任务（pinned: false），固定的任务保留
      if (task && !task.pinned) {
        taskbarStore.removeTask(props.taskId);
      }
    }
  };

  // 是否正在最小化（用于区分最小化和关闭）
  const isMinimizingFlag = ref(false);

  // 监听 modelValue 变化
  watch(
    () => props.modelValue,
    (val) => {
      dialogVisible.value = val;
      if (val) {
        // 如果有关联任务，确保任务存在
        if (props.taskId) {
          const existingTask = taskbarStore.getTaskById(props.taskId);
          if (!existingTask) {
            // 如果任务不存在，创建任务（包含路由信息）
            taskbarStore.addTask({
              id: props.taskId,
              name: props.title,
              icon: null,
              active: false,
              pinned: false,
              routePath: props.routePath,
              openEvent: props.openEvent,
            });
          } else {
            // 如果任务已存在，更新任务名称和路由信息
            taskbarStore.updateTask(props.taskId, {
              name: props.title,
              routePath: props.routePath || existingTask.routePath,
              openEvent: props.openEvent || existingTask.openEvent,
            });
          }
        }
        // 注册窗口
        taskbarStore.registerWindow({
          id: props.dialogId,
          taskId: props.taskId,
          title: props.title,
        });
        // 设置恢复回调
        nextTick(() => {
          const window = taskbarStore.windows.find(
            (w) => w.id === props.dialogId
          );
          if (window) {
            window.restoreCallback = () => {
              dialogVisible.value = true;
              emit("update:modelValue", true);
            };
          }
        });
        // 重置标志
        isMinimizingFlag.value = false;
        isUserClosed.value = false;
      } else {
        // 当 modelValue 变为 false 时
        // 如果是最小化，不删除任务也不注销窗口；如果是用户关闭，删除任务并注销窗口
        // 如果是组件卸载（路由切换），只注销窗口，不删除任务
        if (isMinimizingFlag.value) {
          // 最小化：不删除任务，不注销窗口
          cleanupTask(true, true);
        } else if (isUserClosed.value) {
          // 用户主动关闭：删除任务，注销窗口
          cleanupTask(false, false);
        } else {
          // 其他情况（如组件卸载）：只注销窗口，保留任务
          taskbarStore.unregisterWindow(props.dialogId);
        }
        // 重置标志
        isMinimizingFlag.value = false;
        isUserClosed.value = false;
      }
    },
    { immediate: true }
  );

  // 监听窗口状态变化（用于从任务栏恢复窗口）
  watch(
    () => {
      const window = taskbarStore.windows.find((w) => w.id === props.dialogId);
      return window
        ? { visible: window.visible, minimized: window.minimized }
        : null;
    },
    (windowState) => {
      if (windowState) {
        // 如果窗口从最小化状态恢复，且当前弹窗不可见
        if (
          windowState.visible &&
          !windowState.minimized &&
          !dialogVisible.value
        ) {
          dialogVisible.value = true;
          emit("update:modelValue", true);
        }
        // 如果窗口被最小化，且当前弹窗可见
        else if (
          !windowState.visible &&
          windowState.minimized &&
          dialogVisible.value
        ) {
          dialogVisible.value = false;
          emit("update:modelValue", false);
        }
      }
    }
  );

  // 监听标题变化
  watch(
    () => props.title,
    (newTitle) => {
      taskbarStore.updateWindowTitle(props.dialogId, newTitle);
    }
  );

  // 处理打开
  const handleOpen = () => {
    emit("open");
  };

  // 处理关闭
  const handleClose = () => {
    isUserClosed.value = true; // 标记为用户主动关闭
    dialogVisible.value = false;
    emit("update:modelValue", false);
    emit("close");
    // 清理任务（注销窗口和删除任务栏任务）
    cleanupTask();
  };

  // 处理打开后
  const handleOpened = () => {
    emit("opened");
  };

  // 处理关闭后
  const handleClosed = () => {
    emit("closed");
  };

  // 处理关闭前
  const handleBeforeClose = (done) => {
    handleClose();
    done();
  };

  // 处理最小化
  const handleMinimize = async () => {
    isMinimizing.value = true;
    isMinimizingFlag.value = true; // 设置最小化标志
    emit("minimize");

    // 确保任务存在（最小化时任务必须存在才能在任务栏显示）
    if (props.taskId) {
      const existingTask = taskbarStore.getTaskById(props.taskId);
      if (!existingTask) {
        // 如果任务不存在，创建任务（包含路由信息）
        taskbarStore.addTask({
          id: props.taskId,
          name: props.title,
          icon: null,
          active: false,
          pinned: false,
          minimized: true, // 保存最小化状态
          routePath: props.routePath,
          openEvent: props.openEvent,
        });
      } else {
        // 如果任务已存在，更新任务名称和最小化状态
        taskbarStore.updateTask(props.taskId, {
          name: props.title,
          minimized: true, // 保存最小化状态
          routePath: props.routePath || existingTask.routePath,
          openEvent: props.openEvent || existingTask.openEvent,
        });
      }
    }

    // 确保恢复回调已设置（最小化后需要能够恢复）
    const window = taskbarStore.windows.find((w) => w.id === props.dialogId);
    if (window) {
      window.restoreCallback = () => {
        dialogVisible.value = true;
        emit("update:modelValue", true);
      };
    }

    // 等待动画完成
    await nextTick();
    setTimeout(() => {
      taskbarStore.minimizeWindow(props.dialogId);
      dialogVisible.value = false;
      emit("update:modelValue", false);
      isMinimizing.value = false;
    }, 300);
  };

  // 处理确定
  const handleConfirm = () => {
    emit("confirm");
  };

  // 处理取消
  const handleCancel = () => {
    emit("cancel");
    handleClose();
  };

  // 组件挂载时，检查是否需要重新注册窗口（路由切换回来时）
  onMounted(() => {
    // 如果有关联任务，检查任务是否存在
    if (props.taskId) {
      const task = taskbarStore.getTaskById(props.taskId);
      if (task) {
        // 任务存在，检查窗口是否已注册
        const existingWindow = taskbarStore.windows.find(
          (w) => w.id === props.dialogId
        );
        if (!existingWindow) {
          // 窗口未注册，重新注册窗口
          taskbarStore.registerWindow({
            id: props.dialogId,
            taskId: props.taskId,
            title: props.title,
          });
          // 设置恢复回调
          nextTick(() => {
            const window = taskbarStore.windows.find(
              (w) => w.id === props.dialogId
            );
            if (window) {
              window.restoreCallback = () => {
                dialogVisible.value = true;
                emit("update:modelValue", true);
              };
              // 如果任务中保存了最小化状态，恢复这个状态
              if (task.minimized) {
                window.minimized = true;
                window.visible = false;
              }
            }
          });
        } else {
          // 窗口已存在，确保恢复回调已设置
          existingWindow.restoreCallback = () => {
            dialogVisible.value = true;
            emit("update:modelValue", true);
          };
        }
      }
    }
  });

  // 组件卸载时清理（路由切换时）
  onUnmounted(() => {
    // 组件卸载时，只注销窗口，保留任务（任务应该持久化）
    taskbarStore.unregisterWindow(props.dialogId);
    // 不删除任务，让任务在任务栏中保持存在
  });
</script>

<style lang="scss" scoped>
  .task-dialog {
    :deep(.el-dialog) {
      margin: 0;
      border-radius: 8px;
      overflow: hidden;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    :deep(.el-dialog__header) {
      padding: 0;
      margin: 0;
    }

    :deep(.el-dialog__body) {
      padding: 20px;
    }

    &.is-minimizing {
      :deep(.el-dialog) {
        transform: scale(0.8);
        opacity: 0;
      }
    }
  }

  .task-dialog-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    background: #fff;
    border-bottom: 1px solid #e4e7ed;

    span {
      font-size: 16px;
      font-weight: 500;
      color: #303133;
    }

    .dialog-actions {
      display: flex;
      align-items: center;
      gap: 4px;

      .minimize-btn,
      .close-btn {
        width: 32px;
        height: 32px;
        padding: 0;
        color: #909399;
        transition: all 0.2s;

        &:hover {
          color: #303133;
          background-color: #f5f7fa;
        }
      }

      .close-btn:hover {
        color: #fff;
        background-color: #f56c6c;
      }
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  }

  // 淡入淡出动画
  .dialog-fade-enter-active {
    transition: opacity 0.3s ease;
  }

  .dialog-fade-leave-active {
    transition: opacity 0.3s ease;
  }

  .dialog-fade-enter-from,
  .dialog-fade-leave-to {
    opacity: 0;
  }
</style>
