/**
 * 仓库管理页面配置
 */

// 表单校验规则
export const formRules = {
  storeHouseName: [
    {
      required: true,
      message: "仓库名称不能为空",
      trigger: "blur",
    },
  ],
  address: [
    {
      required: true,
      message: "地址不能为空",
      trigger: "blur",
    },
  ],
};

