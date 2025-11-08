/**
 * 车辆信息页面配置
 */

// 表单校验规则
export const formRules = {
  carNo: [
    {
      validator: (rule, value, callback, form) => {
        // 只有在陆运类型时才验证车牌号
        if (form.carType === "陆运") {
          if (!value) {
            callback(new Error("车牌号不能为空"));
            return;
          }
          const maxLength = 8;
          if (value.length > maxLength) {
            callback(new Error(`车牌长度不能超过${maxLength}位`));
            return;
          }
          // 车牌号格式校验：省份简称（中文）+ 字母和数字
          const platePattern = /^[\u4e00-\u9fa5]+[A-Za-z0-9]*$/;
          if (!platePattern.test(value)) {
            callback(
              new Error("车牌号格式不正确，应为省份简称（中文）+ 字母数字组合")
            );
            return;
          }
          callback();
        } else {
          callback();
        }
      },
      trigger: ["blur", "change"],
    },
  ],
  driver: [
    {
      required: true,
      validator: (rule, value, callback, form) => {
        const fieldName = form.carType === "陆运" ? "司机姓名" : "海运公司";
        if (!value) {
          callback(new Error(`${fieldName}不能为空`));
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  tel: [
    {
      required: true,
      validator: (rule, value, callback, form) => {
        const fieldName = form.carType === "陆运" ? "司机电话" : "联系电话";
        if (!value) {
          callback(new Error(`${fieldName}不能为空`));
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  carType: [
    {
      required: true,
      message: "运输类型不能为空",
      trigger: "blur",
    },
  ],
};

