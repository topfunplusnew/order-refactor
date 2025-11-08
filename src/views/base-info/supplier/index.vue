<template>
  <div class="app-container">
    <el-form
      v-show="showSearch"
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="150px">
      <el-form-item
        v-if="searchFieldVisibility.companyName"
        label="供应商名称"
        prop="companyName">
        <el-input
          v-model="queryParams.companyName"
          placeholder="请输入供应商名称"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'companyName')" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.relationName"
        label="联系人"
        prop="relationName">
        <el-input
          v-model="queryParams.relationName"
          placeholder="请输入联系人名称"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'relationName')" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <search-field-control
          :field-map="searchFieldMap"
          :unique-key="'supplier-search-fields'"
          @update:visibility="handleSearchFieldVisibility" />
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button icon="Refresh" @click="resetQuery">刷新</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['system:supplier:add']"
          type="danger"
          @click="handleAdd"
          >新增供应商信息</el-button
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
              v-hasPermi="['system:company:export']"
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
        :data="companyList"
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
      <el-table id="printBox" border :data="companyList">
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
              <el-button link type="primary" @click="jumpBankNo(scope.row)"
                >银行卡号</el-button
              >
              <el-button
                v-hasPermi="['system:company:edit']"
                link
                type="primary"
                @click="handleUpdate(scope.row)"
                >编辑</el-button
              >
              <el-button
                v-hasPermi="['system:company:remove']"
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

    <!-- 添加或修改供应商信息对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="54%"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        @keyup.enter="submitForm">
        <el-row :gutter="4">
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="companyName">
              <el-input
                v-model="form.companyName"
                placeholder="请输入供应商名称"
                @input="handleInputTrim($event, form, 'companyName')"
                @blur="handleCheckIsExits" />
            </el-form-item>
            <el-form-item label="供应商电话" prop="relationTel">
              <el-input
                v-model="form.relationTel"
                placeholder="请输入联系人电话"
                @input="handleInputTrim($event, form, 'relationTel')" />
            </el-form-item>
            <el-form-item label="联系人" prop="relationName">
              <el-input
                v-model="form.relationName"
                placeholder="请输入联系人"
                @input="handleInputTrim($event, form, 'relationName')" />
            </el-form-item>
            <el-form-item label="老板姓名" prop="leader">
              <el-input
                v-model="form.leader"
                placeholder="请输入老板姓名"
                @input="handleInputTrim($event, form, 'leader')" />
            </el-form-item>
            <el-form-item label="老板电话" prop="leaderTel">
              <el-input
                v-model="form.leaderTel"
                placeholder="请输入联系人电话"
                @input="handleInputTrim($event, form, 'leaderTel')" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="省" prop="province">
              <el-select
                v-model="form.province"
                placeholder="请选择省"
                @change="changeProvince">
                <el-option
                  v-for="item in provinceList"
                  :key="item.code"
                  :label="item.name"
                  :value="item.name"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="市县" prop="city">
              <el-select
                v-model="form.city"
                placeholder="请选择市"
                @change="changeCity">
                <el-option
                  v-for="item in cityList"
                  :key="item.code"
                  :label="item.name"
                  :value="item.name"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="乡镇" prop="county">
              <el-input
                v-model="form.county"
                placeholder="请输入乡镇"
                @input="handleInputTrim($event, form, 'county')" />
            </el-form-item>
            <el-form-item label="地址" prop="address">
              <el-input
                v-model="form.address"
                placeholder="请输入地址"
                @input="handleInputTrim($event, form, 'address')" />
            </el-form-item>
            <el-form-item label="备注" prop="comments">
              <el-input
                v-model="form.comments"
                placeholder="请输入备注"
                @input="handleInputTrim($event, form, 'comments')" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 银行卡对话框 -->
    <el-dialog
      v-model="dialogFormVisible"
      title="银行卡号"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-form :model="currentInfo">
        <el-row :gutter="4" style="text-align: center">
          <span style="font-weight: bolder; font-size: 18px">{{
            currentInfo.companyName
          }}</span>
        </el-row>
      </el-form>
      <br />
      <el-divider>已绑定银行卡</el-divider>
      <div
        class="add-bank-account"
        style="text-align: center; margin-bottom: 10px">
        <el-button
          v-hasPermi="['system:company:add']"
          link
          type="primary"
          icon="Plus"
          @click="handleAddBankAccount"
          >新增银行卡信息</el-button
        >
      </div>
      <el-row>
        <el-table
          v-loading="loading"
          :data="singleInfo"
          @selection-change="handleSelectionChange">
          <el-table-column label="户名" align="center" prop="acountsName" />
          <el-table-column label="银行卡号" align="center" prop="bankNo" />
          <el-table-column label="开户行" align="center" prop="bankName" />
          <el-table-column label="公司名称" align="center" prop="companyName" />
          <el-table-column
            label="操作"
            align="center"
            class-name="small-padding fixed-width"
            width="180">
            <template #default="scope">
              <el-button link type="primary" @click="handleEditBank(scope.row)"
                >修改</el-button
              >
              <el-button
                v-hasPermi="['system:company:remove']"
                link
                type="danger"
                @click="handleDeleteBank(scope.row)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-row>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取 消</el-button>
          <el-button type="primary" @click="dialogFormVisible = false"
            >确 定</el-button
          >
        </div>
      </template>
      <pagination
        v-show="bankTotal > 0"
        :total="bankTotal"
        v-model:page="bankPageNum"
        v-model:limit="bankPageSize"
        @pagination="getBankList" />
    </el-dialog>

    <!-- 设置默认银行卡对话框 -->
    <el-dialog
      v-model="addDefaultCardVisible"
      title="设置默认银行卡"
      width="500px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-table
        ref="defaultCardTable"
        v-loading="loading"
        border
        :data="singleInfo"
        height="300px"
        @selection-change="handleDefaultCardSelectionChange"
        @row-click="handleDefaultCardRowClick">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="账户类型" align="center" prop="acountsType" />
        <el-table-column
          label="开户名称(户名)"
          align="center"
          prop="acountsName" />
        <el-table-column label="账号(银行账号)" align="center" prop="bankNo" />
        <el-table-column label="开户行" align="center" prop="bankName" />
        <el-table-column label="公司名称" align="center" prop="companyName" />
        <el-table-column
          label="操作"
          align="center"
          class-name="small-padding fixed-width"
          fixed="right">
          <template #default="scope">
            <el-button
              link
              type="primary"
              @click.stop="handleEditBank(scope.row)"
              >修改</el-button
            >
            <el-button
              v-hasPermi="['system:company:remove']"
              link
              type="danger"
              @click.stop="handleDeleteBankaccount(scope.row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSetDefaultCard"
            >设置默认</el-button
          >
          <el-button @click="addDefaultCardVisible = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 新增银行卡对话框 -->
    <el-dialog
      v-model="addBankDialogVisible"
      title="新增银行卡信息"
      width="50%"
      append-to-body
      :close-on-click-modal="false"
      :close-on-press-escape="false">
      <el-form
        ref="addBankFormRef"
        :model="addBankForm"
        :rules="addBankRules"
        label-width="120px">
        <el-form-item label="账号类型" prop="acountsType">
          <el-select
            v-model="addBankForm.acountsType"
            placeholder="请选择账号类型"
            style="width: 100%">
            <el-option
              v-for="item in acountsTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="公司名称" prop="companyName">
          <el-input
            v-model="addBankForm.companyName"
            placeholder="请输入公司名称" />
        </el-form-item>
        <el-form-item label="户名" prop="acountsName">
          <el-row :gutter="8" align="middle">
            <el-col :span="22">
              <el-input
                v-model="addBankForm.acountsName"
                placeholder="请输入户名" />
            </el-col>
            <el-col :span="2">
              <search-option
                :limit-info="{
                  acountsType: addBankForm.acountsType,
                }"
                :get-data="listBankAccount"
                query-info="acountsName"
                query-label="户名查找"
                :query-name="querySourceSelfAccount"
                @update:queryName="handleUpdateSourceSelfAccount"
                @commitBack="handleCommitBackSourceSelfAccount">
                <template #table-columns>
                  <el-table-column
                    label="账户类型"
                    align="center"
                    prop="acountsType" />
                  <el-table-column
                    label="己方公司"
                    align="center"
                    prop="displayName" />
                  <el-table-column
                    label="开户名称(户名)"
                    align="center"
                    prop="acountsName" />
                  <el-table-column
                    label="账号(银行账号)"
                    align="center"
                    prop="bankNo"
                    width="200" />
                  <el-table-column
                    label="开户行"
                    align="center"
                    prop="bankName" />
                  <el-table-column
                    label="公司名称"
                    align="center"
                    prop="companyName" />
                </template>
              </search-option>
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item label="银行账号" prop="bankNo">
          <el-input v-model="addBankForm.bankNo" placeholder="请输入银行账号" />
        </el-form-item>
        <el-form-item label="开户行" prop="bankName">
          <el-input v-model="addBankForm.bankName" placeholder="请输入开户行" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button type="primary" @click="submitAddBankForm">确 定</el-button>
          <el-button @click="cancelAddBank">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 银行卡编辑对话框 -->
    <el-dialog
      v-model="editBankDialogVisible"
      title="编辑银行卡信息"
      width="500px"
      append-to-body
      :close-on-click-modal="false">
      <el-form
        ref="editBankFormRef"
        :model="editBankForm"
        :rules="editBankRules"
        label-width="100px">
        <el-form-item label="账户类型" prop="acountsType">
          <el-select
            v-model="editBankForm.acountsType"
            placeholder="请选择账户类型"
            style="width: 100%">
            <el-option
              v-for="item in acountsTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="账户名" prop="acountsName">
          <el-input
            v-model="editBankForm.acountsName"
            placeholder="请输入账户名"></el-input>
        </el-form-item>
        <el-form-item label="银行卡号" prop="bankNo">
          <el-input
            v-model="editBankForm.bankNo"
            placeholder="请输入银行卡号"></el-input>
        </el-form-item>
        <el-form-item label="开户行" prop="bankName">
          <el-input
            v-model="editBankForm.bankName"
            placeholder="请输入开户行"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="editBankDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submitEditBank">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Supplier">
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
    checkSupplierIsExit,
    listCompany,
    getCompany,
    addCompany,
    updateCompany,
    delCompany,
    isUsed,
  } from "@/api/base-info/company";
  import {
    listBankAccount,
    delBankAccount,
    updateBankAccount,
    addBankAccount,
    setDefault,
  } from "@/api/base-info/bankaccount";
  import { usePrint } from "@/hooks/print";
  import { useSearchOption } from "@/hooks/useSearchOption";
  import { useColumnVisibility } from "@/hooks/useColumnVisibility";
  import { INFO_TYPE } from "@/enum/base-info";
  import { PUBLIC_DICT_TYPE } from "@/enum/common";
  import { excludeParams, handleInputTrim } from "@/utils/common";
  import { checkPermi } from "@/utils/permission";
  import {
    formRules,
    editBankRules as editBankRulesConfig,
    addBankRules as addBankRulesConfig,
  } from "./config";
  import { tableColumns } from "./columns";
  import SearchOption from "@/components/SearchOption/index.vue";
  import SearchFieldControl from "@/components/SearchFieldControl/index.vue";
  import _ from "lodash";

  const { proxy } = getCurrentInstance();

  // 使用打印功能
  const { printHTML } = usePrint("printBox", {
    title: "供应商信息列表",
    landscape: true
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
    companyName: true,
    relationName: true,
  });
  // 搜索字段映射（字段名 -> 中文名）
  const searchFieldMap = {
    companyName: "供应商名称",
    relationName: "联系人",
  };
  // 总条数
  const total = ref(0);
  // 供应商信息表格数据
  const companyList = ref([]);
  // 弹出层标题
  const title = ref("");
  // 是否显示弹出层
  const open = ref(false);
  // 银行卡对话框
  const dialogFormVisible = ref(false);
  // 设置默认银行卡对话框
  const addDefaultCardVisible = ref(false);
  // 银行卡编辑对话框
  const editBankDialogVisible = ref(false);
  // 新增银行卡对话框
  const addBankDialogVisible = ref(false);

  const data = reactive({
    // 查询参数
    queryParams: {
      pageNum: 1,
      pageSize: 20,
      companyName: null,
      relationName: null,
      relationTel: null,
      address: null,
      bankName: null,
      acountsName: null,
      bankNo: null,
      surplusMoney: null,
      companyType: PUBLIC_DICT_TYPE.SUPPLIER,
      salesman: null,
      leader: null,
      leaderTel: null,
      region: null,
      salesManager: null,
      province: null,
      city: null,
      county: null,
      comments: null,
      addtime: null,
      userId: null,
      UserName: null,
      delFlag: null,
    },
    // 表单参数
    form: {},
    // 表单校验规则（从 config.js 导入）
    rules: formRules,
    // 点击弹窗出来的搜索信息
    currentInfo: {
      companyType: PUBLIC_DICT_TYPE.SUPPLIER,
      relationName: "",
      bankNo: "",
      bankName: "",
      acountsName: "",
    },
    // 指定用户的信息银行卡相关信息
    singleInfo: [],
    // 银行卡编辑表单
    editBankForm: {
      id: null,
      companyId: null,
      acountsType: "",
      acountsName: "",
      bankNo: "",
      bankName: "",
    },
    // 银行卡编辑表单校验（从 config.js 导入）
    editBankRules: editBankRulesConfig,
    // 新增银行卡表单
    addBankForm: {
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
    },
    // 新增银行卡表单校验（从 config.js 导入）
    addBankRules: addBankRulesConfig,
    // 账户类型选项（使用枚举）
    acountsTypeOptions: [
      {
        value: PUBLIC_DICT_TYPE.SELF_COMPANY,
        label: PUBLIC_DICT_TYPE.SELF_COMPANY,
      },
      {
        value: PUBLIC_DICT_TYPE.CUSTOMER,
        label: PUBLIC_DICT_TYPE.CUSTOMER,
      },
      {
        value: PUBLIC_DICT_TYPE.SUPPLIER,
        label: PUBLIC_DICT_TYPE.SUPPLIER,
      },
      {
        value: PUBLIC_DICT_TYPE.DRIVER,
        label: PUBLIC_DICT_TYPE.DRIVER,
      },
      {
        value: PUBLIC_DICT_TYPE.OTHER,
        label: PUBLIC_DICT_TYPE.OTHER,
      },
    ],
  });

  const {
    queryParams,
    form,
    rules,
    currentInfo,
    singleInfo,
    editBankForm,
    editBankRules,
    addBankForm,
    addBankRules,
    acountsTypeOptions,
  } = toRefs(data);

  // 使用列显隐控制 composable
  const { columns } = useColumnVisibility({
    columns: JSON.parse(JSON.stringify(tableColumns)),
    uniqueKey: "supplier-table-columns",
    autoSave: true,
    immediate: true,
  });

  // 户名搜索相关 - 使用 composable（需要在 addBankForm 定义后使用）
  const {
    queryName: querySourceSelfAccount,
    handleUpdateQueryName: handleUpdateSourceSelfAccount,
    handleCommitBack: handleCommitBackSourceSelfAccount,
  } = useSearchOption({
    formData: addBankForm,
    fieldMapping: {
      acountsName: "acountsName",
      bankNo: "bankNo",
      bankName: "bankName",
      companyName: "companyName",
      acountsType: "acountsType",
    },
    // 可以在这里添加自定义逻辑，例如：
    // onCommit: (row) => {
    //   // 进行各种判断
    //   if (row.status === 'disabled') {
    //     ElMessage.warning('该银行卡已禁用')
    //     return false // 返回 false 不显示默认成功提示
    //   }
    //   // 自动填充会执行，也可以在这里添加其他逻辑
    //   return true
    // },
    successMessage: "已选择银行卡信息",
  });

  // 计算可见的列（根据 visible 属性过滤）
  const visibleColumns = computed(() => {
    return columns.value.filter((col) => col.visible !== false);
  });

  // 表格宽度和高度
  const tableWidth = ref(1200);
  const tableHeight = ref(600);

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
        baseColumn.cellRenderer = ({ rowData }) => {
          const buttons = [];

          // 银行卡号按钮（无需权限）
          buttons.push(
            h(
              ElButton,
              {
                link: true,
                type: "primary",
                onClick: (e) => {
                  e.stopPropagation();
                  jumpBankNo(rowData);
                },
              },
              { default: () => "银行卡号" }
            )
          );

          // 编辑按钮（需要权限）
          if (checkPermi(["system:company:edit"])) {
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
          if (checkPermi(["system:company:remove"])) {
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

  // 行点击事件
  function handleRowClick(row) {
    // 可以在这里添加行点击逻辑
  }

  // 省市县
  const provinceList = ref([]);
  const cityList = ref([]);
  const districtList = ref([]);
  const formLabelWidth = ref("120px");

  // 默认银行卡列表的id
  const currentID = ref("");
  const bankTotal = ref(0);
  const bankPageSize = ref(20);
  const bankPageNum = ref(1);
  // 选中的默认银行卡
  const selectedDefaultCard = ref(null);

  // 表单引用
  const queryRef = ref();
  const formRef = ref();
  const editBankFormRef = ref();
  const addBankFormRef = ref();
  const defaultCardTable = ref();

  // 编辑银行卡信息
  function handleEditBank(row) {
    editBankForm.value = {
      id: row.id,
      companyId: row.companyId || currentInfo.value.id,
      acountsType: row.acountsType || PUBLIC_DICT_TYPE.SUPPLIER,
      acountsName: row.acountsName,
      bankNo: row.bankNo,
      bankName: row.bankName,
    };
    editBankDialogVisible.value = true;
  }

  // 提交银行卡编辑
  function submitEditBank() {
    editBankFormRef.value.validate((valid) => {
      if (valid) {
        const formData = excludeParams(editBankForm.value);
        updateBankAccount(formData).then(() => {
          proxy.$modal.msgSuccess("修改成功");
          editBankDialogVisible.value = false;
          getBankList();
        });
      }
    });
  }

  // 刷新已绑定银行卡列表
  function handleRefresh() {
    getBankList();
  }

  // 添加银行卡信息
  function handleAddBankAccount() {
    resetAddBankForm();
    // 填充公司信息 公司类型和id
    // 优先使用传入的 companyType，如果没有则使用 currentInfo 中的类型
    addBankForm.value.acountsType =
      currentInfo.value.companyType ||
      currentInfo.value.acountsType ||
      PUBLIC_DICT_TYPE.SUPPLIER;
    addBankForm.value.companyId =
      currentInfo.value.id || currentInfo.value.companyId;
    addBankForm.value.companyName = currentInfo.value.companyName;
    // 打开弹窗
    addBankDialogVisible.value = true;
  }

  // 重置新增银行卡表单
  function resetAddBankForm() {
    addBankForm.value = {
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
    };
    proxy.resetForm("addBankFormRef");
  }

  // 取消新增银行卡
  function cancelAddBank() {
    addBankDialogVisible.value = false;
    resetAddBankForm();
  }

  // 提交新增银行卡表单
  function submitAddBankForm() {
    addBankFormRef.value.validate((valid) => {
      if (valid) {
        // 排除不需要的字段
        const formData = excludeParams(addBankForm.value);
        addBankAccount(formData).then(() => {
          proxy.$modal.msgSuccess("新增成功");
          addBankDialogVisible.value = false;
          handleRefresh();
        });
      }
    });
  }

  // 删除已绑定银行卡
  function handleDeleteBank(row) {
    ElMessageBox.confirm("是否确认删除该银行卡信息？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    })
      .then(() => {
        return delBankAccount(row.id);
      })
      .then(() => {
        proxy.$modal.msgSuccess("删除成功");
        getBankList();
      })
      .catch(() => {});
  }

  // 搜索银行卡
  function handleSearchBank() {
    ElMessage.info("搜索银行卡功能待实现");
  }

  // 城市变化
  function changeProvince(e) {
    provinceList.value.forEach((item) => {
      if (item.name === e) {
        cityList.value = item.areaList || [];
      }
    });
  }

  function changeCity(e) {
    cityList.value.forEach((item) => {
      if (item.name === e) {
        districtList.value = item.areaList || [];
      }
    });
  }

  // 点击银行卡后弹窗
  function jumpBankNo(row) {
    currentID.value = row.id;
    // 封装要展示的对象
    Object.assign(currentInfo.value, {
      relationName: row.relationName,
      id: row.id,
      relationTel: row.relationTel,
      address: row.address,
      surplusMoney: row.surplusMoney,
      salesman: row.salesman,
      leader: row.leader,
      leaderTel: row.leaderTel,
      region: row.region,
      salesManager: row.salesManager,
      province: row.province,
      city: row.city,
      county: row.county,
      comments: row.comments,
      companyName: row.companyName,
      companyType: PUBLIC_DICT_TYPE.SUPPLIER,
    });
    // 搜索条件
    const query = {
      companyId: row.id,
      acountsType: PUBLIC_DICT_TYPE.SUPPLIER,
      pageNum: bankPageNum.value,
      pageSize: bankPageSize.value,
    };
    // 查询某供应商信息 账户名称应该是公司名称
    listBankAccount(query).then((res) => {
      singleInfo.value = res.rows;
      bankTotal.value = res.total;
      dialogFormVisible.value = true;
    });
  }

  // 查询已经绑定的银行卡信息
  function getBankList() {
    listBankAccount({
      companyId: currentID.value,
      acountsType: PUBLIC_DICT_TYPE.SUPPLIER,
      pageNum: bankPageNum.value,
      pageSize: bankPageSize.value,
    }).then((res) => {
      singleInfo.value = res.rows;
      bankTotal.value = res.total;
    });
  }

  // 删除用户已绑定的某张银行卡信息
  function handleDeleteBankaccount(row) {
    delBankAccount(row.id).then(() => {
      ElMessage.success("删除成功~");
      addDefaultCardVisible.value = false;
      getList();
    });
  }

  // 设置默认银行卡 - 打开对话框
  function addDefaultCard(row) {
    // 如果还没有添加过银行卡信息
    // 先查询
    listBankAccount({
      companyId: currentInfo.value.id,
      acountsType: PUBLIC_DICT_TYPE.SUPPLIER,
    }).then((res) => {
      if (res.rows.length === 0) {
        ElMessageBox.confirm("您还没有设置银行卡信息，是否前往设置?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            dialogFormVisible.value = false;
            proxy.$router.push("/baseInfo/bankaccount");
          })
          .catch(() => {
            ElMessage.info("已取消前往设置");
          });
      } else {
        singleInfo.value = res.rows;
        addDefaultCardVisible.value = true;
      }
    });
  }

  // 默认银行卡选择变化
  function handleDefaultCardSelectionChange(selection) {
    if (selection.length > 0) {
      selectedDefaultCard.value = selection[0];
    } else {
      selectedDefaultCard.value = null;
    }
  }

  // 默认银行卡行点击
  function handleDefaultCardRowClick(row) {
    // 点击行时自动选中
    if (defaultCardTable.value) {
      defaultCardTable.value.toggleRowSelection(row);
    }
  }

  // 设置默认银行卡
  function handleSetDefaultCard() {
    if (!selectedDefaultCard.value) {
      ElMessage.warning("请选择要设置为默认的银行卡");
      return;
    }
    const formData = excludeParams(selectedDefaultCard.value);
    setDefault({
      ...formData,
      acountsType: PUBLIC_DICT_TYPE.SUPPLIER + "默认",
    }).then(() => {
      ElMessage.success("设置成功~");
      dialogFormVisible.value = false;
      addDefaultCardVisible.value = false;
      getList();
    });
  }

  // 打印功能已在 usePrint composable 中定义，直接使用 printHTML 即可

  /** 查询供应商信息列表 */
  function getList() {
    loading.value = true;
    listCompany(queryParams.value).then((response) => {
      companyList.value = response.rows;
      total.value = response.total;
      loading.value = false;
    });
  }

  // 检测是否已经存在
  function handleCheckIsExits() {
    if (form.value.companyName) {
      const exitId = _.cloneDeep(form.value.id);
      if (exitId) {
        checkSupplierIsExit(form.value.companyName, exitId).then((res) => {
          if (!res.data) {
            ElMessage.error(`检查时出现错误 ${form.value.companyName} 已存在!`);
          }
        });
      } else {
        checkSupplierIsExit(form.value.companyName, null).then((res) => {
          if (!res.data) {
            ElMessage.error(
              `供应商 ${form.value.companyName} 已存在,请修改单据信息`
            );
          }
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
      companyName: null,
      relationName: null,
      relationTel: null,
      address: null,
      bankName: null,
      acountsName: null,
      bankNo: null,
      surplusMoney: null,
      companyType: PUBLIC_DICT_TYPE.SUPPLIER,
      salesman: null,
      leader: null,
      leaderTel: null,
      region: null,
      salesManager: null,
      province: null,
      city: null,
      county: null,
      comments: null,
      addtime: null,
      userId: null,
      UserName: null,
      updateTime: null,
      delFlag: null,
    };
    proxy.resetForm("formRef");
  }

  /** 搜索按钮操作 */
  function handleQuery() {
    queryParams.value.pageNum = 1;
    getList();
  }

  /** 重置按钮操作 */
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

  /** 新增按钮操作 */
  function handleAdd() {
    reset();
    open.value = true;
    title.value = "添加供应商信息";
  }

  /** 修改按钮操作 */
  function handleUpdate(row) {
    reset();
    const id = row.id || ids.value;
    getCompany(id, PUBLIC_DICT_TYPE.SUPPLIER).then((response) => {
      form.value = response.data;
      // 处理省市县数据
      if (form.value.province) {
        changeProvince(form.value.province);
      }
      if (form.value.city) {
        changeCity(form.value.city);
      }
      open.value = true;
      title.value = "修改供应商信息";
    });
  }

  /** 提交按钮 */
  function submitForm() {
    formRef.value.validate((valid) => {
      if (valid) {
        if (form.value.id != null) {
          form.value.delFlag = null;
          form.value.addtime = null;
          form.value.updateTime = null;
          form.value.userId = null;
          checkSupplierIsExit(form.value.companyName, form.value.id).then(
            (res) => {
              if (res.data) {
                updateCompany(form.value).then(() => {
                  proxy.$modal.msgSuccess("修改成功");
                  open.value = false;
                  getList();
                });
              } else {
                ElMessage.error(
                  "修改时出现错误:该行ID已存在供应商信息,但数据返回不存在"
                );
              }
            }
          );
        } else {
          form.value.delFlag = null;
          form.value.addtime = null;
          form.value.updateTime = null;
          form.value.userId = null;
          // 校验供应商是否已经存在
          checkSupplierIsExit(form.value.companyName, null).then((res) => {
            if (!res.data) {
              ElMessage.error("供应商已存在,不允许新增!");
              return;
            }
            addCompany(form.value).then(() => {
              proxy.$modal.msgSuccess("新增成功");
              open.value = false;
              getList();
            });
          });
        }
      }
    });
  }

  /** 删除按钮操作 */
  function handleDelete(row) {
    const deleteIds = row.id || ids.value;
    const query = {
      id: deleteIds,
      type: INFO_TYPE.SUPPLIER,
    };
    // 弹窗删除
    ElMessageBox.confirm(
      '是否确认删除编号为"' + deleteIds + '"的数据项？',
      "提示",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    )
      .then(() => {
        // 检查是否被使用
        return isUsed(query);
      })
      .then((res) => {
        if (res.data && res.data.isUsed) {
          // 如果被使用，再次确认是否继续删除
          return ElMessageBox.confirm(
            '系统检测该信息:"' +
              deleteIds +
              '"的供应商数据在系统中被使用，是否要继续删除?',
            "提示",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            }
          ).then(() => {
            return delCompany(deleteIds, PUBLIC_DICT_TYPE.SUPPLIER);
          });
        } else {
          // 未被使用，直接删除
          return delCompany(deleteIds, PUBLIC_DICT_TYPE.SUPPLIER);
        }
      })
      .then(() => {
        getList();
        proxy.$modal.msgSuccess("删除成功");
      })
      .catch(() => {});
  }

  /** 导出按钮操作 */
  function handleExport() {
    proxy.download(
      "system/company/export",
      {
        ...queryParams.value,
      },
      `company_${new Date().getTime()}.xlsx`
    );
  }

  // 监听省市变化
  watch(
    () => form.value.province,
    (val) => {
      if (val) {
        changeProvince(val);
      }
    }
  );

  watch(
    () => form.value.city,
    (val) => {
      if (val) {
        changeCity(val);
      }
    }
  );

  // 监听搜索表单显隐，更新表格高度
  watch(showSearch, () => {
    updateTableSize();
  });

  // 计算表格宽度和高度
  function updateTableSize() {
    // 使用 nextTick 确保 DOM 已渲染
    proxy.$nextTick(() => {
      const container = document.querySelector(".app-container");
      if (container) {
        const containerRect = container.getBoundingClientRect();
        tableWidth.value = Math.max(containerRect.width - 40, 1200); // 最小宽度 1200
        // 计算可用高度：窗口高度 - 搜索表单 - 工具栏 - 分页器 - 其他间距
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
        ); // 最小高度 400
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

    // 获取城市信息
    fetch("/area.json")
      .then((res) => res.json())
      .then((res) => {
        provinceList.value = res;
      })
      .catch((err) => {
        console.error("加载省市县数据失败", err);
        ElMessage.warning("加载省市县数据失败，请检查 area.json 文件");
      });
  });

  onBeforeUnmount(() => {
    window.removeEventListener("resize", handleResize);
  });
</script>
