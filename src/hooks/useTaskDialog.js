import { ref, computed } from "vue";
import useTaskbarStore from "@/store/modules/taskbar";

/**
 * 任务弹窗 Hook
 * @param {Object} options 配置选项
 * @param {String} options.dialogId 弹窗唯一标识（必填）
 * @param {String} options.taskId 关联的任务ID（可选）
 * @param {String} options.title 弹窗标题（可选）
 * @param {Function} options.onConfirm 确定回调（可选）
 * @param {Function} options.onCancel 取消回调（可选）
 * @param {Function} options.onMinimize 最小化回调（可选）
 * @returns {Object} 返回弹窗控制对象
 */
export function useTaskDialog(options = {}) {
  const {
    dialogId,
    taskId = null,
    title: initialTitle = "提示",
    onConfirm,
    onCancel,
    onMinimize,
  } = options;

  if (!dialogId) {
    console.warn("useTaskDialog: dialogId is required");
  }

  const taskbarStore = useTaskbarStore();
  const visible = ref(false);
  const title = ref(initialTitle);

  // 打开弹窗
  const open = () => {
    visible.value = true;
    // 如果有关联任务，激活任务
    if (taskId) {
      taskbarStore.activateTask(taskId);
    }
  };

  // 关闭弹窗
  const close = () => {
    visible.value = false;
  };

  // 切换弹窗显示状态
  const toggle = () => {
    visible.value = !visible.value;
  };

  // 最小化弹窗
  const minimize = () => {
    if (onMinimize) {
      onMinimize();
    }
  };

  // 确定处理
  const handleConfirm = () => {
    if (onConfirm) {
      const result = onConfirm();
      // 如果返回 false，不关闭弹窗
      if (result !== false) {
        close();
      }
    } else {
      close();
    }
  };

  // 取消处理
  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    close();
  };

  // 更新标题
  const updateTitle = (newTitle) => {
    title.value = newTitle;
    if (dialogId) {
      taskbarStore.updateWindowTitle(dialogId, newTitle);
    }
  };

  // 检查窗口是否最小化
  const isMinimized = computed(() => {
    if (!dialogId) return false;
    const window = taskbarStore.windows.find((w) => w.id === dialogId);
    return window ? window.minimized : false;
  });

  // 恢复窗口
  const restore = () => {
    if (dialogId) {
      taskbarStore.restoreWindow(dialogId);
      visible.value = true;
    }
  };

  return {
    visible,
    title,
    open,
    close,
    toggle,
    minimize,
    handleConfirm,
    handleCancel,
    updateTitle,
    isMinimized,
    restore,
  };
}

/**
 * 创建任务弹窗（简化版）
 * @param {String} dialogId 弹窗ID
 * @param {String} taskId 任务ID
 * @param {String} title 标题
 * @returns {Object} 弹窗控制对象
 */
export function createTaskDialog(dialogId, taskId, title = "提示") {
  return useTaskDialog({
    dialogId,
    taskId,
    title,
  });
}
