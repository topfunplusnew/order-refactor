import { reactive, watch } from "vue";
import { evaluate, round } from "mathjs";

/**
 * @typedef {Object} FormulaConfig
 * @property {string} formula - 公式字符串
 * @property {number} [precision] - 精度（可选）
 */

/**
 * @typedef {Object.<string, FormulaConfig>} FormulaSet
 */

/**
 * 通用公式引擎
 * 用于根据表单数据和公式配置自动计算响应式结果
 *
 * @param {Record<string, any>} data - 表单响应式数据
 * @param {FormulaSet} formulas - 后端返回的公式配置
 * @returns {Record<string, any>} computedData - 响应式计算结果对象
 *
 * @example
 * // 在组件中使用
 * import { reactive } from 'vue'
 * import { useFormulaEngine } from '@/api/theme/formula'
 *
 * const formData = reactive({
 *   price: 100,
 *   quantity: 2
 * })
 *
 * const formulas = {
 *   total: {
 *     formula: 'price * quantity',
 *     precision: 2
 *   },
 *   tax: {
 *     formula: 'total * 0.1',
 *     precision: 2
 *   }
 * }
 *
 * const computedData = useFormulaEngine(formData, formulas)
 * // computedData.total 会自动计算为 200
 * // computedData.tax 会自动计算为 20
 */
export function useFormulaEngine(data, formulas) {
  const computedData = reactive({});

  // 自动监听所有数据变化
  watch(
    data,
    () => {
      for (const key in formulas) {
        const config = formulas[key];
        try {
          const result = evaluate(config.formula, { ...data, ...computedData });
          computedData[key] =
            config.precision != null ? round(result, config.precision) : result;
        } catch (e) {
          computedData[key] = null;
        }
      }
    },
    { deep: true, immediate: true }
  );

  return computedData;
}
