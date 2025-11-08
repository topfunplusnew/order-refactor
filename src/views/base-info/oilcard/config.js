/**
 * 加油卡管理页面配置
 */

// 表单校验规则
export const formRules = {
  oilCardNo: [
    {
      required: true,
      message: "加油卡卡号不能为空",
      trigger: "blur",
    },
  ],
  oilType: [
    {
      required: true,
      message: "加油卡类别不能为空",
      trigger: "blur",
    },
  ],
};

// 充值表单校验规则
export const moneyRules = {
  oilCardNo: [
    {
      required: true,
      message: "加油卡卡号不能为空",
      trigger: "blur",
    },
  ],
  rechargeType: [
    {
      required: true,
      message: "请选择充值方式",
      trigger: "blur",
    },
  ],
  rechargeMoney: [
    {
      required: true,
      message: "请输入充值金额",
      trigger: "blur",
    },
    {
      pattern: /^\d+(\.\d{1,2})?$/,
      message: "请输入正确的金额，最多保留2位小数",
      trigger: "blur",
    },
  ],
};

// 操作表单校验规则
export const optionRules = {
  oilMainCardNo: [
    {
      required: true,
      message: "请输入主加油卡卡号",
      trigger: "blur",
    },
  ],
  oilSecondCardNo: [
    {
      required: true,
      message: "请输入副加油卡卡号",
      trigger: "blur",
    },
  ],
  type: [
    {
      required: true,
      message: "请选择消费类型",
      trigger: "blur",
    },
  ],
  rechargeMoney: [
    {
      required: true,
      message: "请输入充值金额",
      trigger: "blur",
    },
    {
      pattern: /^\d+(\.\d{1,2})?$/,
      message: "请输入正确的金额，最多保留2位小数",
      trigger: "blur",
    },
  ],
};

// 充值方式选项
export const rechargeTypeOptions = [
  {
    value: "现金",
    label: "现金",
  },
  {
    value: "银行卡",
    label: "银行卡",
  },
];

