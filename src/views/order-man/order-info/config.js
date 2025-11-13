/**
 * 订单管理页面配置
 */
import { CHECK_STATE, YES_OR_NO } from "@/enum/enum";

// 搜索字段映射（字段名 -> 中文名）
export const searchFieldMap = {
  dateRange: "时间范围",
  customer: "客户名称",
  supplierNames: "供应商",
  landDriverName: "司机名称",
  landCarNo: "车牌",
  seaDriverName: "海运公司",
  seaCarNo: "柜号",
  fleet: "车队名称",
  userName: "录入员",
  saleManager: "销售经理",
  checkState: "审核状态",
  isIncludeTaxFactory: "供应商是否开票",
  isIncludeTaxSale: "客户是否开票",
  levelName: "级别名称",
  length: "长度",
  width: "宽度",
  height: "厚度",
};

// 审核状态选项
export const checkStateOptions = [
  { value: CHECK_STATE.CHECKED, label: CHECK_STATE.CHECKED },
  { value: "未审核", label: "未审核" },
];

// 发票选项
export const invoiceOptions = [
  { value: YES_OR_NO.YES, label: "是" },
  { value: YES_OR_NO.NO, label: "否" },
];
