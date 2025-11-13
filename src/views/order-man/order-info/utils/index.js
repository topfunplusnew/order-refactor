import { isEmpty, isArray, get, set, compact, uniqBy, map } from "lodash";
import { parseTime, parseStrEmpty } from "@/utils/ruoyi";
import { YES_OR_NO } from "@/enum/enum";

/**
 * 预处理订单数据
 * 从订单详情中提取并去重供应商和仓库信息
 * @param {Array} rows - 订单数据数组
 * @returns {Array} 预处理后的订单数据数组
 */
export function preprocessOrderData(rows) {
  if (isEmpty(rows) || !isArray(rows)) {
    return [];
  }

  return map(rows, (row) => {
    // 预处理供应商和仓库数据
    const details = get(row, "smailOrderDetails", []);
    if (!isEmpty(details)) {
      // 使用 uniqBy 去重供应商和仓库
      const suppliers = uniqBy(
        compact(
          map(details, (detail) => {
            if (detail.supplierID && detail.supplier) {
              return {
                supplierID: detail.supplierID,
                supplier: detail.supplier,
              };
            }
            return null;
          })
        ),
        "supplierID"
      );

      const warehouses = uniqBy(
        compact(
          map(details, (detail) => {
            if (detail.storeHouseID && detail.storeHouseName) {
              return {
                storeHouseID: detail.storeHouseID,
                storeHouseName: detail.storeHouseName,
              };
            }
            return null;
          })
        ),
        "storeHouseID"
      );

      set(row, "_uniqueSuppliers", suppliers);
      set(row, "_uniqueWarehouses", warehouses);
    } else {
      set(row, "_uniqueSuppliers", []);
      set(row, "_uniqueWarehouses", []);
    }
    return row;
  });
}

/**
 * 格式化订单日期范围
 * 如果日期只有日期部分（10位），则添加时间部分
 * @param {Object} queryData - 查询参数对象
 * @param {string} queryData.orderDateStart - 开始日期
 * @param {string} queryData.orderDateEnd - 结束日期
 */
export function formatOrderDateRange(queryData) {
  if (!queryData?.orderDateStart || !queryData?.orderDateEnd) return;
  if (String(queryData.orderDateStart).length === 10) {
    queryData.orderDateStart += " 00:00:00";
  }
  if (String(queryData.orderDateEnd).length === 10) {
    queryData.orderDateEnd += " 23:59:59";
  }
}

/**
 * 格式化供应商/仓库信息
 * @param {Object} row - 订单行数据
 * @returns {string} 格式化后的供应商/仓库字符串
 */
export function formatSupplierWarehouse(row) {
  const suppliers = get(row, "_uniqueSuppliers", []);
  const warehouses = get(row, "_uniqueWarehouses", []);
  const supplierNames = compact(map(suppliers, "supplier")).join(", ");
  const warehouseNames = compact(map(warehouses, "storeHouseName")).join(", ");

  if (supplierNames && warehouseNames) {
    return `${supplierNames} | ${warehouseNames}`;
  } else if (supplierNames) {
    return supplierNames;
  } else if (warehouseNames) {
    return warehouseNames;
  } else {
    return "-";
  }
}

/**
 * 格式化单元格值
 * 根据列key格式化对应的单元格值
 * @param {Object} row - 订单行数据
 * @param {number} colKey - 列key
 * @returns {string} 格式化后的单元格值
 */
export function formatCellValue(row, colKey) {
  const valueMap = {
    0: () => parseStrEmpty(get(row, "id")),
    1: () => {
      const orderDate = get(row, "orderDate");
      return orderDate ? parseTime(orderDate, "{y}-{m}-{d}") : "";
    },
    2: () => parseStrEmpty(get(row, "customer")),
    3: () => formatSupplierWarehouse(row),
    4: () => parseStrEmpty(get(row, "checkState")),
    5: () => parseStrEmpty(get(row, "fleet")),
    6: () => parseStrEmpty(get(row, "landCarNo")),
    7: () => parseStrEmpty(get(row, "landDriverTel")),
    8: () => parseStrEmpty(get(row, "landDriverName")),
    9: () => get(row, "seaCarNo", "无"),
    10: () => get(row, "seaDriverTel", "无"),
    11: () => get(row, "seaDriverName", "无"),
    12: () => parseStrEmpty(get(row, "allPayments")),
    13: () => parseStrEmpty(get(row, "allTonnage")),
    14: () => parseStrEmpty(get(row, "landFreight")),
    15: () => parseStrEmpty(get(row, "seaFreight")),
    16: () => parseStrEmpty(get(row, "allProfit")),
    17: () => parseStrEmpty(get(row, "allProfitNoTax")),
    18: () => parseStrEmpty(get(row, "saleManager")),
    19: () => parseStrEmpty(get(row, "userName")),
    20: () => parseStrEmpty(get(row, "comments")),
    24: () => (get(row, "isIncludeTaxSale") === YES_OR_NO.YES ? "是" : "否"),
    25: () =>
      get(row, "isIncludeTaxFactory") === YES_OR_NO.YES ? "是" : "否",
  };

  const formatter = valueMap[colKey];
  return formatter ? formatter() : "";
}
