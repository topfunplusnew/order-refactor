import { ref } from "vue";
import { ElMessage } from "element-plus";
import { PUBLIC_DICT_TYPE } from "@/enum/common";
import { getGoodsOrder } from "@/api/order-man/goodsorder";
import { getCompany } from "@/api/base-info/company";
import Invoice from "../components/Invoice.vue";

/**
 * 订单发票功能 Composable
 * 用于处理客户或供应商发票相关功能
 *
 * @returns {Object} 返回状态、方法和组件
 *
 * @example
 * const {
 *   queryCompanyName,
 *   options,
 *   optionsInvoice,
 *   maxInvent,
 *   invoiceInfo,
 *   Invoice,
 *   hasInvoice,
 *   updateOrderItemVisibleCustomerInvoice,
 *   updateOrderItemVisibleSupplierInvoice
 * } = useOrderInvoice();
 */
export function useOrderInvoice() {
  // 查询字段
  const queryCompanyName = ref("");

  // 开票选择选项
  const options = ref([
    {
      value: "已审核",
      label: "已审核",
    },
    {
      value: "未审核",
      label: "未审核",
    },
  ]);

  // 发票选项
  const optionsInvoice = ref([
    {
      value: 1,
      label: "是",
    },
    {
      value: 0,
      label: "否",
    },
  ]);

  // 开票最大金额
  const maxInvent = ref(0);
  // 发票信息
  const invoiceInfo = ref({});

  /**
   * 判断是否含税
   * @param {Object} row - 订单行数据
   * @param {String} type - 类型（客户或供应商）
   * @returns {Boolean} 是否含税
   */
  function hasInvoice(row, type) {
    if (!row || !row.smailOrderDetails) {
      return false;
    }

    return type === PUBLIC_DICT_TYPE.CUSTOMER
      ? row.smailOrderDetails.some((item) => {
          return item.isIncludeTaxSale === 1;
        })
      : row.smailOrderDetails.some((item) => {
          return item.isIncludeTaxFactory === 1;
        });
  }

  /**
   * 点击客户开票按钮
   * 客户开票，最大开票金额为总货款
   * @param {Object} row - 订单行数据
   */
  function updateOrderItemVisibleCustomerInvoice(row) {
    if (!hasInvoice(row, PUBLIC_DICT_TYPE.CUSTOMER)) {
      ElMessage.error("该订单不支持客户开票");
      return;
    }

    // 开票实体对象
    const invoiceData = {
      domain: 1,
      isOrderTax: row.id,
    };

    // 设置该订单信息，需要进行一次查询，获取订单的开票个数
    getGoodsOrder(row.id)
      .then((res) => {
        if (!res.data) {
          ElMessage.error("订单不存在!");
          return;
        }

        invoiceData.orderInfo = res.data;

        // 保存客户和供应商开票个数
        invoiceData.customerInvoiceNumber = res.data.customerIsInvoice || 0;
        invoiceData.supplierInvoiceNumber = res.data.isSupplierInvoice || 0;

        if (!res.data.allPayments) {
          ElMessage.error("订单货款不存在或货款为0!");
          return;
        }

        // 补充最大金额，最大金额为总货款
        maxInvent.value = Number(res.data.allPayments);

        // 设置发票信息
        invoiceInfo.value = invoiceData;
      })
      .catch((err) => {
        console.error("获取订单信息失败", err);
        ElMessage.error("获取订单信息失败");
      });
  }

  /**
   * 点击供应商开票按钮
   * 如果是供应商开票，则是订单详情中该供应商对应的订单货物的出厂货款
   * @param {Object} row - 订单行数据
   * @param {Number|String} supplierID - 供应商ID（可选）
   */
  function updateOrderItemVisibleSupplierInvoice(row, supplierID) {
    if (!hasInvoice(row, PUBLIC_DICT_TYPE.SUPPLIER)) {
      ElMessage.error("该订单不支持供应商开票!");
      return;
    }

    // 开票实体对象
    const invoiceData = {
      domain: 2,
      isOrderTax: row.id,
    };

    // 更新订单信息的函数
    function updateGoodsOrder(orderRow) {
      // 更新订单信息
      getGoodsOrder(orderRow.id)
        .then((res) => {
          if (!res.data) {
            ElMessage.error("订单不存在!");
            return;
          }

          invoiceData.orderInfo = res.data;

          // 保存客户和供应商开票个数
          invoiceData.customerInvoiceNumber = res.data.customerIsInvoice;
          invoiceData.supplierInvoiceNumber = res.data.isSupplierInvoice;

          if (!res.data.orderDetailList) {
            ElMessage.error("订单货物不存在!");
            return;
          }

          // 补充最大金额，最大金额为出厂货款
          maxInvent.value = 0;
          res.data.orderDetailList.forEach((item) => {
            const paymentFactory = item.paymentFactory || 0;
            maxInvent.value = Number(maxInvent.value) + Number(paymentFactory);
          });

          // 设置发票信息
          invoiceInfo.value = invoiceData;
        })
        .catch((err) => {
          console.error("获取订单信息失败", err);
          ElMessage.error("获取订单信息失败");
        });
    }

    // 如果供应商ID不存在，直接更新
    if (!supplierID) {
      updateGoodsOrder(row);
      return;
    }

    invoiceData.companyID = supplierID;

    // 获取公司信息，然后更新订单信息
    getCompany(supplierID, PUBLIC_DICT_TYPE.SUPPLIER)
      .then((res) => {
        invoiceData.companyName = res.data.companyName;
        invoiceData.companyType = res.data.companyType;
        // 然后查询订单详情，拿到开票的个数，这个个数是拿来展示视图
        updateGoodsOrder(row);
      })
      .catch((err) => {
        console.error("获取公司信息失败", err);
        ElMessage.error("获取公司信息失败");
      });
  }

  return {
    // 状态
    queryCompanyName,
    options,
    optionsInvoice,
    maxInvent,
    invoiceInfo,
    // 组件
    Invoice,
    // 方法
    hasInvoice,
    updateOrderItemVisibleCustomerInvoice,
    updateOrderItemVisibleSupplierInvoice,
  };
}
