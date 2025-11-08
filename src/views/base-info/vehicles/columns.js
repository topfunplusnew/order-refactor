/**
 * 车辆信息管理表格列配置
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

export const tableColumns = [
  {
    key: 0,
    label: "车辆型号",
    prop: "model",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 1,
    label: "车牌号",
    prop: "licensePlate",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 2,
    label: "购买时间",
    prop: "purchaseDate",
    align: "center",
    width: 180,
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 3,
    label: "行驶里程",
    prop: "mileage",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 4,
    label: "保养金额",
    prop: "maintenanceCost",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 5,
    label: "保养日期",
    prop: "maintenanceDate",
    align: "center",
    width: 180,
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 6,
    label: "保险金额",
    prop: "insuranceCost",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 7,
    label: "备注",
    prop: "notes",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 8,
    label: "附件",
    width: 120,
    align: "center",
    visible: true,
    slot: "attachment",
  },
  {
    key: 9,
    label: "操作",
    width: 280,
    align: "center",
    visible: true,
    fixed: "right",
    className: "small-padding fixed-width",
    slot: "action",
  },
];

