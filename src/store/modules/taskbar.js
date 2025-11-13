import { defineStore } from "pinia";

const useTaskbarStore = defineStore("taskbar", {
  state: () => ({
    // 窗口列表（用于管理弹窗）
    windows: [],
    // 任务列表
    tasks: [],
  }),
  getters: {
    // 获取所有任务
    getAllTasks: (state) => state.tasks,
    // 获取固定的任务
    getPinnedTasks: (state) => state.tasks.filter((task) => task.pinned),
    // 获取活动的任务
    getActiveTasks: (state) => state.tasks.filter((task) => task.active),
    // 根据ID获取任务
    getTaskById: (state) => (id) => {
      return state.tasks.find((task) => task.id === id);
    },
  },
  actions: {
    // 添加任务
    addTask(task) {
      // 检查是否已存在
      const exists = this.tasks.find((t) => t.id === task.id);
      if (!exists) {
        this.tasks.push({
          id: task.id || Date.now().toString(),
          name: task.name || "未命名",
          icon: task.icon || null,
          active: task.active || false,
          pinned: task.pinned || false,
          badge: task.badge || null,
          image: task.image || null,
          routePath: task.routePath || null, // 关联的路由路径
          openEvent: task.openEvent || null, // 打开弹窗的事件名称
        });
      } else {
        // 如果任务已存在，更新任务信息（保留原有信息）
        const index = this.tasks.findIndex((t) => t.id === task.id);
        if (index > -1) {
          this.tasks[index] = {
            ...this.tasks[index],
            ...task,
            // 保留原有的 routePath 和 openEvent，除非新任务明确提供了
            routePath:
              task.routePath !== undefined
                ? task.routePath
                : this.tasks[index].routePath,
            openEvent:
              task.openEvent !== undefined
                ? task.openEvent
                : this.tasks[index].openEvent,
          };
        }
      }
    },
    // 移除任务
    removeTask(taskId) {
      const index = this.tasks.findIndex((task) => task.id === taskId);
      if (index > -1) {
        this.tasks.splice(index, 1);
      }
    },
    // 激活任务
    activateTask(taskId) {
      // 先取消所有任务的激活状态
      this.tasks.forEach((task) => {
        task.active = task.id === taskId;
      });
    },
    // 取消激活任务
    deactivateTask(taskId) {
      const task = this.tasks.find((t) => t.id === taskId);
      if (task) {
        task.active = false;
      }
    },
    // 切换任务激活状态
    toggleTaskActive(taskId) {
      const task = this.tasks.find((t) => t.id === taskId);
      if (task) {
        if (task.active) {
          this.deactivateTask(taskId);
        } else {
          this.activateTask(taskId);
        }
      }
    },
    // 固定任务
    pinTask(taskId) {
      const task = this.tasks.find((t) => t.id === taskId);
      if (task) {
        task.pinned = true;
      }
    },
    // 取消固定任务
    unpinTask(taskId) {
      const task = this.tasks.find((t) => t.id === taskId);
      if (task) {
        task.pinned = false;
      }
    },
    // 切换固定状态
    togglePinTask(taskId) {
      const task = this.tasks.find((t) => t.id === taskId);
      if (task) {
        task.pinned = !task.pinned;
      }
    },
    // 设置任务徽章
    setTaskBadge(taskId, badge) {
      const task = this.tasks.find((t) => t.id === taskId);
      if (task) {
        task.badge = badge;
      }
    },
    // 清除任务徽章
    clearTaskBadge(taskId) {
      const task = this.tasks.find((t) => t.id === taskId);
      if (task) {
        task.badge = null;
      }
    },
    // 更新任务信息
    updateTask(taskId, updates) {
      const task = this.tasks.find((t) => t.id === taskId);
      if (task) {
        Object.assign(task, updates);
      }
    },
    // 清空所有任务
    clearAllTasks() {
      this.tasks = [];
    },
    // 重置任务列表
    resetTasks(tasks) {
      this.tasks = tasks || [];
    },
    // ========== 窗口管理 ==========
    // 注册窗口
    registerWindow(windowInfo) {
      const exists = this.windows.find((w) => w.id === windowInfo.id);
      if (!exists) {
        this.windows.push({
          id: windowInfo.id,
          taskId: windowInfo.taskId,
          title: windowInfo.title,
          minimized: false,
          visible: true,
          restoreCallback: null,
        });
      }
    },
    // 注销窗口
    unregisterWindow(windowId) {
      const index = this.windows.findIndex((w) => w.id === windowId);
      if (index > -1) {
        this.windows.splice(index, 1);
      }
    },
    // 最小化窗口
    minimizeWindow(windowId) {
      const window = this.windows.find((w) => w.id === windowId);
      if (window) {
        window.minimized = true;
        window.visible = false;
        // 如果有关联任务，激活任务
        if (window.taskId) {
          this.activateTask(window.taskId);
        }
      }
    },
    // 恢复窗口
    restoreWindow(windowId) {
      const window = this.windows.find((w) => w.id === windowId);
      if (window) {
        window.minimized = false;
        window.visible = true;
        if (window.restoreCallback) {
          window.restoreCallback();
        }
        // 如果有关联任务，激活任务
        if (window.taskId) {
          this.activateTask(window.taskId);
        }
      }
    },
    // 更新窗口标题
    updateWindowTitle(windowId, title) {
      const window = this.windows.find((w) => w.id === windowId);
      if (window) {
        window.title = title;
        // 同步更新任务名称
        if (window.taskId) {
          const task = this.tasks.find((t) => t.id === window.taskId);
          if (task) {
            task.name = title;
          }
        }
      }
    },
    // 根据任务ID获取窗口
    getWindowByTaskId(taskId) {
      return this.windows.find((w) => w.taskId === taskId);
    },
  },
});

export default useTaskbarStore;
