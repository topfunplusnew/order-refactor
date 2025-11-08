<template>
  <div class="app-container">
    <el-form
      v-show="showSearch"
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="150px">
      <el-form-item
        v-if="searchFieldVisibility.acountsType"
        label="类型"
        prop="acountsType">
        <el-select
          style="width: 100px"
          v-model="queryParams.acountsType"
          placeholder="请选择">
          <el-option
            v-for="item in accountTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.acountsName"
        label="开户名"
        prop="acountsName">
        <el-input
          v-model="queryParams.acountsName"
          placeholder="请输入开户名"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'acountsName')" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.bankNo"
        label="银行账号"
        prop="bankNo">
        <el-input
          v-model="queryParams.bankNo"
          placeholder="请输入银行账号"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'bankNo')" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <search-field-control
          :field-map="searchFieldMap"
          :unique-key="'bankaccount-search-fields'"
          @update:visibility="handleSearchFieldVisibility" />
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button icon="Refresh" @click="resetQuery">刷新</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['system:bankaccount:add']"
          type="danger"
          @click="handleAdd"
          >新增银行卡信息</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <BankAccountChangeDash />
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
              v-hasPermi="['system:bankaccount:export']"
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
        :data="bankAccountList"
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
      <el-table id="printBox" border :data="bankAccountList">
        <!-- 数据列（排除银行卡操作和操作列，按 key 排序） -->
        <el-table-column
          v-for="column in visibleColumns
            .filter(
              (col) => col.slot !== 'bankOperation' && col.slot !== 'action'
            )
            .sort((a, b) => a.key - b.key)"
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
            <template v-if="column.slot === 'bindStatus'">
              <span v-if="scope.row.companyId === 0" style="color: #138fe1"
                >己方公司银行卡</span
              >
              <span
                v-else-if="scope.row.companyId === -1"
                style="color: #ff5722"
                >该卡未被绑定</span
              >
              <span v-else>已绑定</span>
            </template>
            <template v-else-if="column.slot === 'publicAccount'">
              <span
                v-if="scope.row.isPublicAccount === 0"
                style="color: #138fe1"
                >私户</span
              >
              <span
                v-else-if="scope.row.isPublicAccount === 1"
                style="color: #ff5722"
                >公户</span
              >
              <span v-else>未区分</span>
            </template>
          </template>
        </el-table-column>
        <!-- 动态余额类型列 -->
        <el-table-column
          v-for="type in typeList"
          :key="type"
          :label="type"
          align="center">
          <template #default="scope">
            {{ handleArrayFilter(scope.row.cardTypeBalances, type) }}
          </template>
        </el-table-column>
        <!-- 银行卡操作列 -->
        <el-table-column
          v-for="column in visibleColumns.filter(
            (col) => col.slot === 'bankOperation'
          )"
          :key="column.key"
          :label="column.label"
          :width="column.width"
          :align="column.align"
          :class-name="column.className">
          <template #default="scope">
            <el-button
              link
              type="primary"
              @click="checkBankChangeFlow(scope.row)"
              >变动流水</el-button
            >
          </template>
        </el-table-column>
        <!-- 操作列 -->
        <el-table-column
          v-for="column in visibleColumns.filter(
            (col) => col.slot === 'action'
          )"
          :key="column.key"
          :label="column.label"
          :width="column.width"
          :align="column.align"
          :fixed="column.fixed"
          :class-name="column.className">
          <template #default="scope">
            <el-button
              v-hasPermi="['system:bankaccount:edit']"
              link
              type="primary"
              @click="handleUpdate(scope.row)"
              >编辑</el-button
            >
            <el-button
              v-hasPermi="['system:bankaccount:remove']"
              link
              type="danger"
              @click="handleDelete(scope.row)"
              >删除</el-button
            >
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

    <!-- 添加或修改银行账号对话框 -->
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
        <el-form-item label="账号类型" prop="acountsType">
          <el-select
            v-model="form.acountsType"
            placeholder="请选择账号类型"
            style="width: 100%">
            <el-option
              v-for="item in accountTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"></el-option>
          </el-select>
        </el-form-item>

        <!-- 如果选择了己方公司 还要选择一个公私户类型 -->
        <el-form-item
          v-if="form.acountsType === PUBLIC_DICT_TYPE.SELF_COMPANY"
          label="公私户类型"
          prop="isPublicAccount">
          <el-radio-group v-model="form.isPublicAccount">
            <el-radio :label="1">公户</el-radio>
            <el-radio :label="0">私户</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 如果是司机 要选择车牌号 -->
        <el-form-item
          v-if="form.acountsType === PUBLIC_DICT_TYPE.DRIVER"
          label="车牌号"
          prop="companyName">
          <el-row>
            <el-col :span="20">
              <el-input
                v-model="form.companyName"
                placeholder="请输入车牌号"
                @input="handleInputTrim($event, form, 'companyName')" />
            </el-col>
            <el-col :span="4">
              <search-option
                :limit-info="{}"
                :get-data="listCars"
                query-info="carNo"
                query-label="车牌查找"
                :query-name="queryBankAccount"
                @update:queryName="handleUpdateBankAccount"
                @commitBack="handleCommitBackBankAccount">
                <template #table-columns>
                  <el-table-column label="司机" align="center" prop="driver" />
                  <el-table-column label="车牌号" align="center" prop="carNo" />
                  <el-table-column label="司机电话" align="center" prop="tel" />
                  <el-table-column
                    label="开户名"
                    align="center"
                    prop="acountsName" />
                  <el-table-column label="账号" align="center" prop="bankNo" />
                  <el-table-column
                    label="开户行"
                    align="center"
                    prop="bankName" />
                  <el-table-column
                    label="运输方式"
                    align="center"
                    prop="carType" />
                </template>
              </search-option>
            </el-col>
          </el-row>
        </el-form-item>

        <!-- 车牌 -->
        <el-form-item
          v-if="form.acountsType === PUBLIC_DICT_TYPE.DRIVER"
          label="户名"
          prop="acountsName">
          <el-input
            v-model="form.acountsName"
            placeholder="请输入司机户名"
            @input="handleInputTrim($event, form, 'acountsName')" />
        </el-form-item>

        <el-form-item v-if="isNeed" :label="showLabel" prop="companyName">
          <el-row>
            <el-col :span="10">
              <el-input
                v-model="form.companyName"
                placeholder="请输入"
                @input="handleInputTrim($event, form, 'companyName')" />
            </el-col>
            <!-- 我方员工信息搜索 -->
            <el-col
              v-if="form.acountsType === PUBLIC_DICT_TYPE.EMPLOYEE"
              :span="4">
              <search-option
                :limit-info="{}"
                :get-data="listUser"
                query-label="姓名"
                :query-name="queryUser"
                query-info="trueName"
                @commitBack="handleCommitBackUser"
                @update:queryName="handleQueryUser">
                <template #table-columns>
                  <el-table-column
                    key="nickName"
                    label="员工"
                    align="center"
                    prop="trueName"
                    :show-overflow-tooltip="true" />
                  <el-table-column
                    key="deptName"
                    label="岗位"
                    align="center"
                    prop="postName"
                    :show-overflow-tooltip="true" />
                  <el-table-column
                    label="手机号码"
                    align="center"
                    prop="phonenumber"
                    width="120" />
                  <el-table-column
                    label="在职状态"
                    align="center"
                    prop="state"
                    width="120" />
                  <el-table-column
                    label="入职时间"
                    align="center"
                    prop="startDate"
                    width="120" />
                  <el-table-column
                    label="身份证号码"
                    align="center"
                    prop="iDCard"
                    width="120" />
                  <el-table-column
                    label="性别"
                    align="center"
                    prop="sex"
                    width="120" />
                  <el-table-column
                    label="出生日期"
                    align="center"
                    prop="birthday"
                    width="120" />
                  <el-table-column
                    label="民族"
                    align="center"
                    prop="nation"
                    width="120" />
                  <el-table-column
                    label="政治面貌"
                    align="center"
                    prop="politicalStatus"
                    width="120" />
                  <el-table-column
                    label="婚姻状况"
                    align="center"
                    prop="maritalStatus"
                    width="120" />
                  <el-table-column
                    label="户籍地址"
                    align="center"
                    prop="domicileAddress"
                    width="120" />
                  <el-table-column
                    label="居住地址"
                    align="center"
                    prop="residentialAddress"
                    width="120" />
                  <el-table-column
                    label="紧急联系人"
                    align="center"
                    prop="relationPerson"
                    width="120" />
                  <el-table-column
                    label="紧急联系人电话"
                    align="center"
                    prop="relationPersonTel"
                    width="120" />
                </template>
              </search-option>
            </el-col>
            <el-col
              :span="2"
              v-if="form.acountsType === PUBLIC_DICT_TYPE.EMPLOYEE">
              <el-tooltip
                class="item"
                effect="dark"
                content="若未找到员工可能是您权限不够,请设置权限后再做选择"
                placement="top-start">
                <el-icon class="el-icon-warning" style="color: red" />
              </el-tooltip>
            </el-col>
            <!-- 供应商信息搜索 -->
            <el-col
              v-if="form.acountsType === PUBLIC_DICT_TYPE.SUPPLIER"
              :span="2">
              <search-option
                title="供应商信息"
                :limit-info="{ companyType: '供应商' }"
                :get-data="listCompany"
                @commitBack="handleCommitBackCompanyGive"
                @update:queryName="handleQueryCompanyGive"
                query-info="companyName"
                query-label="公司名称"
                :query-name="queryCompanyGive">
                <template #table-columns>
                  <el-table-column
                    label="供应商"
                    align="center"
                    prop="companyName" />
                  <el-table-column label="地址" align="center" prop="address" />
                </template>
              </search-option>
            </el-col>
            <!-- 客户信息搜索 -->
            <el-col
              v-if="form.acountsType === PUBLIC_DICT_TYPE.CUSTOMER"
              :span="2">
              <search-option
                title="客户信息"
                :limit-info="{ companyType: '客户' }"
                :get-data="listCompany"
                @commitBack="handleCommitBackCompany"
                @update:queryName="handleQueryCompany"
                query-info="companyName"
                query-label="公司名称"
                :query-name="queryCompany">
                <template #table-columns>
                  <el-table-column
                    label="客户"
                    align="center"
                    prop="companyName" />
                  <el-table-column
                    label="老板姓名"
                    align="center"
                    prop="leader" />
                  <el-table-column
                    label="老板电话"
                    align="center"
                    prop="leaderTel" />
                  <el-table-column
                    label="销售经理"
                    align="center"
                    prop="salesManager" />
                </template>
              </search-option>
            </el-col>
          </el-row>
        </el-form-item>

        <!-- 如果不是司机 直接填写开户名 -->
        <el-form-item
          v-if="form.acountsType !== PUBLIC_DICT_TYPE.DRIVER"
          prop="acountsName"
          label="户名">
          <el-input
            v-model="form.acountsName"
            placeholder="请输入开户名"
            @input="handleInputTrim($event, form, 'acountsName')" />
        </el-form-item>

        <el-form-item label="银行账号" prop="bankNo">
          <el-input
            v-model="form.bankNo"
            placeholder="请输入银行账号"
            @input="handleInputTrim($event, form, 'bankNo')" />
        </el-form-item>

        <el-form-item label="开户行" prop="bankName">
          <el-input
            v-model="form.bankName"
            placeholder="请输入开户行"
            @input="handleInputTrim($event, form, 'bankName')" />
        </el-form-item>

        <!-- 我方公司 只有己方公司才会区分 -->
        <el-form-item
          v-if="form.acountsType === PUBLIC_DICT_TYPE.SELF_COMPANY"
          label="我方公司"
          prop="displayName">
          <el-input
            v-model="form.displayName"
            placeholder="请输入我方公司"
            @input="handleInputTrim($event, form, 'displayName')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 银行卡流水 -->
    <el-dialog
      v-model="bankChangeDialogVisible"
      title="银行卡流水"
      width="850px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-row>
        <div>
          <el-form :model="bankAcountQuery" label-width="80px" :inline="true">
            <el-form-item label="开始日期" prop="params.operateDateStartTime">
              <el-date-picker
                v-model="bankAcountQuery.params.operateDateStartTime"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%" />
            </el-form-item>
            <el-form-item label="结束日期" prop="params.operateDateEndTime">
              <el-date-picker
                v-model="bankAcountQuery.params.operateDateEndTime"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="getBankAcountChangeList"
                >搜索</el-button
              >
            </el-form-item>
          </el-form>
        </div>
        <el-table
          :data="bankChangeList"
          style="width: 100%"
          :default-sort="bankChangeDefaultSort"
          @sort-change="handleBankChangeSortChange">
          <el-table-column
            prop="selfBankNo"
            label="我方账号"
            width="180"></el-table-column>
          <el-table-column
            prop="operateDate"
            label="日期"
            width="180"
            sortable="custom"
            :sort-orders="['descending', 'ascending']"></el-table-column>
          <el-table-column prop="payType" label="支付类型"></el-table-column>
          <el-table-column prop="moneyAmount" label="金额"></el-table-column>
        </el-table>
        <pagination
          v-show="bankAcountTotal > 0"
          :total="bankAcountTotal"
          v-model:page="bankAcountQuery.bankAcountTotalPageNum"
          v-model:limit="bankAcountQuery.bankAcountTotalPageSize"
          @pagination="getBankAcountChangeList" />
      </el-row>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitBankChange">确 定</el-button>
          <el-button @click="bankChangeDialogVisible = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="BankAccount">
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
  import {
    ElMessage,
    ElMessageBox,
    ElButton,
    TableV2FixedDir,
  } from "element-plus";
  import {
    listBankAccount,
    getBankAccount,
    addBankAccount,
    updateBankAccount,
    delBankAccount,
  } from "@/api/base-info/bankaccount";
  import { listCompany } from "@/api/base-info/company";
  import { listUser } from "@/api/system/user";
  import { listCars } from "@/api/base-info/cars";
  import { listBankAccountChange } from "@/api/base-info/bankaccountchange";
  import { usePrint } from "@/hooks/print";
  import { useColumnVisibility } from "@/hooks/useColumnVisibility";
  import { useSearchOption } from "@/hooks/useSearchOption";
  import { excludeParams, handleInputTrim } from "@/utils/common";
  import { checkPermi } from "@/utils/permission";
  import { PUBLIC_DICT_TYPE } from "@/enum/common";
  import { formRules, accountTypeOptions } from "./config";
  import { tableColumns } from "./columns";
  import SearchFieldControl from "@/components/SearchFieldControl/index.vue";
  import SearchOption from "@/components/SearchOption/index.vue";
  import RightToolbar from "@/components/RightToolbar/index.vue";
  import BankAccountChangeDash from "./components/BankAccountChangeDash.vue";

  const { proxy } = getCurrentInstance();

  // 使用打印功能
  const { printHTML } = usePrint("printBox", {
    title: "银行卡信息列表",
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
    acountsType: true,
    acountsName: true,
    bankNo: true,
  });
  // 搜索字段映射（字段名 -> 中文名）
  const searchFieldMap = {
    acountsType: "类型",
    acountsName: "开户名",
    bankNo: "银行账号",
  };
  // 总条数
  const total = ref(0);
  // 银行卡列表
  const bankAccountList = ref([]);
  // 类型列表（动态余额类型）
  const typeList = ref([]);
  // 弹出层标题
  const title = ref("");
  // 是否显示弹出层
  const open = ref(false);
  // 银行卡流水弹窗
  const bankChangeDialogVisible = ref(false);
  const bankChangeList = ref([]);
  const currentBankNo = ref("");
  const bankChangeDefaultSort = ref({
    prop: "operateDate",
    order: "descending",
  });
  const bankAcountTotal = ref(0);

  const data = reactive({
    // 查询参数
    queryParams: {
      pageNum: 1,
      pageSize: 20,
      companyName: null,
      companyId: null,
      bankName: null,
      acountsName: null,
      bankNo: null,
      acountsType: null,
      amount: null,
      comments: null,
      delFlag: null,
    },
    // 表单参数
    form: {
      bankNo: "",
      bankName: "",
      acountsName: "",
      companyName: "",
      acountsType: "",
      isPublicAccount: null,
      displayName: "",
      companyId: null,
    },
    // 银行卡流水查询参数
    bankAcountQuery: {
      bankAcountTotalPageNum: 1,
      bankAcountTotalPageSize: 20,
      orderByColumn: "operateDate",
      isAsc: "descending",
      params: {
        operateDateEndTime: null,
        operateDateStartTime: null,
      },
    },
  });

  const { queryParams, form, bankAcountQuery } = toRefs(data);

  // 使用列显隐控制 composable
  const { columns } = useColumnVisibility({
    columns: JSON.parse(JSON.stringify(tableColumns)),
    uniqueKey: "bankaccount-table-columns",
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

  // 表单校验规则（动态处理开户行验证）
  const rules = computed(() => {
    const baseRules = { ...formRules };
    baseRules.bankName = [
      {
        validator: (rule, value, callback) => {
          // 只有当账户类型为己方公司时，开户行才是必填的
          if (form.value.acountsType === PUBLIC_DICT_TYPE.SELF_COMPANY) {
            if (!value || value.trim() === "") {
              callback(new Error("开户行不能为空"));
            } else {
              callback();
            }
          } else {
            callback();
          }
        },
        trigger: "blur",
      },
    ];
    return baseRules;
  });

  // 计算属性
  const isNeed = computed(() => {
    return (
      form.value.acountsType !== PUBLIC_DICT_TYPE.SELF_COMPANY &&
      form.value.acountsType !== PUBLIC_DICT_TYPE.DRIVER
    );
  });

  const showLabel = computed(() => {
    if (form.value.acountsType) {
      const option = accountTypeOptions.find(
        (item) => item.value === form.value.acountsType
      );
      return option ? option.value + "名称" : "公司名称";
    } else {
      return "公司名称";
    }
  });

  // 将列配置转换为 el-table-v2 格式
  const tableV2Columns = computed(() => {
    // 按照原始顺序分离数据列、银行卡操作列和操作列
    const dataColumns = [];
    const bankOperationColumn = [];
    const actionColumn = [];

    // 按照 key 顺序处理列，保持原始顺序
    visibleColumns.value
      .slice()
      .sort((a, b) => a.key - b.key)
      .forEach((col) => {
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

            // 编辑按钮（需要权限）
            if (checkPermi(["system:bankaccount:edit"])) {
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
            if (checkPermi(["system:bankaccount:remove"])) {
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
        } else if (col.slot === "bindStatus") {
          baseColumn.dataKey = "companyId";
          baseColumn.cellRenderer = ({ cellData }) => {
            if (cellData === 0) {
              return h(
                "span",
                { style: { color: "#138fe1" } },
                "己方公司银行卡"
              );
            } else if (cellData === -1) {
              return h("span", { style: { color: "#ff5722" } }, "该卡未被绑定");
            } else {
              return h("span", {}, "已绑定");
            }
          };
        } else if (col.slot === "publicAccount") {
          baseColumn.dataKey = "isPublicAccount";
          baseColumn.cellRenderer = ({ cellData }) => {
            if (cellData === 0) {
              return h("span", { style: { color: "#138fe1" } }, "私户");
            } else if (cellData === 1) {
              return h("span", { style: { color: "#ff5722" } }, "公户");
            } else {
              return h("span", {}, "未区分");
            }
          };
        } else if (col.slot === "bankOperation") {
          baseColumn.dataKey = "id";
          baseColumn.cellRenderer = ({ rowData }) => {
            return h(
              ElButton,
              {
                link: true,
                type: "primary",
                onClick: (e) => {
                  e.stopPropagation();
                  checkBankChangeFlow(rowData);
                },
              },
              { default: () => "变动流水" }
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
          if (col.fixed === "left") {
            baseColumn.fixed = TableV2FixedDir.LEFT;
          } else if (col.fixed === "right") {
            baseColumn.fixed = TableV2FixedDir.RIGHT;
          } else {
            baseColumn.fixed = col.fixed;
          }
        }

        // 根据列类型分类
        if (col.slot === "bankOperation") {
          bankOperationColumn.push(baseColumn);
        } else if (col.slot === "action") {
          actionColumn.push(baseColumn);
        } else {
          dataColumns.push(baseColumn);
        }
      });

    // 添加动态余额类型列
    const balanceColumns = typeList.value.map((type) => ({
      key: `balance_${type}`,
      title: type,
      width: 120,
      align: "center",
      dataKey: "cardTypeBalances",
      cellRenderer: ({ rowData }) => {
        return handleArrayFilter(rowData.cardTypeBalances || [], type);
      },
    }));

    // 按照顺序组合：数据列 -> 动态余额类型列 -> 银行卡操作列 -> 操作列
    return [
      ...dataColumns,
      ...balanceColumns,
      ...bankOperationColumn,
      ...actionColumn,
    ];
  });

  // 表单引用
  const queryRef = ref();
  const formRef = ref();

  // 处理数组过滤器（用于余额类型）
  function handleArrayFilter(values, prop) {
    if (!values || !Array.isArray(values)) {
      return "无数据";
    }
    const target = values.filter((item) => item.bankCardType === prop);
    return target.length === 0 ? "无数据" : target[0].amount;
  }

  // 获取所有的类型
  function getAllTypes(bankAccounts) {
    const types = new Set();
    bankAccounts.forEach((element) => {
      if (element.cardTypeBalances && Array.isArray(element.cardTypeBalances)) {
        element.cardTypeBalances.forEach((item) => {
          types.add(item.bankCardType);
        });
      }
    });
    return Array.from(types);
  }

  // 查询列表
  function getList() {
    loading.value = true;
    listBankAccount(queryParams.value)
      .then((response) => {
        // 先拿到类型列表
        typeList.value = getAllTypes(response.rows);
        bankAccountList.value = response.rows;
        total.value = response.total;
        loading.value = false;
      })
      .catch((err) => {
        console.error("查询银行卡列表失败", err);
        loading.value = false;
      });
  }

  // 银行卡变动流水
  function checkBankChangeFlow(row) {
    currentBankNo.value = row.bankNo;
    listBankAccountChange({
      selfBankNo: row.bankNo,
      orderByColumn: bankAcountQuery.value.orderByColumn,
      isAsc: bankAcountQuery.value.isAsc,
    })
      .then((res) => {
        bankChangeList.value = res.rows;
        bankAcountTotal.value = res.total;
        bankChangeDialogVisible.value = true;
      })
      .catch((err) => {
        console.error("查询银行卡流水失败", err);
        ElMessage.error("查询银行卡流水失败");
      });
  }

  // 分页的请求
  function getBankAcountChangeList() {
    const {
      bankAcountTotalPageNum,
      bankAcountTotalPageSize,
      orderByColumn,
      isAsc,
      params,
    } = bankAcountQuery.value;
    listBankAccountChange({
      selfBankNo: currentBankNo.value,
      pageNum: bankAcountTotalPageNum,
      pageSize: bankAcountTotalPageSize,
      orderByColumn,
      isAsc,
      ...params,
    })
      .then((res) => {
        bankChangeList.value = res.rows;
        bankAcountTotal.value = res.total;
      })
      .catch((err) => {
        console.error("查询银行卡流水失败", err);
        ElMessage.error("查询银行卡流水失败");
      });
  }

  // 银行卡流水排序触发事件
  function handleBankChangeSortChange(column) {
    bankAcountQuery.value.orderByColumn = column.prop;
    bankAcountQuery.value.isAsc = column.order;
    getBankAcountChangeList();
  }

  function submitBankChange() {
    bankChangeDialogVisible.value = false;
  }

  // SearchOption 相关处理
  // 搜索员工信息
  const {
    queryName: queryUser,
    handleUpdateQueryName: handleQueryUser,
    handleCommitBack: handleCommitBackUser,
  } = useSearchOption({
    onCommit: (row) => {
      form.value.companyName = row.trueName;
      form.value.companyId = row.userId;
      return true;
    },
  });

  // 搜索供应商信息
  const {
    queryName: queryCompanyGive,
    handleUpdateQueryName: handleQueryCompanyGive,
    handleCommitBack: handleCommitBackCompanyGive,
  } = useSearchOption({
    onCommit: (row) => {
      form.value.companyName = row.companyName;
      form.value.companyId = row.id;
      return true;
    },
  });

  // 搜索客户信息
  const {
    queryName: queryCompany,
    handleUpdateQueryName: handleQueryCompany,
    handleCommitBack: handleCommitBackCompany,
  } = useSearchOption({
    onCommit: (row) => {
      form.value.companyName = row.companyName;
      form.value.companyId = row.id;
      return true;
    },
  });

  // 搜索银行卡信息（司机）
  const {
    queryName: queryBankAccount,
    handleUpdateQueryName: handleUpdateBankAccount,
    handleCommitBack: handleCommitBackBankAccount,
  } = useSearchOption({
    onCommit: (row) => {
      form.value.companyId = row.id;
      form.value.companyType = "司机";
      form.value.companyName = row.carNo;
      return true;
    },
  });

  // 取消按钮
  function cancel() {
    open.value = false;
    reset();
  }

  // 表单重置
  function reset() {
    form.value = {
      id: null,
      companyName: null,
      companyId: null,
      bankName: null,
      isPublicAccount: null,
      acountsName: null,
      bankNo: null,
      acountsType: null,
      amount: null,
      comments: null,
      delFlag: null,
      displayName: null,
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
    title.value = "新增银行卡信息";
  }

  // 修改按钮操作
  function handleUpdate(row) {
    reset();
    const id = row.id || ids.value;
    getBankAccount(id)
      .then((response) => {
        form.value = response.data;
        open.value = true;
        title.value = "修改银行卡信息";
      })
      .catch((err) => {
        console.error("获取银行卡详情失败", err);
      });
  }

  // 提交按钮
  function submitForm() {
    formRef.value.validate((valid) => {
      if (valid) {
        // 如果id不为空 那么就是修改操作
        if (form.value.id != null) {
          const submitData = excludeParams(form.value);
          updateBankAccount(submitData)
            .then(() => {
              proxy.$modal.msgSuccess("修改成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("更新银行卡失败", err);
            });
        } else {
          // 否则就是添加操作
          const submitData = excludeParams(form.value);
          // 如果不填公司id
          if (!submitData.companyId) {
            // 如果是己方公司
            if (submitData.acountsType === PUBLIC_DICT_TYPE.SELF_COMPANY) {
              submitData.companyId = 0;
              // 填充公司名称为己方公司
              submitData.companyName = PUBLIC_DICT_TYPE.SELF_COMPANY;
            } else {
              // 其他银行卡填充-1 表示还没绑定
              submitData.companyId = -1;
            }
          }
          // 添加银行卡信息
          addBankAccount(submitData)
            .then(() => {
              proxy.$modal.msgSuccess("新增成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("添加银行卡失败", err);
            });
        }
      }
    });
  }

  // 删除按钮操作
  function handleDelete(row) {
    const ids = row.id || ids.value;
    ElMessageBox.confirm(
      '是否确认删除银行账号编号为"' + ids + '"的数据项？',
      "提示",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    )
      .then(() => {
        return delBankAccount(ids);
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
      "system/bankAccount/export",
      {
        ...queryParams.value,
      },
      `bankAccount_${new Date().getTime()}.xlsx`
    );
  }

  // 行点击事件
  function handleRowClick(row) {
    // 可以在这里添加行点击逻辑
  }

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

<style scoped lang="scss"></style>
