/**
 * 加油卡管理表格列配置
 * 支持配置驱动 + v-for 动态渲染
 *
 * 配置项说明：
 * - key: 唯一标识
 * - label: 列标题
 * - prop: 数据字段名（操作列可不设置）
 * - width: 列宽度（可选）
 * - align: 对齐方式（可选，默认 'left'）
 * - visible: 是否可见（可选，默认 true）
 * - showOverflowTooltip: 是否显示溢出提示（可选）
 * - fixed: 固定列（可选，'left' | 'right'）
 * - className: 自定义类名（可选）
 * - slot: 插槽名称（可选，设置后使用自定义插槽）
 * - sortable: 是否可排序（可选）
 */

// 主卡列配置
export const mainCardColumns = [
  {
    key: 0,
    label: "加油卡卡号",
    prop: "oilCardNo",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 1,
    label: "当前金额",
    prop: "moneyAmount",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 2,
    label: "备注",
    prop: "comments",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 3,
    label: "操作",
    width: 280,
    align: "center",
    visible: true,
    fixed: "right",
    className: "small-padding fixed-width",
    slot: "action",
  },
];

// 副卡列配置
export const subCardColumns = [
  {
    key: 0,
    label: "加油卡卡号",
    prop: "oilCardNo",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 1,
    label: "可用金额",
    prop: "moneyAmount",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 2,
    label: "待圈存金额",
    prop: "virtualMoneyAmount",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 3,
    label: "备注",
    prop: "comments",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 4,
    label: "操作",
    width: 280,
    align: "center",
    visible: true,
    fixed: "right",
    className: "small-padding fixed-width",
    slot: "action",
  },
];

