/**
 * 产品级别表格列配置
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
 * - formatter: 格式化函数（可选）
 */

export const tableColumns = [
  {
    key: 0,
    label: "级别编码",
    prop: "levelNo",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 1,
    label: "级别名称",
    prop: "levelName",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 2,
    label: "分类编号",
    prop: "categoryNo",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 3,
    label: "分类名称",
    prop: "categoryName",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 4,
    label: "厚度",
    prop: "height",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 5,
    label: "长度",
    prop: "length",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 6,
    label: "宽度",
    prop: "width",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 7,
    label: "吨位差",
    prop: "tonnage",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 8,
    label: "操作",
    width: 220,
    align: "center",
    visible: true,
    className: "small-padding fixed-width",
    // 使用插槽标识，操作列不需要 prop
    slot: "action",
  },
];
