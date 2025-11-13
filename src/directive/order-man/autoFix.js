/**
 * v-autoFix 自动修复数字输入格式
 * 用于限制输入框只能输入数字，并控制小数位数
 * 
 * @example
 * // 默认保留2位小数
 * <el-input v-autoFix />
 * 
 * // 自定义保留3位小数
 * <el-input v-autoFix="3" />
 * 
 * // 整数（0位小数）
 * <el-input v-autoFix="0" />
 */
export default {
  mounted(el, binding) {
    // 初始化精度值
    // 如果 binding.value 为 null，表示不限制小数位
    // 如果 binding.value 为 undefined，默认2位小数（向后兼容）
    // 如果为数字，表示限制的小数位数（0表示整数，其他数字表示小数位数）
    el._autoFixPrecision = binding.value !== undefined ? binding.value : 2;

    // 输入处理函数
    const handler = (e) => {
      // 从 el 上获取最新的精度值
      const precision = el._autoFixPrecision;
      let val = e.target.value;

      // 如果值为空，直接返回
      if (!val) return;

      // 去除多余字符，仅保留数字与小数点
      val = val.replace(/[^\d.]/g, '');

      // 处理多个小数点的情况，只保留第一个
      const parts = val.split('.');
      if (parts.length > 2) {
        val = parts[0] + '.' + parts.slice(1).join('');
      }

      // 如果精度为 null 或 undefined，不限制小数位（只处理多个小数点的情况）
      if (precision == null) {
        // 不限制小数位，只确保没有多个小数点
        // 如果以小数点开头，补0
        if (val.startsWith('.')) {
          val = '0' + val;
        }
      } else if (precision === 0) {
        // 如果精度为0，不允许输入小数点
        val = val.replace(/\./g, '');
      } else {
        // 控制小数位数
        const reg = new RegExp(`^(\\d+)(\\.\\d{0,${precision}})?`);
        const match = val.match(reg);
        if (match) {
          val = match[0];
        } else {
          // 如果匹配失败，可能是以小数点开头的情况
          if (val.startsWith('.')) {
            val = '0.' + val.slice(1).replace(/\./g, '').slice(0, precision);
          } else {
            // 其他情况，只保留数字部分
            val = val.replace(/\./g, '');
          }
        }
      }

      // 更新输入框的值
      e.target.value = val;

      // 触发 input 事件，确保 v-model 能够正确更新
      e.target.dispatchEvent(new Event("input", { bubbles: true }));
    };

    // 添加事件监听器
    el.addEventListener("input", handler);

    // 保存处理函数引用，用于卸载时清理
    el._autoFixHandler = handler;
  },

  updated(el, binding) {
    // 更新精度值
    const newPrecision = binding.value !== undefined ? binding.value : 2;
    el._autoFixPrecision = newPrecision;

    // 如果精度值发生变化且当前有值，触发一次处理来更新当前值
    const oldPrecision = binding.oldValue !== undefined ? binding.oldValue : 2;
    if (newPrecision !== oldPrecision && el.value) {
      const handler = el._autoFixHandler;
      if (handler) {
        const event = new Event("input", { bubbles: true });
        Object.defineProperty(event, 'target', {
          value: el,
          enumerable: true
        });
        handler(event);
      }
    }
  },

  unmounted(el) {
    // 移除事件监听器
    if (el._autoFixHandler) {
      el.removeEventListener("input", el._autoFixHandler);
      delete el._autoFixHandler;
    }
    // 清理精度值
    if (el._autoFixPrecision !== undefined) {
      delete el._autoFixPrecision;
    }
  }
};

