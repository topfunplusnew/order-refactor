/**
 * 银行卡信息页面配置
 */

// 表单校验规则
export const formRules = {
  bankNo: [
    {
      required: true,
      message: "银行账号不能为空",
      trigger: "blur",
    },
  ],
  acountsName: [
    {
      required: true,
      message: "账户名称不能为空",
      trigger: "blur",
    },
  ],
  acountsType: [
    {
      required: true,
      message: "账户类型不能为空",
      trigger: "blur",
    },
  ],
  companyName: [
    {
      required: true,
      message: "公司名称不能为空",
      trigger: "blur",
    },
  ],
  bankName: [
    {
      validator: (rule, value, callback) => {
        // 只有当账户类型为己方公司时，开户行才是必填的
        // 这个验证逻辑需要在组件中动态处理
        callback();
      },
      trigger: "blur",
    },
  ],
};

// 账户类型选项
export const accountTypeOptions = [
  { value: "己方公司", label: "己方公司" },
  { value: "客户", label: "客户" },
  { value: "供应商", label: "供应商" },
  { value: "司机", label: "司机" },
  { value: "其他", label: "其他" },
  { value: "员工", label: "员工" },
];

