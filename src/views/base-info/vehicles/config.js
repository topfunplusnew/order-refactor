/**
 * 车辆信息管理页面配置
 */

// 表单校验规则
export const formRules = {
  model: [
    {
      required: true,
      message: "车辆型号不能为空",
      trigger: "blur",
    },
  ],
  licensePlate: [
    {
      required: true,
      message: "车牌号不能为空",
      trigger: "blur",
    },
  ],
  purchaseDate: [
    {
      required: true,
      message: "购买时间不能为空",
      trigger: "blur",
    },
  ],
  mileage: [
    {
      required: true,
      message: "行驶里程不能为空",
      trigger: "blur",
    },
    {
      pattern: /^[1-9]\d*(\.\d{1,2})?$/,
      message: "行驶里程必须是有效的正数，最多保留2位小数",
      trigger: "blur",
    },
  ],
  maintenanceCost: [
    {
      required: true,
      message: "保养金额不能为空",
      trigger: "blur",
    },
    {
      pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
      message: "保养金额必须是有效的数字，最多保留2位小数",
      trigger: "blur",
    },
  ],
  maintenanceDate: [
    {
      required: true,
      message: "保养日期不能为空",
      trigger: "blur",
    },
  ],
  insuranceCost: [
    {
      required: true,
      message: "保险金额不能为空",
      trigger: "blur",
    },
    {
      pattern: /^(0|[1-9]\d*)(\.\d{1,2})?$/,
      message: "保险金额必须是有效的数字，最多保留2位小数",
      trigger: "blur",
    },
  ],
};

