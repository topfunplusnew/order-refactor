/**
 * 供应商信息页面配置
 */

// 表单校验规则
export const formRules = {
  companyName: [
    {
      required: true,
      message: '公司名称不能为空',
      trigger: 'blur'
    }
  ],
  relationName: [
    {
      required: true,
      message: '供应商名称不能为空',
      trigger: 'blur'
    }
  ],
  relationTel: [
    {
      required: true,
      message: '联系人电话不能为空',
      trigger: 'blur'
    }
  ]
}

// 银行卡编辑表单校验规则
export const editBankRules = {
  acountsType: [{ required: true, message: '账户类型不能为空', trigger: 'blur' }],
  acountsName: [{ required: true, message: '账户名不能为空', trigger: 'blur' }],
  bankNo: [{ required: true, message: '银行卡号不能为空', trigger: 'blur' }],
  bankName: [{ min: 0, max: 1000, message: '开户行长度不能超过1000个字符', trigger: 'blur' }]
}

// 新增银行卡表单校验规则
export const addBankRules = {
  bankNo: [
    {
      required: true,
      message: '银行账号不能为空',
      trigger: 'blur'
    }
  ],
  acountsName: [
    {
      required: true,
      message: '账户名称不能为空',
      trigger: 'blur'
    }
  ],
  acountsType: [
    {
      required: true,
      message: '账户类型不能为空',
      trigger: 'blur'
    }
  ],
  companyName: [
    {
      required: true,
      message: '公司名称不能为空',
      trigger: 'blur'
    }
  ]
}


