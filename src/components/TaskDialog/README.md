# TaskDialog 任务弹窗组件

基于 Element Plus 二次封装的弹窗组件，支持与任务栏联动、最小化功能。

## 功能特性

- ✅ 基于 Element Plus Dialog 二次封装
- ✅ 支持最小化功能（带动画效果）
- ✅ 与任务栏联动
- ✅ 自定义标题、内容、底部按钮
- ✅ 支持确定/取消回调
- ✅ 提供便捷的 Hook API

## 基础用法

### 方式一：使用组件

```vue
<template>
  <div>
    <el-button @click="dialogVisible = true">打开弹窗</el-button>
    
    <TaskDialog
      v-model="dialogVisible"
      dialog-id="my-dialog-1"
      task-id="task-1"
      title="我的弹窗"
      @confirm="handleConfirm"
      @cancel="handleCancel">
      <p>这是弹窗内容</p>
    </TaskDialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TaskDialog from '@/components/TaskDialog'

const dialogVisible = ref(false)

const handleConfirm = () => {
  console.log('确定')
}

const handleCancel = () => {
  console.log('取消')
}
</script>
```

### 方式二：使用 Hook（推荐）

```vue
<template>
  <div>
    <el-button @click="dialog.open()">打开弹窗</el-button>
    
    <TaskDialog
      v-model="dialog.visible.value"
      :dialog-id="dialogId"
      :task-id="taskId"
      :title="dialog.title.value"
      @confirm="dialog.handleConfirm"
      @cancel="dialog.handleCancel">
      <p>这是弹窗内容</p>
    </TaskDialog>
  </div>
</template>

<script setup>
import { useTaskDialog } from '@/hooks/useTaskDialog'

const dialogId = 'my-dialog-1'
const taskId = 'task-1'

const dialog = useTaskDialog({
  dialogId,
  taskId,
  title: '我的弹窗',
  onConfirm: () => {
    console.log('确定')
    // 返回 false 可以阻止关闭
    // return false
  },
  onCancel: () => {
    console.log('取消')
  },
  onMinimize: () => {
    console.log('最小化')
  }
})
</script>
```

## API

### TaskDialog Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| dialog-id | 弹窗唯一标识（必填） | String | - |
| task-id | 关联的任务ID（用于任务栏联动） | String | null |
| model-value / v-model | 是否显示弹窗 | Boolean | false |
| title | 弹窗标题 | String | '提示' |
| width | 弹窗宽度 | String / Number | '50%' |
| close-on-click-modal | 点击遮罩层是否关闭 | Boolean | true |
| close-on-press-escape | 按 ESC 是否关闭 | Boolean | true |
| destroy-on-close | 关闭时是否销毁内容 | Boolean | false |
| show-footer | 是否显示底部 | Boolean | true |
| show-cancel | 是否显示取消按钮 | Boolean | true |
| show-confirm | 是否显示确定按钮 | Boolean | true |
| cancel-text | 取消按钮文字 | String | '取消' |
| confirm-text | 确定按钮文字 | String | '确定' |

### TaskDialog Events

| 事件名 | 说明 | 参数 |
|--------|------|------|
| update:modelValue | 弹窗显示状态变化 | (visible: Boolean) |
| open | 弹窗打开时触发 | - |
| close | 弹窗关闭时触发 | - |
| opened | 弹窗打开动画结束后触发 | - |
| closed | 弹窗关闭动画结束后触发 | - |
| confirm | 点击确定按钮时触发 | - |
| cancel | 点击取消按钮时触发 | - |
| minimize | 点击最小化按钮时触发 | - |

### TaskDialog Slots

| 插槽名 | 说明 |
|--------|------|
| default | 弹窗内容 |
| footer | 自定义底部内容 |

### useTaskDialog Hook

```javascript
const dialog = useTaskDialog({
  dialogId: 'dialog-1',        // 必填：弹窗ID
  taskId: 'task-1',             // 可选：任务ID
  title: '标题',                 // 可选：标题
  onConfirm: () => {},          // 可选：确定回调
  onCancel: () => {},          // 可选：取消回调
  onMinimize: () => {},        // 可选：最小化回调
})

// 返回对象
{
  visible: Ref<Boolean>,       // 显示状态
  title: Ref<String>,           // 标题
  open: Function,              // 打开弹窗
  close: Function,             // 关闭弹窗
  toggle: Function,            // 切换显示状态
  minimize: Function,          // 最小化弹窗
  handleConfirm: Function,     // 确定处理
  handleCancel: Function,      // 取消处理
  updateTitle: Function,       // 更新标题
  isMinimized: Computed,       // 是否最小化
  restore: Function,           // 恢复窗口
}
```

## 完整示例

```vue
<template>
  <div>
    <el-button @click="openDialog">打开弹窗</el-button>
    
    <TaskDialog
      v-model="dialog.visible.value"
      :dialog-id="dialogId"
      :task-id="taskId"
      :title="dialog.title.value"
      width="600px"
      @confirm="dialog.handleConfirm"
      @cancel="dialog.handleCancel"
      @minimize="dialog.minimize">
      <el-form :model="form" label-width="100px">
        <el-form-item label="姓名">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="年龄">
          <el-input-number v-model="form.age" />
        </el-form-item>
      </el-form>
    </TaskDialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TaskDialog from '@/components/TaskDialog'
import { useTaskDialog } from '@/hooks/useTaskDialog'

const dialogId = 'user-form-dialog'
const taskId = 'user-form-task'

const form = ref({
  name: '',
  age: 0
})

const dialog = useTaskDialog({
  dialogId,
  taskId,
  title: '用户信息',
  onConfirm: () => {
    console.log('提交表单', form.value)
    // 可以在这里做表单验证
    // if (!form.value.name) {
    //   return false // 返回 false 阻止关闭
    // }
  },
  onCancel: () => {
    console.log('取消')
  }
})

const openDialog = () => {
  dialog.open()
}
</script>
```

## 与任务栏联动

当弹窗最小化后：
1. 弹窗会从任务栏中显示对应的任务项
2. 任务的标题会自动更新为弹窗的标题
3. 点击任务栏中的任务，可以恢复弹窗
4. 任务会显示激活状态

## 注意事项

1. `dialog-id` 必须是唯一的，用于标识不同的弹窗
2. `task-id` 如果提供，需要先在 taskbar store 中注册对应的任务
3. 最小化动画持续 300ms
4. 弹窗关闭时会自动注销窗口信息
