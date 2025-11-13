import { ref, isRef } from 'vue'
import { ElMessage } from 'element-plus'

/**
 * SearchOption 组件通用 Composable
 * 用于处理 SearchOption 组件的通用逻辑
 * 
 * @param {Object} options - 配置选项
 * @param {Function} options.onCommit - 确认回调函数，接收选中的行数据。如果返回 false，则不显示成功提示
 * @param {Object} options.formData - 需要填充的表单数据对象（可选）
 * @param {Object} options.fieldMapping - 字段映射关系（可选），用于将搜索结果字段映射到表单字段
 * @param {String} options.successMessage - 成功提示信息（默认：'已选择信息'）
 * @param {Boolean} options.autoFill - 是否自动填充表单（默认：true，当提供了 formData 和 fieldMapping 时）
 * @returns {Object} 返回 queryName、handleUpdateQueryName、handleCommitBack、fillFormFields
 * 
 * @example
 * // 方式1：完全自定义逻辑
 * const { queryName, handleUpdateQueryName, handleCommitBack } = useSearchOption({
 *   onCommit: (row) => {
 *     // 可以进行各种判断和处理
 *     if (row.status === 'disabled') {
 *       ElMessage.warning('该银行卡已禁用')
 *       return false // 返回 false 不显示默认成功提示
 *     }
 *     // 自定义填充逻辑
 *     form.value.name = row.name
 *     form.value.code = row.code
 *     return true // 返回 true 显示默认成功提示
 *   },
 *   successMessage: '已选择信息'
 * })
 * 
 * @example
 * // 方式2：自动填充 + 自定义逻辑
 * const { queryName, handleUpdateQueryName, handleCommitBack, fillFormFields } = useSearchOption({
 *   formData: addBankForm,
 *   fieldMapping: {
 *     acountsName: 'acountsName',
 *     bankNo: 'bankNo',
 *     bankName: 'bankName'
 *   },
 *   onCommit: (row) => {
 *     // 先进行判断
 *     if (!row.isValid) {
 *       ElMessage.error('该银行卡信息无效')
 *       return false
 *     }
 *     // 使用辅助函数填充表单
 *     fillFormFields(row)
 *     // 可以继续执行其他逻辑
 *     console.log('已选择:', row)
 *     return true
 *   },
 *   successMessage: '已选择银行卡信息'
 * })
 * 
 * @example
 * // 方式3：纯自动填充（最简单）
 * const { queryName, handleUpdateQueryName, handleCommitBack } = useSearchOption({
 *   formData: addBankForm,
 *   fieldMapping: {
 *     acountsName: 'acountsName',
 *     bankNo: 'bankNo'
 *   },
 *   successMessage: '已选择银行卡信息'
 * })
 */
export function useSearchOption(options = {}) {
  const {
    onCommit,
    formData,
    fieldMapping = {},
    successMessage = '已选择信息',
    autoFill = true
  } = options

  // 搜索输入值
  const queryName = ref('')

  /**
   * 更新搜索输入值
   * @param {String} val - 新的输入值
   */
  function handleUpdateQueryName(val) {
    queryName.value = val
  }

  /**
   * 填充表单字段（辅助函数）
   * @param {Object} row - 选中的行数据
   * @param {Object} customMapping - 自定义字段映射（可选，会覆盖默认的 fieldMapping）
   */
  function fillFormFields(row, customMapping = null) {
    if (!formData || !row) {
      return
    }

    const mapping = customMapping || fieldMapping
    if (Object.keys(mapping).length === 0) {
      return
    }

    // 支持 ref 和 reactive 两种类型
    const targetFormData = isRef(formData) ? formData.value : formData

    Object.keys(mapping).forEach((sourceField) => {
      const targetField = mapping[sourceField]
      if (row[sourceField] !== undefined) {
        targetFormData[targetField] = row[sourceField] ?? ''
      }
    })
  }

  /**
   * 处理确认回调
   * @param {Object} row - 选中的行数据
   */
  function handleCommitBack(row) {
    if (!row || !row.id) {
      return
    }

    let shouldShowSuccess = true

    // 如果提供了自定义回调函数，优先使用
    if (onCommit && typeof onCommit === 'function') {
      const result = onCommit(row)
      // 如果回调返回 false，则不显示成功提示（可能已经在回调中显示了其他提示）
      if (result === false) {
        shouldShowSuccess = false
      }
    } else if (autoFill && formData && Object.keys(fieldMapping).length > 0) {
      // 如果没有自定义回调，且启用了自动填充，则自动填充表单
      fillFormFields(row)
    }

    // 显示成功提示
    if (shouldShowSuccess && successMessage) {
      ElMessage.success(successMessage)
    }
  }

  return {
    queryName,
    handleUpdateQueryName,
    handleCommitBack,
    fillFormFields // 导出填充函数，供自定义回调中使用
  }
}

