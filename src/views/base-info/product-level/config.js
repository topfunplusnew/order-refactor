/**
 * 产品级别页面配置
 */

// 表单校验规则
export const formRules = {
  levelNo: [
    {
      required: true,
      message: '级别编码不能为空',
      trigger: 'blur'
    }
  ],
  levelName: [
    {
      required: true,
      message: '级别名称不能为空',
      trigger: 'blur'
    }
  ],
  categoryName: [
    {
      required: true,
      message: '分类名称不能为空',
      trigger: 'blur'
    }
  ],
  height: [
    {
      required: true,
      message: '厚度不能为空',
      trigger: 'blur'
    },
    {
      pattern: /^-?(0|[1-9]\d*)(\.\d+)?$/,
      message: '厚度必须是有效的数字',
      trigger: 'blur'
    }
  ],
  length: [
    {
      required: true,
      message: '长度不能为空',
      trigger: 'blur'
    },
    {
      pattern: /^-?(0|[1-9]\d*)(\.\d+)?$/,
      message: '长度必须是有效的数字',
      trigger: 'blur'
    }
  ],
  width: [
    {
      required: true,
      message: '宽度不能为空',
      trigger: 'blur'
    },
    {
      pattern: /^-?(0|[1-9]\d*)(\.\d+)?$/,
      message: '宽度必须是有效的数字',
      trigger: 'blur'
    }
  ],
  tonnage: [
    {
      required: true,
      message: '吨位差不能为空',
      trigger: 'blur'
    },
    {
      pattern: /^-?(0|[1-9]\d*)(\.\d+)?$/,
      message: '吨位差必须是有效的数字',
      trigger: 'blur'
    }
  ]
}

