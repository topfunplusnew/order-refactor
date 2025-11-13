<template>
  <div>
    <router-view />
    <!-- <task-bar /> -->
  </div>
</template>

<script setup>
  import { onMounted, nextTick } from "vue";
  import useSettingsStore from "@/store/modules/settings";
  import { handleThemeStyle } from "@/utils/theme";
  import { usePageDesign } from "@/hooks/usePageDesign";
  import TaskBar from "@/components/Taskbar/index.vue";
  // 加载页面设计配置
  usePageDesign({ immediate: true });

  onMounted(() => {
    nextTick(() => {
      // 初始化主题样式
      handleThemeStyle(useSettingsStore().theme);
    });
  });
</script>
