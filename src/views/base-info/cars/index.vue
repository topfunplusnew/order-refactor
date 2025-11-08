<template>
  <div class="app-container">
    <el-form
      v-show="showSearch"
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="150px">
      <el-form-item
        v-if="searchFieldVisibility.carNo"
        label="车牌"
        prop="carNo">
        <el-input
          v-model="queryParams.carNo"
          placeholder="请输入车牌"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'carNo')" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <search-field-control
          :field-map="searchFieldMap"
          :unique-key="'cars-search-fields'"
          @update:visibility="handleSearchFieldVisibility" />
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button icon="Refresh" @click="resetQuery">刷新</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['system:cars:add']"
          type="danger"
          @click="handleAdd"
          >添加车辆信息</el-button
        >
      </el-col>
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList">
        <template #print>
          <el-tooltip class="item" effect="dark" content="打印" placement="top">
            <el-button circle icon="Printer" @click="printHTML"></el-button>
          </el-tooltip>
        </template>
        <template #export>
          <el-tooltip class="item" effect="dark" content="导出" placement="top">
            <el-button
              v-hasPermi="['system:cars:export']"
              circle
              icon="FolderOpened"
              @click="handleExport"></el-button>
          </el-tooltip>
        </template>
      </right-toolbar>
    </el-row>

    <!-- 虚拟滚动表格 -->
    <div v-loading="loading" style="position: relative">
      <el-table-v2
        :columns="tableV2Columns"
        :data="carsList"
        :width="tableWidth"
        :height="tableHeight"
        :row-height="40"
        fixed
        @row-click="handleRowClick">
      </el-table-v2>
    </div>

    <!-- 隐藏的表格用于打印 -->
    <div
      style="
        position: absolute;
        left: -9999px;
        top: -9999px;
        visibility: hidden;
      ">
      <el-table id="printBox" border :data="carsList">
        <el-table-column
          v-for="column in visibleColumns"
          :key="column.key"
          :label="column.label"
          :prop="column.prop"
          :width="column.width"
          :align="column.align"
          :fixed="column.fixed"
          :class-name="column.className"
          :show-overflow-tooltip="column.showOverflowTooltip"
          :sortable="column.sortable">
          <template #default="scope" v-if="column.slot">
            <template v-if="column.slot === 'action'">
              <el-button link type="primary" @click="checkBankInfo(scope.row)"
                >查看银行卡</el-button
              >
              <el-button
                v-hasPermi="['system:cars:edit']"
                link
                type="primary"
                @click="handleUpdate(scope.row)"
                >编辑</el-button
              >
              <el-button
                v-hasPermi="['system:cars:remove']"
                link
                type="danger"
                @click="handleDelete(scope.row)"
                >删除</el-button
              >
            </template>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <pagination
      v-show="total > 0"
      :total="total"
      :page-sizes="[20, 50, 100, 500, 1000, 10000]"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改外部车辆信息对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="500px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        @keyup.enter="submitForm">
        <el-form-item label="运输类型" prop="carType">
          <el-radio-group v-model="form.carType">
            <el-radio label="陆运">陆运</el-radio>
            <el-radio label="海运">海运</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="form.carType === '陆运'" label="车牌" prop="carNo">
          <el-input
            v-model="form.carNo"
            placeholder="请输入车牌"
            @input="handleCheckInput"
            @blur="handleCheckIsExits" />
        </el-form-item>

        <!-- 陆运司机名称或者 海运公司 -->
        <el-form-item
          :label="form.carType === '陆运' ? '司机' : '海运公司'"
          prop="driver">
          <el-input
            v-model="form.driver"
            :placeholder="
              form.carType === '陆运' ? '请输入司机' : '请输入海运公司'
            "
            @input="handleInputTrim($event, form, 'driver')" />
        </el-form-item>

        <el-form-item
          :label="form.carType === '陆运' ? '司机电话' : '联系电话'"
          prop="tel">
          <el-input
            v-model="form.tel"
            :placeholder="
              form.carType === '陆运' ? '请输入司机电话' : '请输入联系电话'
            "
            @input="handleInputTrim($event, form, 'tel')" />
        </el-form-item>

        <el-form-item label="开户行" prop="bankName">
          <el-row>
            <el-col :span="10">
              <el-input
                v-model="form.bankName"
                placeholder="请输入开户行"
                @input="handleInputTrim($event, form, 'bankName')" />
            </el-col>
            <el-col :span="3">
              <search-option
                title="搜索未绑定的司机银行卡"
                :limit-info="{
                  acountsType: '司机',
                  companyId: 0,
                }"
                :get-data="listBankAccount"
                query-info="acountsName"
                query-label="开户名查找"
                :query-name="queryCars"
                @commitBack="handleCommitBack"
                @update:queryName="handleCommitQueryName">
                <template #table-columns>
                  <el-table-column
                    label="账号类型"
                    align="center"
                    prop="acountsType" />
                  <el-table-column
                    label="开户行"
                    align="center"
                    prop="bankName" />
                  <el-table-column
                    label="开户名"
                    align="center"
                    prop="acountsName" />
                  <el-table-column label="账号" align="center" prop="bankNo" />
                </template>
              </search-option>
            </el-col>
          </el-row>
        </el-form-item>

        <el-form-item label="开户名" prop="acountsName">
          <el-input
            v-model="form.acountsName"
            placeholder="请输入开户名"
            @input="handleInputTrim($event, form, 'acountsName')" />
        </el-form-item>

        <el-form-item label="账号" prop="bankNo">
          <el-input
            v-model="form.bankNo"
            placeholder="请输入账号"
            @input="handleInputTrim($event, form, 'bankNo')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看银行卡信息对话框 -->
    <el-dialog
      v-model="driverBankAccountVisible"
      title="司机银行卡信息"
      width="800px"
      append-to-body
      :close-on-click-modal="false"
      @open="onBankAccountDialogOpen">
      <el-row>
        <el-table
          v-loading="bankAccountLoading"
          :data="bankAccountList"
          border
          height="450px"
          :cell-style="() => ({ padding: '.5px' })">
          <template #append>
            <div class="add-bank-account">
              <el-button
                v-hasPermi="['system:company:add']"
                link
                type="primary"
                icon="Plus"
                @click="handleAddBankAccount"
                >新增银行卡信息</el-button
              >
            </div>
          </template>
          <el-table-column label="账号类型" align="center" prop="acountsType" />
          <el-table-column label="开户行" align="center" prop="bankName" />
          <el-table-column label="开户名" align="center" prop="acountsName" />
          <el-table-column label="账号" align="center" prop="bankNo" />
        </el-table>
        <pagination
          v-show="bankAccountTotal > 0"
          :total="bankAccountTotal"
          v-model:page="bankAccountQuery.pageNum"
          v-model:limit="bankAccountQuery.pageSize"
          @pagination="getBankAccountList" />
      </el-row>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeBankAccountDialog">取消</el-button>
          <el-button type="primary" @click="confirmBankAccountDialog"
            >确定</el-button
          >
        </div>
      </template>
    </el-dialog>

    <!-- 新增银行卡信息对话框 -->
    <el-dialog
      v-model="addBankAccountDialogVisible"
      title="新增银行卡信息"
      width="500px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-form
        ref="bankAccountFormRef"
        :model="bankAccountForm"
        :rules="bankAccountRules"
        label-width="120px">
        <el-form-item label="账号类型" prop="acountsType">
          <el-select
            v-model="bankAccountForm.acountsType"
            placeholder="请选择账号类型"
            style="width: 100%">
            <el-option
              v-for="item in accountTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="公司名称" prop="companyName">
          <el-input
            v-model="bankAccountForm.companyName"
            placeholder="请输入公司名称"
            @input="handleInputTrim($event, bankAccountForm, 'companyName')" />
        </el-form-item>

        <el-form-item label="户名" prop="acountsName">
          <el-input
            v-model="bankAccountForm.acountsName"
            placeholder="请输入户名"
            @input="handleInputTrim($event, bankAccountForm, 'acountsName')" />
        </el-form-item>

        <el-form-item label="银行账号" prop="bankNo">
          <el-input
            v-model="bankAccountForm.bankNo"
            placeholder="请输入银行账号"
            @input="handleInputTrim($event, bankAccountForm, 'bankNo')" />
        </el-form-item>

        <el-form-item label="开户行" prop="bankName">
          <el-input
            v-model="bankAccountForm.bankName"
            placeholder="请输入开户行"
            @input="handleInputTrim($event, bankAccountForm, 'bankName')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button type="primary" @click="submitBankAccountForm"
            >确 定</el-button
          >
          <el-button @click="cancelBankAccountForm">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Cars">
  import {
    ref,
    reactive,
    toRefs,
    watch,
    onMounted,
    getCurrentInstance,
    computed,
    h,
    onBeforeUnmount,
  } from "vue";
  import { ElMessage, ElMessageBox, ElButton } from "element-plus";
  import {
    listCars,
    getCars,
    delCars,
    addCars,
    updateCars,
    checkCarsIsExit,
  } from "@/api/base-info/cars";
  import { listBankAccount, addBankAccount } from "@/api/base-info/bankaccount";
  import { isUsed } from "@/api/base-info/company";
  import { usePrint } from "@/hooks/print";
  import { useColumnVisibility } from "@/hooks/useColumnVisibility";
  import { useSearchOption } from "@/hooks/useSearchOption";
  import { excludeParams, handleInputTrim } from "@/utils/common";
  import { checkPermi } from "@/utils/permission";
  import { INFO_TYPE } from "@/enum/base-info";
  import { formRules } from "./config";
  import { tableColumns } from "./columns";
  import SearchFieldControl from "@/components/SearchFieldControl/index.vue";
  import SearchOption from "@/components/SearchOption/index.vue";
  import RightToolbar from "@/components/RightToolbar/index.vue";

  const { proxy } = getCurrentInstance();

  // 使用打印功能
  const { printHTML } = usePrint("printBox", {
    title: "车辆信息列表",
    landscape: true,
  });

  // 遮罩层
  const loading = ref(true);
  // 选中数组
  const ids = ref([]);
  // 非单个禁用
  const single = ref(true);
  // 非多个禁用
  const multiple = ref(true);
  // 显示搜索条件
  const showSearch = ref(true);
  // 搜索字段显示状态
  const searchFieldVisibility = ref({
    carNo: true,
  });
  // 搜索字段映射（字段名 -> 中文名）
  const searchFieldMap = {
    carNo: "车牌",
  };
  // 总条数
  const total = ref(0);
  // 车辆列表
  const carsList = ref([]);
  // 弹出层标题
  const title = ref("");
  // 是否显示弹出层
  const open = ref(false);
  // 查看银行卡对话框
  const driverBankAccountVisible = ref(false);
  const bankAccountList = ref([]);
  const bankAccountLoading = ref(false);
  const bankAccountTotal = ref(0);
  const bankAccountQuery = ref({
    pageNum: 1,
    pageSize: 20,
  });
  const queryObject = ref({});
  // 新增银行卡对话框
  const addBankAccountDialogVisible = ref(false);
  const bankAccountFormRef = ref();
  // 账户类型选项
  const accountTypeOptions = [
    { value: "己方公司", label: "己方公司" },
    { value: "客户", label: "客户" },
    { value: "供应商", label: "供应商" },
    { value: "司机", label: "司机" },
    { value: "其他", label: "其他" },
  ];
  // 银行卡表单
  const bankAccountForm = reactive({
    id: null,
    companyName: null,
    companyId: null,
    bankName: null,
    acountsName: null,
    bankNo: null,
    acountsType: null,
    amount: null,
    comments: null,
    delFlag: null,
  });
  // 银行卡表单验证规则
  const bankAccountRules = {
    bankNo: [
      {
        required: true,
        message: "银行账号不能为空",
        trigger: "blur",
      },
    ],
    acountsName: [
      {
        required: true,
        message: "账户名称不能为空",
        trigger: "blur",
      },
    ],
    acountsType: [
      {
        required: true,
        message: "账户类型不能为空",
        trigger: "blur",
      },
    ],
    companyName: [
      {
        required: true,
        message: "公司名称不能为空",
        trigger: "blur",
      },
    ],
  };

  const data = reactive({
    // 查询参数
    queryParams: {
      pageNum: 1,
      pageSize: 20,
      carNo: null,
      driver: null,
      tel: null,
      bankName: null,
      carsName: null,
      bankNo: null,
      carsType: null,
      carType: null,
      addtime: null,
      userId: null,
      UserName: null,
      delFlag: null,
    },
    // 表单参数
    form: {
      id: null,
      carNo: null,
      driver: null,
      tel: null,
      bankName: null,
      acountsName: null,
      bankNo: null,
      carType: "陆运", // 默认值
    },
  });

  const { queryParams, form } = toRefs(data);

  // 使用列显隐控制 composable
  const { columns } = useColumnVisibility({
    columns: JSON.parse(JSON.stringify(tableColumns)),
    uniqueKey: "cars-table-columns",
    autoSave: true,
    immediate: true,
  });

  // 计算可见的列（根据 visible 属性过滤）
  const visibleColumns = computed(() => {
    return columns.value.filter((col) => col.visible !== false);
  });

  // 表格宽度和高度
  const tableWidth = ref(1200);
  const tableHeight = ref(600);

  // 表单校验规则（动态处理，需要访问 form.carType）
  const rules = computed(() => {
    const baseRules = { ...formRules };
    // 动态处理车牌号验证
    baseRules.carNo = [
      {
        validator: (rule, value, callback) => {
          if (form.value.carType === "陆运") {
            if (!value) {
              callback(new Error("车牌号不能为空"));
              return;
            }
            const maxLength = 8;
            if (value.length > maxLength) {
              callback(new Error(`车牌长度不能超过${maxLength}位`));
              return;
            }
            const platePattern = /^[\u4e00-\u9fa5]+[A-Za-z0-9]*$/;
            if (!platePattern.test(value)) {
              callback(
                new Error(
                  "车牌号格式不正确，应为省份简称（中文）+ 字母数字组合"
                )
              );
              return;
            }
            callback();
          } else {
            callback();
          }
        },
        trigger: ["blur", "change"],
      },
    ];
    // 动态处理司机/海运公司验证
    baseRules.driver = [
      {
        required: true,
        validator: (rule, value, callback) => {
          const fieldName =
            form.value.carType === "陆运" ? "司机姓名" : "海运公司";
          if (!value) {
            callback(new Error(`${fieldName}不能为空`));
          } else {
            callback();
          }
        },
        trigger: "blur",
      },
    ];
    // 动态处理电话验证
    baseRules.tel = [
      {
        required: true,
        validator: (rule, value, callback) => {
          const fieldName =
            form.value.carType === "陆运" ? "司机电话" : "联系电话";
          if (!value) {
            callback(new Error(`${fieldName}不能为空`));
          } else {
            callback();
          }
        },
        trigger: "blur",
      },
    ];
    return baseRules;
  });

  // 将列配置转换为 el-table-v2 格式
  const tableV2Columns = computed(() => {
    return visibleColumns.value.map((col) => {
      const baseColumn = {
        key: col.key.toString(),
        title: col.label,
        width: col.width || 150,
        align: col.align || "left",
      };

      // 如果是操作列，使用自定义渲染
      if (col.slot === "action") {
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          const buttons = [];

          // 查看银行卡按钮
          buttons.push(
            h(
              ElButton,
              {
                link: true,
                type: "primary",
                onClick: (e) => {
                  e.stopPropagation();
                  checkBankInfo(rowData);
                },
              },
              { default: () => "查看银行卡" }
            )
          );

          // 编辑按钮（需要权限）
          if (checkPermi(["system:cars:edit"])) {
            buttons.push(
              h(
                ElButton,
                {
                  link: true,
                  type: "primary",
                  onClick: (e) => {
                    e.stopPropagation();
                    handleUpdate(rowData);
                  },
                },
                { default: () => "编辑" }
              )
            );
          }

          // 删除按钮（需要权限）
          if (checkPermi(["system:cars:remove"])) {
            buttons.push(
              h(
                ElButton,
                {
                  link: true,
                  type: "danger",
                  onClick: (e) => {
                    e.stopPropagation();
                    handleDelete(rowData);
                  },
                },
                { default: () => "删除" }
              )
            );
          }

          return h(
            "div",
            {
              style: {
                display: "flex",
                gap: "8px",
                justifyContent: "center",
                alignItems: "center",
              },
            },
            buttons
          );
        };
      } else {
        // 普通列使用 dataKey
        baseColumn.dataKey = col.prop;
        // 如果需要显示溢出提示
        if (col.showOverflowTooltip) {
          baseColumn.cellRenderer = ({ cellData }) => {
            return h(
              "div",
              {
                style:
                  "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;",
                title: cellData,
              },
              cellData ?? ""
            );
          };
        }
      }

      // 固定列
      if (col.fixed) {
        baseColumn.fixed = col.fixed;
      }

      return baseColumn;
    });
  });

  // 表单引用
  const queryRef = ref();
  const formRef = ref();

  // SearchOption 相关处理
  const {
    queryName: queryCars,
    handleUpdateQueryName: handleCommitQueryName,
    handleCommitBack: handleCommitBack,
  } = useSearchOption({
    onCommit: (row) => {
      form.value.bankName = row.bankName;
      form.value.bankNo = row.bankNo;
      form.value.acountsName = row.acountsName;
      return true;
    },
  });

  // 查询列表
  function getList() {
    loading.value = true;
    listCars(queryParams.value)
      .then((response) => {
        carsList.value = response.rows;
        total.value = response.total;
        loading.value = false;
      })
      .catch((err) => {
        console.error("查询车辆列表失败", err);
        loading.value = false;
      });
  }

  // 查看银行卡信息
  function checkBankInfo(row) {
    queryObject.value = {
      companyId: row.id,
      companyName: row.carNo,
      acountsType: "司机",
    };
    bankAccountQuery.value.pageNum = 1;
    getBankAccountList();
    driverBankAccountVisible.value = true;
  }

  // 获取银行卡列表
  function getBankAccountList() {
    bankAccountLoading.value = true;
    listBankAccount({
      ...queryObject.value,
      pageNum: bankAccountQuery.value.pageNum,
      pageSize: bankAccountQuery.value.pageSize,
    })
      .then((response) => {
        bankAccountList.value = response.rows;
        bankAccountTotal.value = response.total;
        bankAccountLoading.value = false;
      })
      .catch((err) => {
        console.error("查询银行卡列表失败", err);
        bankAccountLoading.value = false;
      });
  }

  // 银行卡对话框打开时的回调
  function onBankAccountDialogOpen() {
    if (queryObject.value && Object.keys(queryObject.value).length > 0) {
      getBankAccountList();
    }
  }

  // 关闭银行卡对话框
  function closeBankAccountDialog() {
    driverBankAccountVisible.value = false;
  }

  // 确认银行卡对话框
  function confirmBankAccountDialog() {
    driverBankAccountVisible.value = false;
  }

  // 新增银行卡信息
  function handleAddBankAccount() {
    resetBankAccountForm();
    // 填充公司信息
    bankAccountForm.acountsType = "司机";
    bankAccountForm.companyId = queryObject.value.companyId;
    bankAccountForm.companyName = queryObject.value.companyName;
    addBankAccountDialogVisible.value = true;
  }

  // 重置银行卡表单
  function resetBankAccountForm() {
    bankAccountForm.id = null;
    bankAccountForm.companyName = null;
    bankAccountForm.companyId = null;
    bankAccountForm.bankName = null;
    bankAccountForm.acountsName = null;
    bankAccountForm.bankNo = null;
    bankAccountForm.acountsType = null;
    bankAccountForm.amount = null;
    bankAccountForm.comments = null;
    bankAccountForm.delFlag = null;
    proxy.resetForm("bankAccountFormRef");
  }

  // 取消新增银行卡
  function cancelBankAccountForm() {
    addBankAccountDialogVisible.value = false;
    resetBankAccountForm();
  }

  // 提交银行卡表单
  function submitBankAccountForm() {
    bankAccountFormRef.value.validate((valid) => {
      if (valid) {
        const submitData = excludeParams(bankAccountForm);
        addBankAccount(submitData)
          .then(() => {
            proxy.$modal.msgSuccess("新增成功");
            addBankAccountDialogVisible.value = false;
            resetBankAccountForm();
            // 刷新银行卡列表
            getBankAccountList();
          })
          .catch((err) => {
            console.error("新增银行卡失败", err);
          });
      }
    });
  }

  // 车牌号输入处理
  function handleCheckInput(value) {
    // 只有陆运类型才处理车牌号输入
    if (form.value.carType !== "陆运") {
      return;
    }

    // 1. 清除所有空格
    let cleanedValue = value.replace(/\s+/g, "");

    // 2. 车牌号格式校验：省份简称（中文）+ 字母和数字
    const platePattern = /^[\u4e00-\u9fa5]+[A-Za-z0-9]*$/;
    if (cleanedValue && !platePattern.test(cleanedValue)) {
      // 提取有效字符：保留中文字符和字母数字
      const validChars = cleanedValue.match(/[\u4e00-\u9fa5A-Za-z0-9]/g);
      if (validChars) {
        cleanedValue = validChars.join("");
      } else {
        cleanedValue = "";
      }
      ElMessage.warning("车牌号只能包含省份简称（中文）和字母数字");
    }

    // 3. 将字母转为大写
    cleanedValue = cleanedValue.toUpperCase();

    // 4. 限制车牌长度
    const maxLength = 8;
    if (cleanedValue.length > maxLength) {
      ElMessage.warning(`车牌长度不能超过${maxLength}位`);
      cleanedValue = cleanedValue.substring(0, maxLength);
    }

    // 5. 更新表单数据
    form.value.carNo = cleanedValue;
  }

  // 车牌号唯一性检查
  function handleCheckIsExits() {
    // 只有陆运类型且有车牌号时才检查
    if (form.value.carType === "陆运" && form.value.carNo) {
      const exitId = form.value.id;
      if (exitId) {
        // 修改时检查
        checkCarsIsExit(form.value.carNo, exitId)
          .then((res) => {
            if (!res.data) {
              ElMessage.error(
                `检查时出现错误 车牌 ${form.value.carNo} 已存在!`
              );
            }
          })
          .catch((err) => {
            console.error("检查车牌号失败", err);
          });
      } else {
        // 新增时检查
        checkCarsIsExit(form.value.carNo, null)
          .then((res) => {
            if (!res.data) {
              ElMessage.error(`车牌 ${form.value.carNo} 已存在,请修改单据信息`);
            }
          })
          .catch((err) => {
            console.error("检查车牌号失败", err);
          });
      }
    }
  }

  // 取消按钮
  function cancel() {
    open.value = false;
    reset();
  }

  // 表单重置
  function reset() {
    form.value = {
      id: null,
      carNo: null,
      driver: null,
      tel: null,
      bankName: null,
      acountsName: null,
      bankNo: null,
      carType: "陆运", // 默认值
    };
    proxy.resetForm("formRef");
  }

  // 搜索按钮操作
  function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
  }

  // 重置按钮操作
  function resetQuery() {
    proxy.resetForm("queryRef");
    handleQuery();
  }

  // 处理搜索字段显示状态变化
  function handleSearchFieldVisibility(visibilityMap) {
    searchFieldVisibility.value = { ...visibilityMap };
  }

  // 多选框选中数据
  function handleSelectionChange(selection) {
    ids.value = selection.map((item) => item.id);
    single.value = selection.length !== 1;
    multiple.value = !selection.length;
  }

  // 新增按钮操作
  function handleAdd() {
    reset();
    open.value = true;
    title.value = "添加外部车辆信息";
  }

  // 修改按钮操作
  function handleUpdate(row) {
    reset();
    const id = row.id || ids.value;
    getCars(id)
      .then((response) => {
        form.value = response.data;
        open.value = true;
        title.value = "修改外部车辆信息";
      })
      .catch((err) => {
        console.error("获取车辆详情失败", err);
      });
  }

  // 提交按钮
  function submitForm() {
    formRef.value.validate((valid) => {
      if (valid) {
        // 提交前再次校验车牌/柜号长度（仅对陆运）
        if (form.value.carType === "陆运") {
          const maxLength = 8;
          if (form.value.carNo && form.value.carNo.length > maxLength) {
            ElMessage.error(`车牌长度不能超过${maxLength}位`);
            return;
          }
        }

        // 创建提交数据的副本
        let submitData = { ...form.value };

        // 如果是海运类型，移除车牌号字段
        if (form.value.carType === "海运") {
          delete submitData.carNo;
        }

        if (form.value.id != null) {
          // 修改操作
          submitData = excludeParams(submitData);
          // 对于陆运类型才检查车牌号是否存在
          if (form.value.carType === "陆运") {
            checkCarsIsExit(form.value.carNo, form.value.id)
              .then((res) => {
                if (res.data) {
                  updateCars(submitData)
                    .then(() => {
                      proxy.$modal.msgSuccess("修改成功");
                      open.value = false;
                      getList();
                    })
                    .catch((err) => {
                      console.error("更新车辆失败", err);
                    });
                } else {
                  ElMessage.error(
                    "修改时出现错误:该行ID已存在车牌信息,但数据返回不存在"
                  );
                }
              })
              .catch((err) => {
                console.error("检查车牌号失败", err);
              });
          } else {
            // 海运类型直接提交
            updateCars(submitData)
              .then(() => {
                proxy.$modal.msgSuccess("修改成功");
                open.value = false;
                getList();
              })
              .catch((err) => {
                console.error("更新车辆失败", err);
              });
          }
        } else {
          // 新增操作
          // 对于陆运类型才检查车牌号是否存在
          if (form.value.carType === "陆运") {
            checkCarsIsExit(form.value.carNo, null)
              .then((res) => {
                if (!res.data) {
                  ElMessage.error("车牌信息已存在");
                  return;
                }
                submitData = excludeParams(submitData);
                addCars(submitData)
                  .then(() => {
                    proxy.$modal.msgSuccess("新增成功");
                    open.value = false;
                    getList();
                  })
                  .catch((err) => {
                    console.error("添加车辆失败", err);
                  });
              })
              .catch((err) => {
                console.error("检查车牌号失败", err);
              });
          } else {
            // 海运类型直接提交
            submitData = excludeParams(submitData);
            addCars(submitData)
              .then(() => {
                proxy.$modal.msgSuccess("新增成功");
                open.value = false;
                getList();
              })
              .catch((err) => {
                console.error("添加车辆失败", err);
              });
          }
        }
      }
    });
  }

  // 删除按钮操作
  function handleDelete(row) {
    const ids = row.id || ids.value;
    const query = {
      id: ids,
      type: INFO_TYPE.DRIVER,
    };

    ElMessageBox.confirm('是否确认删除编号为"' + ids + '"的数据项？', "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    })
      .then(() => {
        return isUsed(query);
      })
      .then((res) => {
        if (res.data.isUsed) {
          return ElMessageBox.confirm(
            '系统检测该车辆信息:"' +
              ids +
              '"的车辆信息数据在系统中被使用，是否要继续删除?',
            "提示",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            }
          );
        } else {
          return Promise.resolve();
        }
      })
      .then(() => {
        return delCars(ids);
      })
      .then(() => {
        getList();
        proxy.$modal.msgSuccess("删除成功");
      })
      .catch(() => {});
  }

  // 导出按钮操作
  function handleExport() {
    proxy.download(
      "system/cars/export",
      {
        ...queryParams.value,
      },
      `cars_${new Date().getTime()}.xlsx`
    );
  }

  // 行点击事件
  function handleRowClick(row) {
    // 可以在这里添加行点击逻辑
  }

  // 监听运输类型变化，清空车牌号
  watch(
    () => form.value.carType,
    (newVal) => {
      if (newVal === "海运") {
        form.value.carNo = null;
      }
    }
  );

  // 监听 queryObject 变化，自动刷新银行卡列表
  watch(
    queryObject,
    (val) => {
      if (
        val &&
        Object.keys(val).length > 0 &&
        driverBankAccountVisible.value
      ) {
        getBankAccountList();
      }
    },
    { deep: true }
  );

  // 监听搜索表单显隐，更新表格高度
  watch(showSearch, () => {
    updateTableSize();
  });

  // 计算表格宽度和高度
  function updateTableSize() {
    proxy.$nextTick(() => {
      const container = document.querySelector(".app-container");
      if (container) {
        const containerRect = container.getBoundingClientRect();
        tableWidth.value = Math.max(containerRect.width - 40, 1200);
        const searchHeight = showSearch.value ? 80 : 0;
        const toolbarHeight = 50;
        const paginationHeight = 60;
        const padding = 40;
        tableHeight.value = Math.max(
          window.innerHeight -
            searchHeight -
            toolbarHeight -
            paginationHeight -
            padding,
          400
        );
      }
    });
  }

  // 窗口大小变化时更新表格尺寸
  function handleResize() {
    updateTableSize();
  }

  onMounted(() => {
    getList();
    updateTableSize();
    window.addEventListener("resize", handleResize);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("resize", handleResize);
  });
</script>

<style scoped lang="scss">
  .add-bank-account {
    text-align: center;
    padding: 10px 0;
  }
</style>
