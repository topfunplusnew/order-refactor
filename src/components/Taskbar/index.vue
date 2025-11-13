<template>
  <div class="taskbar-container" :class="{ 'taskbar-dark': dark }">
    <!-- 左侧区域：搜索框和应用图标 -->
    <div class="taskbar-left">
      <!-- 搜索框（可选） -->
      <div v-if="showSearch" class="search-box">
        <el-icon class="search-icon"><Search /></el-icon>
        <span class="search-text">搜索</span>
      </div>

      <!-- 应用图标列表 -->
      <div class="app-icons">
        <div
          v-for="(app, index) in taskbarStore.getAllTasks"
          :key="app.id"
          class="app-item"
          :class="{ active: app.active, pinned: app.pinned }"
          @click="handleAppClick(app, index)">
          <div class="app-icon-wrapper">
            <el-icon v-if="app.icon" :size="18">
              <component :is="getIconComponent(app.icon)" />
            </el-icon>
            <img
              v-else-if="app.image"
              :src="app.image"
              :alt="app.name"
              class="app-image" />
            <div v-else class="app-placeholder">{{ app.name.charAt(0) }}</div>

            <!-- 活动指示器 -->
            <div v-if="app.active" class="active-indicator"></div>

            <!-- 通知徽章 -->
            <div v-if="app.badge" class="app-badge">{{ app.badge }}</div>
          </div>
          <span class="app-name">{{ app.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
  import { Search } from "@element-plus/icons-vue";
  import * as ElementPlusIconsVue from "@element-plus/icons-vue";
  import useTaskbarStore from "@/store/modules/taskbar";
  import { useRouter } from "vue-router";
  import { nextTick } from "vue";

  const router = useRouter();

  const props = defineProps({
    // 是否深色主题
    dark: {
      type: Boolean,
      default: false,
    },
    // 是否显示搜索框
    showSearch: {
      type: Boolean,
      default: true,
    },
  });

  const emit = defineEmits(["app-click"]);

  // 使用任务栏 store
  const taskbarStore = useTaskbarStore();

  // 处理应用点击
  const handleAppClick = (app, index) => {
    // 检查是否有关联的窗口
    const window = taskbarStore.getWindowByTaskId(app.id);
    if (window && window.minimized) {
      // 如果窗口已最小化，恢复窗口
      taskbarStore.restoreWindow(window.id);
    } else if (!window) {
      // 如果窗口不存在（可能是组件已卸载），尝试通过路由或事件恢复
      if (app.routePath) {
        // 如果有路由信息，导航到对应路由
        router.push(app.routePath).then(() => {
          // 导航后，触发打开弹窗的事件
          if (app.openEvent) {
            nextTick(() => {
              // 触发自定义事件，让页面监听并打开弹窗
              window.dispatchEvent(new CustomEvent(app.openEvent, { detail: { taskId: app.id } }));
            });
          }
        });
      } else if (app.openEvent) {
        // 如果有打开事件，直接触发
        window.dispatchEvent(new CustomEvent(app.openEvent, { detail: { taskId: app.id } }));
      }
      // 激活任务
      taskbarStore.activateTask(app.id);
    } else {
      // 切换任务激活状态
      taskbarStore.toggleTaskActive(app.id);
    }
    emit("app-click", app, index);
  };

  // 获取图标组件
  const getIconComponent = (iconName) => {
    return ElementPlusIconsVue[iconName] || ElementPlusIconsVue["Document"];
  };
</script>

<style lang="scss" scoped>
  .taskbar-container {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: 48px;
    background: rgba(30, 30, 30, 0.95);
    backdrop-filter: blur(20px);
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    padding: 0 8px;
    z-index: 9999;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.2);

    &.taskbar-dark {
      background: rgba(20, 20, 20, 0.95);
    }
  }

  .taskbar-left {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: 1;
    height: 100%;
  }

  .search-box {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    height: 32px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 4px;
    color: rgba(255, 255, 255, 0.7);
    cursor: pointer;
    transition: all 0.2s;
    min-width: 200px;

    &:hover {
      background: rgba(255, 255, 255, 0.15);
      color: rgba(255, 255, 255, 0.9);
    }

    .search-icon {
      font-size: 16px;
    }

    .search-text {
      font-size: 13px;
      user-select: none;
    }
  }

  .app-icons {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: 8px;
    height: 100%;
    overflow-x: auto;
    overflow-y: hidden;

    &::-webkit-scrollbar {
      display: none;
    }
    -ms-overflow-style: none;
    scrollbar-width: none;
  }

  .app-item {
    position: relative;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    height: 36px;
    min-width: fit-content;
    color: #ffffff;
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.2s;
    white-space: nowrap;

    &:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }

    &.active {
      background-color: rgba(255, 255, 255, 0.15);

      &::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: #0078d4;
      }
    }

    .app-icon-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .app-image {
      width: 20px;
      height: 20px;
      object-fit: contain;
    }

    .app-placeholder {
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 4px;
      font-size: 11px;
      font-weight: 500;
    }

    .app-name {
      font-size: 13px;
      line-height: 1;
      user-select: none;
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .active-indicator {
      position: absolute;
      bottom: -2px;
      left: 50%;
      transform: translateX(-50%);
      width: 4px;
      height: 4px;
      background: #ffffff;
      border-radius: 50%;
    }

    .app-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      min-width: 16px;
      height: 16px;
      padding: 0 4px;
      background: #e81123;
      color: #ffffff;
      border-radius: 8px;
      font-size: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 500;
    }
  }
</style>
