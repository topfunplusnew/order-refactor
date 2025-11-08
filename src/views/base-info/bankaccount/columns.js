/**
 * 银行卡信息表格列配置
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
    label: "绑定状态",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
    slot: "bindStatus",
  },
  {
    key: 1,
    label: "账户类型",
    prop: "acountsType",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 2,
    label: "公私户类型",
    prop: "isPublicAccount",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
    slot: "publicAccount",
  },
  {
    key: 3,
    label: "我方公司",
    prop: "displayName",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 4,
    label: "公司名称/车牌号",
    prop: "companyName",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 5,
    label: "开户名称",
    prop: "acountsName",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 6,
    label: "银行账号",
    prop: "bankNo",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 7,
    label: "开户行",
    prop: "bankName",
    align: "center",
    visible: true,
    showOverflowTooltip: true,
  },
  {
    key: 8,
    label: "银行卡操作",
    width: 150,
    align: "center",
    visible: true,
    className: "small-padding fixed-width",
    slot: "bankOperation",
  },
  {
    key: 9,
    label: "操作",
    width: 200,
    align: "center",
    visible: true,
    fixed: "right",
    className: "small-padding fixed-width",
    slot: "action",
  },
];
