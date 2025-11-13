<template>
  <div>
    <div class="file-container">
      <div class="delete">
        <el-button
          type="danger"
          size="small"
          circle
          round
          @click="handleDeleteFile">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
      <div class="file-icon">
        <component :is="currentIcon" v-if="currentIcon"></component>
        <div class="file-name" @click="handleCheckFile">{{ _fileName }}...</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent } from "vue";
import { ElButton, ElIcon } from "element-plus";
import { Close } from "@element-plus/icons-vue";

// 动态引入图标组件
const ExcelIcon = defineAsyncComponent(() =>
  import("@/views/dashboard/components/icons/ExcelIcon.vue")
);
const WordIcon = defineAsyncComponent(() =>
  import("@/views/dashboard/components/icons/WordIcon.vue")
);
const ImgIcon = defineAsyncComponent(() =>
  import("@/views/dashboard/components/icons/ImgIcon.vue")
);
const FileIcon = defineAsyncComponent(() =>
  import("@/views/dashboard/components/icons/FileIcon.vue")
);
const PowerIcon = defineAsyncComponent(() =>
  import("@/views/dashboard/components/icons/PowerIcon.vue")
);
const TextIcon = defineAsyncComponent(() =>
  import("@/views/dashboard/components/icons/TextIcon.vue")
);

const props = defineProps({
  // 完整的文件对象
  fileItem: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["handleFile"]);

// 计算属性
const _fileName = computed(() => {
  return props.fileItem?.fileName || "无名称";
});

const _filePath = computed(() => {
  return props.fileItem?.filePath || "";
});

const currentIcon = computed(() => {
  // 提取文件后缀
  const fileExt = _fileName.value
    .slice(_fileName.value.lastIndexOf("."))
    .toLowerCase();

  // 图片文件类型
  const imageTypes = [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".svg", ".webp"];

  // 文件后缀与组件的映射关系
  const iconMap = {
    ".doc": WordIcon,
    ".docx": WordIcon,
    ".xls": ExcelIcon,
    ".xlsx": ExcelIcon,
    ".pdf": PowerIcon,
    ".txt": TextIcon,
  };

  // 如果是图片类型，使用图片图标
  if (imageTypes.includes(fileExt)) {
    return ImgIcon;
  }

  // 根据后缀查找对应组件，如果没有匹配则使用默认文件图标
  return iconMap[fileExt] || FileIcon;
});

// 方法
// 点击某一个文件
function handleCheckFile() {
  if (_filePath.value) {
    window.open(import.meta.env.VITE_APP_BASE_API + _filePath.value);
  }
}

// 点击删除文件
function handleDeleteFile() {
  // 传递完整的文件对象给父组件
  emit("handleFile", props.fileItem);
}
</script>

<style scoped lang="scss">
.file-container {
  position: relative;
  margin: 4px 4px;
  width: 98px;
  height: 98px;
  background-color: #f7f2f8;
  border-radius: 15px;
  display: flex;
  justify-content: center;
  flex-direction: column;
  box-shadow: 0px 0px 5px 0px rgba(0, 0, 0, 0.25);
  text-align: center;

  &:hover {
    cursor: pointer;
    background-color: #e6e6e6;
    transition: all 0.7s ease-in-out;
    box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.45);
  }

  .file-icon {
    font-size: 27px;
    color: #171717;
  }

  .file-name {
    text-align: center;
    font-weight: bold;
    font-size: 14px;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
  }

  .file-name:hover {
    transition: all 0.3s ease-in-out;
    color: #c31212;
  }

  .delete {
    position: absolute;
    right: 5px;
    top: 5px;
  }
}
</style>

