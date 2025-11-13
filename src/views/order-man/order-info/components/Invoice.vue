<template>
  <div>
    <el-row>
      <el-form
        ref="invoiceFormRef"
        :model="form"
        label-width="110px"
        :rules="rules">
        <el-form-item label="开票日期" prop="invoiceDate">
          <el-date-picker
            v-model="form.invoiceDate"
            type="datetime"
            placeholder="选择日期"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%" />
        </el-form-item>
        <el-form-item label="我方开票实体" prop="invoiceObject">
          <el-input
            v-model="form.invoiceObject"
            placeholder="请输入我方开票实体" />
        </el-form-item>
        <el-form-item label="开票金额" prop="invoiceAmount">
          <el-input v-model="form.invoiceAmount" placeholder="请输入开票金额" />
        </el-form-item>
        <el-form-item label="公司名称" prop="companyName">
          <el-row>
            <el-col :span="10">
              <el-input
                v-model="form.companyName"
                placeholder="请输入对方公司名称" />
            </el-col>
            <el-col :span="2">
              <search-option
                :limit-info="
                  invoiceInfo.domain === 1
                    ? { companyType: '客户' }
                    : { companyType: '供应商' }
                "
                :get-data="listCompany"
                query-info="companyName"
                query-label="公司名称"
                :query-name="queryCompanyName"
                @update:queryName="handleUpdateCompanyName"
                @commitBack="handleCommitBackCompany">
                <template #table-columns>
                  <el-table-column
                    :label="invoiceInfo.domain === 1 ? '客户' : '供应商'"
                    align="center"
                    prop="relationName"></el-table-column>
                  <el-table-column
                    label="老板姓名"
                    align="center"
                    prop="leader" />
                  <el-table-column
                    label="老板电话"
                    align="center"
                    prop="leaderTel" />
                  <el-table-column label="区域" align="center" prop="region" />
                  <el-table-column
                    label="公司名称"
                    align="center"
                    prop="companyName" />
                  <el-table-column
                    label="销售经理"
                    align="center"
                    prop="salesManager" />
                </template>
              </search-option>
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item label="票据单位名称" prop="invoiceCompanyName">
          <el-input
            v-model="form.invoiceCompanyName"
            placeholder="请输入票据单位名称" />
        </el-form-item>
        <el-form-item label="备注" prop="comments">
          <el-input v-model="form.comments" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
    </el-row>
  </div>
</template>

<script setup>
  import {
    ref,
    reactive,
    computed,
    watch,
    onMounted,
    getCurrentInstance,
  } from "vue";
  import { ElMessage } from "element-plus";
  import SearchOption from "@/components/SearchOption/index.vue";
  import { addInvoiceIn } from "@/api/order-man/invoiceIn";
  import { checkOrderAllinvoice } from "@/api/order-man/goodsorder";
  import { addInvoiceOut } from "@/api/order-man/invoiceOut";
  import { excludeParams } from "@/utils/common";
  import { listCompany } from "@/api/base-info/company";
  import { PUBLIC_DICT_TYPE } from "@/enum/common";

  const props = defineProps({
    // 最大开票金额
    maxInvent: {
      type: Number,
      default: 0,
    },
    invoiceInfo: {
      type: Object,
      default: () => ({}),
    },
  });

  const emit = defineEmits(["process", "reject"]);

  const { proxy } = getCurrentInstance();

  // 表单引用
  const invoiceFormRef = ref();

  // 查询字段
  const queryCompanyName = ref("");

  // 表单数据
  const form = reactive({
    id: null,
    invoiceDate: null,
    invoiceObject: null,
    invoiceAmount: 0,
    companyType: null,
    companyName: null,
    companyID: null,
    invoiceCompanyName: null,
    ticketPoint: 0,
    ticketPointAmount: 0,
    isOrderTax: 0,
    comments: null,
  });

  // 表单验证规则
  const rules = {
    invoiceDate: [
      {
        required: true,
        message: "请选择开票日期",
        trigger: "blur",
      },
    ],
    invoiceObject: [
      {
        required: true,
        message: "请输入开票实体",
        trigger: "blur",
      },
    ],
    invoiceCompanyName: [
      {
        required: true,
        message: "请输入票据单位名称",
        trigger: "blur",
      },
    ],
    invoiceAmount: [
      {
        required: true,
        message: "请输入开票金额",
        trigger: "blur",
      },
      {
        pattern: /^-?[0-9]+(\.[0-9]+)?$/,
        message: "只能输入数字和小数",
        trigger: "blur",
      },
    ],
    companyName: [
      {
        required: true,
        message: "请输入公司名称",
        trigger: "blur",
      },
    ],
    ticketPoint: [
      {
        required: true,
        message: "请输入开票点",
        trigger: "blur",
      },
      {
        pattern: /^-?[0-9]+(\.[0-9]+)?$/,
        message: "只能输入数字",
        trigger: "blur",
      },
    ],
    ticketPointAmount: [
      {
        required: true,
        message: "请输入票点金额",
        trigger: "blur",
      },
      {
        pattern: /^-?[0-9]+(\.[0-9]+)?$/,
        message: "只能输入数字",
        trigger: "blur",
      },
    ],
  };

  // 计算属性
  const companyName = computed(() => {
    return props.invoiceInfo.companyName;
  });

  const companyType = computed(() => {
    return props.invoiceInfo.companyType;
  });

  const companyID = computed(() => {
    return props.invoiceInfo.companyID;
  });

  const invoiceAmount = computed(() => {
    return props.invoiceInfo.invoiceAmount;
  });

  // 格式化数字（保留两位小数）
  function fix(num) {
    if (num === null || num === undefined || isNaN(num)) {
      return 0;
    }
    return Number(Number(num).toFixed(2));
  }

  // 监听表单变化
  watch(
    () => form,
    () => {
      // 不能超越货款
      if (form.ticketPointAmount > props.maxInvent) {
        proxy.$modal.msgError("客户开票金额不能超过订单总货款");
        resetMoney();
        return;
      }
      // 填充票点金额
      form.ticketPointAmount = fix(
        Number(form.ticketPoint) * Number(form.invoiceAmount)
      );
    },
    { deep: true }
  );

  // 更新公司名称查询
  function handleUpdateCompanyName(val) {
    queryCompanyName.value = val;
  }

  // 确认选择公司
  function handleCommitBackCompany(val) {
    form.companyName = val.companyName;
    form.companyID = val.id;
    form.companyType = val.companyType;
  }

  // 作为表单的子元素必须要重写该方法
  function handleProcess() {
    // 先进行表单验证
    return new Promise((resolve, reject) => {
      invoiceFormRef.value.validate((valid) => {
        if (!valid) {
          ElMessage.error("请完善表单信息");
          reject("表单验证失败");
          return;
        }

        // 去除参数
        const submitForm = excludeParams(form);

        let total_out = 0,
          total_in = 0;

        // 客户开票 domain = 1
        if (props.invoiceInfo.domain === 1) {
          const query = {
            id: props.invoiceInfo.isOrderTax,
            companyType: PUBLIC_DICT_TYPE.CUSTOMER,
            // 后端需要传 companyId
            companyId: companyID.value,
          };

          // 先检查一下可不可以开票 即检查是否超过钱
          checkOrderAllinvoice(query)
            .then((res) => {
              if (!res.data) {
                ElMessage.error("检查开票时发现暂无数据");
                reject("检查开票失败");
                return;
              }

              total_out = res.data.totalAmount || 0;
              if (Number(form.invoiceAmount) + total_out > props.maxInvent) {
                ElMessage.error("累计开票金额超过总货款，请修改开票金额！");
                resetMoney();
                reject("开票金额超限");
                return;
              }

              // 组装开票实体
              const body = {
                ...submitForm,
                ...props.invoiceInfo,
              };

              // 添加发票卖出
              addInvoiceOut(body)
                .then(() => {
                  resetOpenTitleInfo();
                  ElMessage.success("客户开票成功~");
                  emit("process");
                  resolve();
                })
                .catch((error) => {
                  reject(error);
                });
            })
            .catch((error) => {
              reject(error);
            });

          // 供应商开票 domain = 2
        } else {
          const query = {
            id: props.invoiceInfo.isOrderTax,
            companyType: PUBLIC_DICT_TYPE.SUPPLIER,
            // 后端需要传 companyId
            companyId: companyID.value,
          };

          checkOrderAllinvoice(query)
            .then((res) => {
              if (!res.data) {
                ElMessage.error("检查开票时发现暂无数据");
                reject("检查开票失败");
                return;
              }

              total_in = res.data.totalAmount || 0;
              if (Number(form.invoiceAmount) + total_in > props.maxInvent) {
                ElMessage.error("累计开票金额超过出厂货款，请修改开票金额！");
                resetMoney();
                reject("开票金额超限");
                return;
              }

              const body = {
                ...submitForm,
                ...props.invoiceInfo,
              };

              // 添加发票买入
              addInvoiceIn(body)
                .then(() => {
                  resetOpenTitleInfo();
                  ElMessage.success("供应商开票成功~");
                  emit("process");
                  resolve();
                })
                .catch((error) => {
                  reject(error);
                });
            })
            .catch((error) => {
              reject(error);
            });
        }
      });
    });
  }

  // 重写关闭逻辑
  function handleReject() {
    return Promise.resolve();
  }

  // 重置金额
  function resetMoney() {
    form.invoiceAmount = 0;
    form.ticketPoint = 0;
    form.ticketPointAmount = 0;
  }

  // 重置表单
  function resetOpenTitleInfo() {
    form.id = null;
    form.invoiceDate = null;
    form.invoiceObject = null;
    form.invoiceAmount = 0;
    form.companyType = null;
    form.companyName = null;
    form.companyID = null;
    form.invoiceCompanyName = null;
    form.ticketPoint = 0;
    form.ticketPointAmount = 0;
    form.isOrderTax = 0;
    form.comments = null;
  }

  // 初始化
  onMounted(() => {
    resetOpenTitleInfo();
    // 填充表单的公司信息
    form.companyName = companyName.value;
  });

  // 暴露方法给父组件
  defineExpose({
    handleProcess,
    handleReject,
  });
</script>

<style scoped lang="scss"></style>
