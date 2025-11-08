/**
 * 排除对象中不需要的参数字段
 * @param {Object} obj - 要处理的对象
 * @param {Array} excludeKeys - 额外需要排除的字段数组，默认为空数组
 * @returns {Object} 处理后的新对象
 */
export function excludeParams(obj, excludeKeys = []) {
  const result = { ...obj }
  const defaultExclude = ['delFlag', 'addtime', 'updateTime', 'userId', 'createTime', 'createBy', 'updateBy']
  const allExclude = [...defaultExclude, ...excludeKeys]
  allExclude.forEach(key => {
    delete result[key]
  })
  return result
}

/**
 * 处理输入框禁止输入空格
 * 当输入值包含空格时，自动移除所有空格并更新到指定对象的属性中
 * @param {string} val - 输入的值
 * @param {Object} obj - 要更新的对象（响应式对象）
 * @param {string} prop - 对象中的属性名
 */
export function handleInputTrim(val, obj, prop) {
  if (val && typeof val === 'string' && val.indexOf(" ") !== -1) {
    obj[prop] = val.replace(/\s+/g, "");
  }
}

/**
 * 处理数字输入框，允许正数、负数和小数
 * @param {string} val - 输入的值
 * @param {Object} obj - 要更新的对象（响应式对象）
 * @param {string} prop - 对象中的属性名
 */
export function handleNumberInput(val, obj, prop) {
  if (!val) {
    obj[prop] = '';
    return;
  }

  // 移除所有非数字、小数点和负号的字符
  let cleanValue = val.replace(/[^\d.-]/g, '');

  // 确保只有一个小数点
  let parts = cleanValue.split('.');
  if (parts.length > 2) {
    cleanValue = parts[0] + '.' + parts.slice(1).join('');
  }

  // 确保只有一个负号，且在开头
  if (cleanValue.includes('-')) {
    let negativeCount = (cleanValue.match(/-/g) || []).length;
    if (negativeCount > 1 || cleanValue.indexOf('-') !== 0) {
      // 移除多余的负号或不在开头的负号
      cleanValue = cleanValue.replace(/-/g, '');
      if (val.charAt(0) === '-') {
        cleanValue = '-' + cleanValue;
      }
    }
  }

  // 防止以小数点开头（除非前面有负号）
  if (cleanValue.startsWith('.')) {
    cleanValue = '0' + cleanValue;
  } else if (cleanValue.startsWith('-.')) {
    cleanValue = '-0' + cleanValue.substring(1);
  }

  // 防止以0开头但不是0.xx或-0.xx的情况
  if (cleanValue.length > 1 && cleanValue.startsWith('0') && !cleanValue.startsWith('0.')) {
    cleanValue = cleanValue.substring(1);
  } else if (cleanValue.length > 2 && cleanValue.startsWith('-0') && !cleanValue.startsWith('-0.')) {
    cleanValue = '-' + cleanValue.substring(2);
  }

  obj[prop] = cleanValue;
}

