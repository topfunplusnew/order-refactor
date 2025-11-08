/**
 * 车队管理页面配置
 */

// 表单校验规则
export const formRules = {
  fname: [
    {
      required: true,
      message: "车队名称不能为空",
      trigger: "blur",
    },
  ],
};

