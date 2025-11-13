import { getCurrentInstance } from "vue";
import { ElMessage } from "element-plus";
import { cloneDeep } from "lodash";
import { excludeParams } from "@/utils/common";
import { CHECK_STATE, TableName } from "@/enum/enum";
import { getBankAcceptance } from "@/api/money/bankacceptance";
import { updateGoodsOrderAttachments } from "@/api/order-man/goodsorder";
import { updateInventoryAttachments } from "@/api/order-man/inventoryMain";

/**
 * 文件更新处理 Composable Hook
 * 用于处理文件上传或更新的回调逻辑，完全替代 mixin_checkfile
 *
 * @param {Object} options - 配置选项
 * @param {Array} options.exclude - 额外需要排除的字段数组，用于 excludeParams
 * @returns {Object} 返回 handleUpdateFilePath 方法
 *
 * @example
 * // 在组件中使用
 * const { handleUpdateFilePath } = useCheckFile({
 *   exclude: ['someField']
 * })
 *
 * // 在 CheckFiles 组件中使用
 * <CheckFiles
 *   :attachmentList="row.attachmentList"
 *   :flag="'path'"
 *   @needToUpdate="(value) => handleUpdateFilePath(value, row, getGoodsOrder, updateGoodsOrder)"
 * />
 */
export function useCheckFile(options = {}) {
  const { exclude = [] } = options;
  const { proxy } = getCurrentInstance();

  /**
   * 处理文件更新回调逻辑
   * @param {Array} value - 上传后的文件数组
   * @param {Object} row - 当前行的数据对象
   * @param {Function} onGet - 获取文件记录的接口方法，需返回 Promise
   * @param {Function} onUpdate - 更新文件记录的接口方法，需返回 Promise
   */
  function handleUpdateFilePath(value, row, onGet, onUpdate) {
    // 检查 onGet 和 onUpdate 是否为函数
    if (typeof onGet !== "function" || typeof onUpdate !== "function") {
      ElMessage.error("组件内部错误！请检查传入的参数类型。");
      return;
    }

    // 调用 onGet 方法获取文件记录
    onGet(row.id)
      .then(async (res) => {
        const deepData = cloneDeep(res.data);
        const extingFile =
          (deepData?.attachmentList || []).map((item) => item.id) || [];
        const set = new Set([...value.map((item) => item.id), ...extingFile]);
        const updatedFiles = [...set];

        // 将获取的记录与新的字段值组合
        let data = {
          ...deepData,
          params: {
            ...deepData.params,
            attachmentIds: updatedFiles,
          },
        };

        // 去除无用的属性
        data = excludeParams(data, exclude);

        // 如果包含这个表名 并且在表的列表中 那么需要单独处理
        if (
          `metaDataTableName` in deepData &&
          isTableInList(deepData.metaDataTableName)
        ) {
          // 对于票据的单独处理
          if (`bankacceptanceId` in deepData && deepData.bankacceptanceId) {
            data.params.bankacceptance = cloneDeep(
              (await getBankAcceptance(deepData.bankacceptanceId)).data
            );
          }
        }

        // 对于已审核订单的特殊处理，如果已经审核 并且模块是订单，那么就需要调用另一个接口来进行上传
        if (
          `metaDataTableName` in deepData &&
          isGoodsOrderTable(deepData.metaDataTableName)
        ) {
          // 如果是已审核的订单
          if (deepData.checkState === CHECK_STATE.CHECKED) {
            const payload = {
              goodsOrderId: deepData.id,
              attachmentIds: data.params.attachmentIds,
            };
            updateGoodsOrderAttachments(payload).then(() => {
              ElMessage.success("更新订单附件成功~");
            });
            return;
          }
        }

        // 对于已出库库存的特殊处理
        if (
          `metaDataTableName` in deepData &&
          isInventoryTable(deepData.metaDataTableName)
        ) {
          const payload = {
            inventoryMainId: deepData.id,
            attachmentIds: data.params.attachmentIds,
          };
          updateInventoryAttachments(payload).then(() => {
            ElMessage.success("更新库存附件成功~");
          });
          return;
        }

        // 这里如果传递editReason给一个固定值 就可以进行修改
        data.editReason = "f871391c-0e97-43e5-89f9-a97837e57a22";

        // 调用 onUpdate 方法更新文件记录
        onUpdate(data).then(() => {
          ElMessage.success("操作成功！");
          // 刷新数据列表
          // this.getList();
        });
      })
      .catch((error) => {
        console.error("处理文件更新失败:", error);
        ElMessage.error("处理文件更新失败: " + (error.message || "未知错误"));
      });
  }

  /**
   * 判断表名是否在指定列表中
   * @param {String} tableName - 表名
   * @returns {Boolean}
   */
  function isTableInList(tableName) {
    const tableList = [
      TableName.PAYMENT,
      TableName.RECEIVE_MONEY,
      TableName.CASH_RECORD,
    ];
    return tableList.includes(tableName);
  }

  /**
   * 判断是否为订单表
   * @param {String} tableName - 表名
   * @returns {Boolean}
   */
  function isGoodsOrderTable(tableName) {
    const tableList = [TableName.GOODS_ORDER];
    return tableList.includes(tableName);
  }

  /**
   * 判断是否为库存表
   * @param {String} tableName - 表名
   * @returns {Boolean}
   */
  function isInventoryTable(tableName) {
    const tableList = [TableName.INVENTORMAIN];
    return tableList.includes(tableName);
  }

  return {
    handleUpdateFilePath,
    isTableInList,
    isGoodsOrderTable,
    isInventoryTable,
  };
}
