/**
 * 科目管理页面配置
 */

// 表单校验规则
export const formRules = {
  title: [
    {
      required: true,
      message: "科目名称不能为空",
      trigger: "blur",
    },
  ],
  subjectNo: [
    {
      required: true,
      message: "编号不能为空",
      trigger: "blur",
    },
  ],
  STATUS: [
    {
      required: true,
      message: "请选择是否禁用",
      trigger: "change",
    },
  ],
};

// 科目类型表单校验规则
export const typeRules = {
  type: [
    {
      required: true,
      message: "科目分类不能为空",
      trigger: "blur",
    },
  ],
  subjectNo: [
    {
      required: true,
      message: "编号不能为空",
      trigger: "blur",
    },
  ],
};

// 科目类型选项
export const subjectTypeOptions = [
  {
    value: "收入",
    label: "收入",
  },
  {
    value: "支出",
    label: "支出",
  },
  {
    value: "其他",
    label: "其他",
  },
];


