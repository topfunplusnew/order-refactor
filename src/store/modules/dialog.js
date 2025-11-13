import { defineStore } from 'pinia'

const useDialogStore = defineStore('dialog', {
  state: () => ({
    // 最小化的弹窗列表
    minimizedDialogs: []
  }),
  actions: {
    // 添加最小化弹窗
    addMinimizedDialog(dialogInfo) {
      const exists = this.minimizedDialogs.find(item => item.id === dialogInfo.id)
      if (!exists) {
        this.minimizedDialogs.push(dialogInfo)
      }
    },
    // 移除最小化弹窗
    removeMinimizedDialog(dialogId) {
      const index = this.minimizedDialogs.findIndex(item => item.id === dialogId)
      if (index > -1) {
        this.minimizedDialogs.splice(index, 1)
      }
    },
    // 恢复弹窗
    restoreDialog(dialogId) {
      const dialog = this.minimizedDialogs.find(item => item.id === dialogId)
      if (dialog && dialog.restoreCallback) {
        dialog.restoreCallback()
        this.removeMinimizedDialog(dialogId)
      }
    },
    // 清除所有最小化弹窗
    clearAll() {
      this.minimizedDialogs = []
    }
  }
})

export default useDialogStore

