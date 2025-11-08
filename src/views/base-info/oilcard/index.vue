<template>
  <div class="app-container">
    <el-form
      v-show="showSearch"
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="150px">
      <el-form-item
        v-if="searchFieldVisibility.oilCardNo"
        label="加油卡卡号"
        prop="oilCardNo">
        <el-input
          v-model="queryParams.oilCardNo"
          placeholder="请输入加油卡卡号"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'oilCardNo')" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <search-field-control
          :field-map="searchFieldMap"
          :unique-key="'oilcard-search-fields'"
          @update:visibility="handleSearchFieldVisibility" />
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button icon="Refresh" @click="resetQuery">刷新</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['system:oilcard:add']"
          type="primary"
          @click="handleAdd"
          >新增加油卡信息</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" @click="handleMoney">加油卡充值</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" @click="handleOption">加油卡操作</el-button>
      </el-col>
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="currentColumns"
        @queryTable="getList">
        <template #print>
          <el-tooltip class="item" effect="dark" content="打印" placement="top">
            <el-button circle icon="Printer" @click="printHTML"></el-button>
          </el-tooltip>
        </template>
        <template #export>
          <el-tooltip class="item" effect="dark" content="导出" placement="top">
            <el-button
              v-hasPermi="['system:oilcard:export']"
              circle
              icon="FolderOpened"
              @click="handleExport"></el-button>
          </el-tooltip>
        </template>
      </right-toolbar>
    </el-row>

    <el-row>
      <el-tabs v-model="activeName" @tab-click="handleTabClick">
        <el-tab-pane lazy label="加油卡主卡管理" name="first">
          <!-- 虚拟滚动表格 -->
          <div v-loading="loading" style="position: relative">
            <el-table-v2
              :columns="mainCardTableV2Columns"
              :data="mainOilCardList"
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
            <el-table id="printBox-main" border :data="mainOilCardList">
              <el-table-column
                v-for="column in mainCardVisibleColumns"
                :key="column.key"
                :label="column.label"
                :prop="column.prop"
                :width="column.width"
                :align="column.align"
                :fixed="column.fixed"
                :class-name="column.className"
                :show-overflow-tooltip="column.showOverflowTooltip">
                <template #default="scope" v-if="column.slot === 'action'">
                  <el-button
                    v-hasPermi="['system:oilcard:query']"
                    link
                    type="primary"
                    @click="handleCheck(scope.row)"
                    >查看明细</el-button
                  >
                  <el-button
                    v-hasPermi="['system:oilcard:edit']"
                    link
                    type="primary"
                    @click="handleUpdate(scope.row)"
                    >编辑</el-button
                  >
                  <el-button
                    v-hasPermi="['system:oilcard:remove']"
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
            v-show="MainTotal > 0"
            :total="MainTotal"
            :page-sizes="[20, 50, 100, 500, 1000, 10000]"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            @pagination="getList" />
        </el-tab-pane>

        <el-tab-pane lazy label="加油卡副卡管理" name="second">
          <!-- 虚拟滚动表格 -->
          <div v-loading="loading" style="position: relative">
            <el-table-v2
              :columns="subCardTableV2Columns"
              :data="subCardList"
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
            <el-table id="printBox-sub" border :data="subCardList">
              <el-table-column
                v-for="column in subCardVisibleColumns"
                :key="column.key"
                :label="column.label"
                :prop="column.prop"
                :width="column.width"
                :align="column.align"
                :fixed="column.fixed"
                :class-name="column.className"
                :show-overflow-tooltip="column.showOverflowTooltip">
                <template #default="scope" v-if="column.slot === 'action'">
                  <el-button
                    v-hasPermi="['system:oilcard:query']"
                    link
                    type="primary"
                    @click="handleCheck(scope.row)"
                    >查看明细</el-button
                  >
                  <el-button
                    v-hasPermi="['system:oilcard:edit']"
                    link
                    type="primary"
                    @click="handleUpdate(scope.row)"
                    >编辑</el-button
                  >
                  <el-button
                    v-hasPermi="['system:oilcard:remove']"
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
            v-show="SubTotal > 0"
            :total="SubTotal"
            :page-sizes="[20, 50, 100, 500, 1000, 10000]"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            @pagination="getList" />
        </el-tab-pane>
      </el-tabs>
    </el-row>

    <!-- 添加或修改加油卡信息对话框 -->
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
        label-width="200px"
        @keyup.enter="submitForm">
        <el-form-item label="加油卡卡号" prop="oilCardNo">
          <el-input
            v-model="form.oilCardNo"
            placeholder="请输入加油卡卡号"
            @input="handleInputTrim($event, form, 'oilCardNo')" />
        </el-form-item>
        <el-form-item label="加油卡类别" prop="oilType">
          <el-radio-group v-model="form.oilType">
            <el-radio label="主卡">主卡</el-radio>
            <el-radio label="副卡">副卡</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="comments">
          <el-input
            v-model="form.comments"
            type="textarea"
            placeholder="请输入使用备注"
            @input="handleInputTrim($event, form, 'comments')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 加油卡充值弹窗 -->
    <el-dialog
      v-model="moneyDialogVisible"
      title="加油卡充值"
      width="500px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-form
        ref="moneyFormRef"
        :model="moneyInfo"
        :rules="moneyRules"
        label-width="200px"
        @keyup.enter="submitMoney">
        <el-form-item label="加油卡卡号" prop="oilCardNo">
          <el-row>
            <el-col :span="10">
              <el-input
                v-model="moneyInfo.oilCardNo"
                placeholder="请输入加油卡卡号"
                @input="handleInputTrim($event, moneyInfo, 'oilCardNo')" />
            </el-col>
            <el-col :span="3">
              <search-option
                title="选择加油卡"
                :limit-info="{ oilType: '主卡' }"
                :get-data="listOilCard"
                query-info="oilCardNo"
                query-label="加油卡卡号"
                :query-name="queryCard"
                @commitBack="handleCommitBack"
                @update:queryName="handleUpdateQueryName">
                <template #table-columns>
                  <el-table-column prop="oilCardNo" label="加油卡卡号" />
                  <el-table-column prop="moneyAmount" label="加油卡余额" />
                </template>
              </search-option>
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item label="请选择充值方式" prop="rechargeType">
          <el-select
            v-model="moneyInfo.rechargeType"
            placeholder="请选择充值方式"
            style="width: 100%">
            <el-option
              v-for="item in rechargeTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="请输入充值金额" prop="rechargeMoney">
          <el-input
            v-model="moneyInfo.rechargeMoney"
            placeholder="请输入充值金额"
            @input="handleInputTrim($event, moneyInfo, 'rechargeMoney')" />
        </el-form-item>
        <el-form-item label="姓名" prop="rechargeName">
          <el-input
            v-model="moneyInfo.rechargeName"
            disabled
            placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item
          v-if="moneyInfo.rechargeType === '银行卡'"
          label="银行开户名"
          prop="acountsName">
          <el-row>
            <el-col :span="10">
              <el-input
                v-model="moneyInfo.acountsName"
                placeholder="请输入银行开户名"
                @input="handleInputTrim($event, moneyInfo, 'acountsName')" />
            </el-col>
            <el-col :span="4">
              <search-option
                :limit-info="{ acountsType: '己方公司' }"
                :get-data="listBankAccount"
                :query-name="queryBankAcount"
                query-label="户名查找"
                query-info="acountsName"
                @commitBack="handleCommitBackBankAcount"
                @update:queryName="handleUpdateQueryBankAcount">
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
                    prop="bankNo" />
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
        <el-form-item
          v-if="moneyInfo.rechargeType === '银行卡'"
          label="银行账号"
          prop="bankNo">
          <el-input
            v-model="moneyInfo.bankNo"
            placeholder="请输入银行账号"
            @input="handleInputTrim($event, moneyInfo, 'bankNo')" />
        </el-form-item>
        <el-form-item label="附件" prop="attachment">
          <el-upload
            ref="attachmentUploader"
            :action="uploadFileUrl"
            :headers="uploadHeaders"
            :file-list="attachmentFileList"
            :on-success="handleAttachmentSuccess"
            :on-remove="handleAttachmentRemove"
            :on-change="handleAttachmentChange"
            multiple>
            <el-button type="primary">选择文件</el-button>
            <template #tip>
              <div class="el-upload__tip">支持多文件上传</div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitMoney">确 定</el-button>
          <el-button @click="moneyDialogVisible = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 加油卡操作功能 -->
    <el-dialog
      v-model="optionVisible"
      title="加油卡操作"
      width="500px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-form
        ref="oilCardFormRef"
        :model="oilCardOption"
        :rules="optionRules"
        label-width="200px"
        @keyup.enter="submitOilCardOption">
        <el-form-item label="消费类型" prop="type">
          <el-radio-group v-model="oilCardOption.type">
            <el-radio :label="OilCardOptionType.MAIN_TO_SUB">主卡分配</el-radio>
            <el-radio :label="OilCardOptionType.SUB_TO_SUB">副卡圈存</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="oilCardOption.type === OilCardOptionType.MAIN_TO_SUB"
          label="主加油卡卡号"
          prop="oilMainCardNo">
          <el-row>
            <el-col :span="10">
              <el-input
                v-model="oilCardOption.oilMainCardNo"
                disabled
                placeholder="请选择" />
            </el-col>
            <el-col :span="4">
              <search-option
                :get-data="listOilCard"
                query-info="oilCardNo"
                :query-name="queryOilCard"
                query-label="油卡账号查询"
                :limit-info="{ oilType: '主卡' }"
                @commitBack="handleCommitBackOilCard"
                @update:queryName="handleCommitBackQueryOilCard">
                <template #table-columns>
                  <el-table-column
                    label="加油卡卡号"
                    align="center"
                    prop="oilCardNo" />
                  <el-table-column
                    label="当前金额"
                    align="center"
                    prop="moneyAmount" />
                </template>
              </search-option>
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item label="副加油卡卡号" prop="oilSecondCardNo">
          <el-row>
            <el-col :span="10">
              <el-input
                v-model="oilCardOption.oilSecondCardNo"
                disabled
                placeholder="请选择" />
            </el-col>
            <el-col :span="4">
              <search-option
                :get-data="listOilCard"
                query-info="oilCardNo"
                :query-name="queryOilCardOther"
                query-label="油卡账号查询"
                :limit-info="{ oilType: '副卡' }"
                @commitBack="handleCommitBackOilCardOther"
                @update:queryName="handleCommitBackQueryOilCardOther">
                <template #table-columns>
                  <el-table-column
                    label="加油卡卡号"
                    align="center"
                    prop="oilCardNo" />
                  <el-table-column
                    label="当前金额"
                    align="center"
                    prop="moneyAmount" />
                </template>
              </search-option>
            </el-col>
          </el-row>
        </el-form-item>
        <el-form-item
          :label="
            oilCardOption.type === OilCardOptionType.MAIN_TO_SUB
              ? '分配金额'
              : '圈存金额'
          "
          prop="rechargeMoney">
          <el-input
            v-model="oilCardOption.rechargeMoney"
            :placeholder="
              oilCardOption.type === OilCardOptionType.MAIN_TO_SUB
                ? '请输入分配金额'
                : '请输入圈存金额'
            "
            @input="handleInputTrim($event, oilCardOption, 'rechargeMoney')" />
        </el-form-item>
        <el-form-item label="备注" prop="comments">
          <el-input
            v-model="oilCardOption.comments"
            type="textarea"
            placeholder="请输入备注"
            @input="handleInputTrim($event, oilCardOption, 'comments')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitOilCardOption"
            >确 定</el-button
          >
          <el-button @click="cancelOilCardOption">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 日期范围选择对话框 -->
    <el-dialog
      v-model="dateRangeDialogVisible"
      title="选择日期范围"
      width="500px"
      append-to-body
      :close-on-click-modal="false">
      <el-form label-width="120px">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="confirmDateRange">确 定</el-button>
          <el-button @click="dateRangeDialogVisible = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看明细对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="油卡明细"
      width="900px"
      append-to-body
      :close-on-click-modal="false">
      <div class="oil-card-details">
        <!-- 类型筛选 -->
        <div class="filters" style="margin-bottom: 20px">
          <el-radio-group v-model="recordType" @change="filterRecords">
            <el-radio-button label="all">全部</el-radio-button>
            <el-radio-button label="oilrecharge">充值记录</el-radio-button>
            <el-radio-button label="oilcardconsume">消费记录</el-radio-button>
          </el-radio-group>
        </div>

        <!-- 表格展示 -->
        <el-table
          v-loading="detailLoading"
          :data="filteredRecords"
          border
          stripe
          size="small"
          style="width: 100%">
          <!-- 序号列 -->
          <el-table-column label="序号" align="center" width="60">
            <template #default="scope">
              {{ scope.$index + 1 }}
            </template>
          </el-table-column>

          <!-- 类型 -->
          <el-table-column label="类型" align="center" width="120">
            <template #default="scope">
              {{ scope.row.tableName === "oilrecharge" ? "充值" : "消费" }}
            </template>
          </el-table-column>

          <!-- 油卡编号 -->
          <el-table-column prop="oilCardNo" label="油卡编号" align="center" />

          <!-- 日期 -->
          <el-table-column prop="changeDate" label="变动日期" align="center" />

          <!-- 变动金额 -->
          <el-table-column
            prop="changeAmount"
            label="变动金额 (元)"
            align="center">
            <template #default="scope">
              <span
                :class="{
                  'positive-amount': scope.row.changeAmount > 0,
                  'negative-amount': scope.row.changeAmount < 0,
                }">
                {{ scope.row.changeAmount?.toFixed(2) }}
              </span>
            </template>
          </el-table-column>

          <!-- 当前余额 -->
          <el-table-column
            prop="runningBalance"
            label="余额 (元)"
            align="center">
            <template #default="scope">
              {{ scope.row.runningBalance?.toFixed(2) }}
            </template>
          </el-table-column>
        </el-table>

        <!-- 汇总信息 -->
        <div class="summary" style="margin-top: 20px; text-align: right">
          <p>
            总充值金额:
            <b>{{ totalRecharge.toFixed(2) }}</b>
            元
          </p>
          <p>
            总消费金额:
            <b>{{ totalConsume.toFixed(2) }}</b>
            元
          </p>
          <p>
            当前余额:
            <b>{{ currentBalance.toFixed(2) }}</b>
            元
          </p>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="OilCard">
  import {
    ref,
    reactive,
    toRefs,
    onMounted,
    onBeforeUnmount,
    getCurrentInstance,
    computed,
    watch,
    h,
  } from "vue";
  import {
    ElMessage,
    ElMessageBox,
    ElButton,
    TableV2FixedDir,
    ElDatePicker,
  } from "element-plus";
  import {
    listOilCard,
    getOilCard,
    delOilCard,
    addOilCard,
    updateOilCard,
  } from "@/api/base-info/oilcard";
  import { addOilRecharge } from "@/api/base-info/oilRecharge";
  import { addOilCardFundTransfer } from "@/api/base-info/oilCardFundTransfer";
  import { listBankAccount } from "@/api/base-info/bankaccount";
  import { getOilCardDetailSummary } from "@/api/system/statement";
  import { useColumnVisibility } from "@/hooks/useColumnVisibility";
  import { useSearchOption } from "@/hooks/useSearchOption";
  import { handleInputTrim } from "@/utils/common";
  import { excludeParams } from "@/utils/common";
  import { parseTime } from "@/utils/ruoyi";
  import { getToken } from "@/utils/auth";
  import { checkPermi } from "@/utils/permission";
  import { OilCardOptionType } from "@/enum/base-info/index";
  import {
    formRules,
    moneyRules,
    optionRules,
    rechargeTypeOptions,
  } from "./config";
  import { mainCardColumns, subCardColumns } from "./columns";
  import RightToolbar from "@/components/RightToolbar/index.vue";
  import Pagination from "@/components/Pagination/index.vue";
  import SearchFieldControl from "@/components/SearchFieldControl/index.vue";
  import SearchOption from "@/components/SearchOption/index.vue";
  import useUserStore from "@/store/modules/user";

  const { proxy } = getCurrentInstance();
  const userStore = useUserStore();

  // 打印功能
  function printHTML() {
    const printBoxId =
      activeName.value === "first" ? "printBox-main" : "printBox-sub";
    proxy.$print({
      printable: printBoxId,
      type: "html",
      targetStyles: ["*"],
    });
  }

  // 遮罩层
  const loading = ref(true);
  // 显示搜索条件
  const showSearch = ref(true);
  // 搜索字段显示状态
  const searchFieldVisibility = ref({
    oilCardNo: true,
  });
  // 搜索字段映射（字段名 -> 中文名）
  const searchFieldMap = {
    oilCardNo: "加油卡卡号",
  };
  // 总条数
  const MainTotal = ref(0);
  const SubTotal = ref(0);
  // 加油卡列表
  const mainOilCardList = ref([]);
  const subCardList = ref([]);
  // 弹出层标题
  const title = ref("");
  // 是否显示弹出层
  const open = ref(false);
  // 当前激活的标签页
  const activeName = ref("first");
  // 充值对话框
  const moneyDialogVisible = ref(false);
  // 操作对话框
  const optionVisible = ref(false);
  // 明细对话框
  const detailDialogVisible = ref(false);
  const detailLoading = ref(false);
  const detailRecords = ref([]);
  const filteredRecords = ref([]);
  const recordType = ref("all");
  const totalRecharge = ref(0);
  const totalConsume = ref(0);
  const currentBalance = ref(0);
  // 附件上传
  const attachmentFileList = ref([]);
  const uploadFileUrl = ref(
    import.meta.env.VITE_APP_BASE_API + "/common/upload"
  );
  const uploadHeaders = computed(() => ({
    Authorization: "Bearer " + getToken(),
  }));

  const data = reactive({
    // 查询参数
    queryParams: {
      pageNum: 1,
      pageSize: 20,
      oilCardNo: null,
    },
    // 表单参数
    form: {},
    // 充值表单
    moneyInfo: {
      oilCardNo: "",
      rechargeType: "",
      rechargeMoney: "",
      rechargeDate: parseTime(new Date(), "{y}-{m}-{d} {h}:{i}:{s}"),
      rechargeName: "",
      acountsName: "",
      bankNo: "",
      attachment: "",
      comments: "",
      params: {
        attachmentIds: [],
      },
    },
    // 操作表单
    oilCardOption: {
      id: null,
      oilMainCardNo: null,
      oilSecondCardNo: null,
      rechargeMoney: null,
      rechargeDate: parseTime(new Date(), "{y}-{m}-{d} {h}:{i}:{s}"),
      rechargeName: null,
      type: OilCardOptionType.MAIN_TO_SUB,
      comments: null,
    },
  });

  const { queryParams, form, moneyInfo, oilCardOption } = toRefs(data);

  // 使用列显隐控制 composable - 主卡
  const { columns: mainCardColumnsState } = useColumnVisibility({
    columns: JSON.parse(JSON.stringify(mainCardColumns)),
    uniqueKey: "oilcard-main-table-columns",
    autoSave: true,
    immediate: true,
  });

  // 使用列显隐控制 composable - 副卡
  const { columns: subCardColumnsState } = useColumnVisibility({
    columns: JSON.parse(JSON.stringify(subCardColumns)),
    uniqueKey: "oilcard-sub-table-columns",
    autoSave: true,
    immediate: true,
  });

  // 当前显示的列（根据标签页切换）
  const currentColumns = computed(() => {
    return activeName.value === "first"
      ? mainCardColumnsState.value
      : subCardColumnsState.value;
  });

  // 计算可见的列
  const mainCardVisibleColumns = computed(() => {
    return mainCardColumnsState.value.filter((col) => col.visible !== false);
  });

  const subCardVisibleColumns = computed(() => {
    return subCardColumnsState.value.filter((col) => col.visible !== false);
  });

  // 表格宽度和高度
  const tableWidth = ref(1200);
  const tableHeight = ref(600);

  // 将列配置转换为 el-table-v2 格式 - 主卡
  const mainCardTableV2Columns = computed(() => {
    return mainCardVisibleColumns.value.map((col) => {
      const baseColumn = {
        key: col.key.toString(),
        title: col.label,
        width: col.width || 150,
        align: col.align || "left",
      };

      if (col.slot === "action") {
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          const buttons = [];

          if (checkPermi(["system:oilcard:query"])) {
            buttons.push(
              h(
                ElButton,
                {
                  link: true,
                  type: "primary",
                  onClick: (e) => {
                    e.stopPropagation();
                    handleCheck(rowData);
                  },
                },
                { default: () => "查看明细" }
              )
            );
          }

          if (checkPermi(["system:oilcard:edit"])) {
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

          if (checkPermi(["system:oilcard:remove"])) {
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
                minHeight: "32px",
              },
            },
            buttons.length > 0
              ? buttons
              : [h("span", { style: "color: #999;" }, "无权限")]
          );
        };
      } else {
        baseColumn.dataKey = col.prop;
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

      if (col.fixed) {
        if (col.fixed === "left") {
          baseColumn.fixed = TableV2FixedDir.LEFT;
        } else if (col.fixed === "right") {
          baseColumn.fixed = TableV2FixedDir.RIGHT;
        } else {
          baseColumn.fixed = col.fixed;
        }
      }

      return baseColumn;
    });
  });

  // 将列配置转换为 el-table-v2 格式 - 副卡
  const subCardTableV2Columns = computed(() => {
    return subCardVisibleColumns.value.map((col) => {
      const baseColumn = {
        key: col.key.toString(),
        title: col.label,
        width: col.width || 150,
        align: col.align || "left",
      };

      if (col.slot === "action") {
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          const buttons = [];

          if (checkPermi(["system:oilcard:query"])) {
            buttons.push(
              h(
                ElButton,
                {
                  link: true,
                  type: "primary",
                  onClick: (e) => {
                    e.stopPropagation();
                    handleCheck(rowData);
                  },
                },
                { default: () => "查看明细" }
              )
            );
          }

          if (checkPermi(["system:oilcard:edit"])) {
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

          if (checkPermi(["system:oilcard:remove"])) {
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
                minHeight: "32px",
              },
            },
            buttons.length > 0
              ? buttons
              : [h("span", { style: "color: #999;" }, "无权限")]
          );
        };
      } else {
        baseColumn.dataKey = col.prop;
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

      if (col.fixed) {
        if (col.fixed === "left") {
          baseColumn.fixed = TableV2FixedDir.LEFT;
        } else if (col.fixed === "right") {
          baseColumn.fixed = TableV2FixedDir.RIGHT;
        } else {
          baseColumn.fixed = col.fixed;
        }
      }

      return baseColumn;
    });
  });

  // 表单校验规则
  const rules = computed(() => formRules);

  // 表单引用
  const formRef = ref();
  const queryRef = ref();
  const moneyFormRef = ref();
  const oilCardFormRef = ref();
  const attachmentUploader = ref();

  // SearchOption 相关处理
  const {
    queryName: queryCard,
    handleUpdateQueryName: handleUpdateQueryName,
    handleCommitBack: handleCommitBack,
  } = useSearchOption({
    onCommit: (row) => {
      moneyInfo.value.oilCardNo = row.oilCardNo;
      return true;
    },
  });

  const {
    queryName: queryBankAcount,
    handleUpdateQueryName: handleUpdateQueryBankAcount,
    handleCommitBack: handleCommitBackBankAcount,
  } = useSearchOption({
    onCommit: (row) => {
      moneyInfo.value.acountsName = row.acountsName;
      moneyInfo.value.bankNo = row.bankNo;
      return true;
    },
  });

  const {
    queryName: queryOilCard,
    handleUpdateQueryName: handleCommitBackQueryOilCard,
    handleCommitBack: handleCommitBackOilCard,
  } = useSearchOption({
    onCommit: (row) => {
      oilCardOption.value.oilMainCardNo = row.oilCardNo;
      return true;
    },
  });

  const {
    queryName: queryOilCardOther,
    handleUpdateQueryName: handleCommitBackQueryOilCardOther,
    handleCommitBack: handleCommitBackOilCardOther,
  } = useSearchOption({
    onCommit: (row) => {
      oilCardOption.value.oilSecondCardNo = row.oilCardNo;
      return true;
    },
  });

  // 查询列表
  function getList() {
    loading.value = true;
    // 查询主卡
    listOilCard({ ...queryParams.value, oilType: "主卡" })
      .then((response) => {
        mainOilCardList.value = response.rows;
        MainTotal.value = response.total;
      })
      .catch((err) => {
        console.error("查询主卡列表失败", err);
      });

    // 查询副卡
    listOilCard({ ...queryParams.value, oilType: "副卡" })
      .then((response) => {
        subCardList.value = response.rows;
        SubTotal.value = response.total;
        loading.value = false;
      })
      .catch((err) => {
        console.error("查询副卡列表失败", err);
        loading.value = false;
      });
  }

  // 标签页切换
  function handleTabClick(tab) {
    updateTableSize();
  }

  // 行点击事件
  function handleRowClick(row) {
    // 可以在这里添加行点击逻辑
  }

  // 处理搜索字段显示状态变化
  function handleSearchFieldVisibility(visibilityMap) {
    searchFieldVisibility.value = { ...visibilityMap };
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

  // 新增按钮操作
  function handleAdd() {
    reset();
    open.value = true;
    title.value = "添加加油卡信息";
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
      oilCardNo: null,
      oilType: null,
      comments: null,
    };
    proxy.resetForm("formRef");
  }

  // 修改按钮操作
  function handleUpdate(row) {
    reset();
    const id = row.id;
    getOilCard(id)
      .then((response) => {
        form.value = response.data;
        open.value = true;
        title.value = "修改加油卡信息";
      })
      .catch((err) => {
        console.error("获取加油卡详情失败", err);
      });
  }

  // 提交按钮
  function submitForm() {
    formRef.value.validate((valid) => {
      if (valid) {
        const submitData = excludeParams(form.value);
        if (form.value.id != null) {
          updateOilCard(submitData)
            .then(() => {
              proxy.$modal.msgSuccess("修改成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("修改加油卡失败", err);
            });
        } else {
          addOilCard(submitData)
            .then(() => {
              proxy.$modal.msgSuccess("新增成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("新增加油卡失败", err);
            });
        }
      }
    });
  }

  // 删除按钮操作
  function handleDelete(row) {
    const deleteIds = row.id;
    ElMessageBox.confirm(
      '是否确认删除加油卡信息编号为"' + deleteIds + '"的数据项？',
      "提示",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    )
      .then(() => {
        return delOilCard(deleteIds);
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
      "system/oilCard/export",
      {
        ...queryParams.value,
      },
      `oilCard_${new Date().getTime()}.xlsx`
    );
  }

  // 查看明细 - 日期范围
  const dateRange = ref([]);
  const dateRangeDialogVisible = ref(false);
  const currentCheckRow = ref(null);

  function handleCheck(row) {
    currentCheckRow.value = row;
    dateRange.value = [];
    dateRangeDialogVisible.value = true;
  }

  // 确认日期范围并查询明细
  function confirmDateRange() {
    if (!dateRange.value || dateRange.value.length !== 2) {
      ElMessage.warning("请选择日期范围");
      return;
    }

    const body = {
      beginTime: dateRange.value[0],
      endTime: dateRange.value[1],
      oilCardNo: currentCheckRow.value.oilCardNo,
    };

    dateRangeDialogVisible.value = false;
    detailLoading.value = true;
    getOilCardDetailSummary(body)
      .then((res) => {
        detailRecords.value = res.data || [];
        initializeDetailData(detailRecords.value);
        detailDialogVisible.value = true;
        detailLoading.value = false;
      })
      .catch((err) => {
        console.error("获取明细失败", err);
        detailLoading.value = false;
        ElMessage.error("获取明细失败");
      });
  }

  // 初始化明细数据和计算汇总信息
  function initializeDetailData(records) {
    filteredRecords.value = [...records];

    totalRecharge.value = records
      .filter((item) => item.tableName === "oilrecharge")
      .reduce((sum, item) => sum + (item.changeAmount || 0), 0);

    totalConsume.value = records
      .filter((item) => item.tableName === "oilcardconsume")
      .reduce((sum, item) => sum + Math.abs(item.changeAmount || 0), 0);

    currentBalance.value =
      records.length > 0 ? records[records.length - 1].runningBalance || 0 : 0;
  }

  // 筛选记录
  function filterRecords() {
    if (recordType.value === "all") {
      filteredRecords.value = [...detailRecords.value];
    } else {
      filteredRecords.value = detailRecords.value.filter(
        (record) => record.tableName === recordType.value
      );
    }
  }

  // 加油卡充值
  function handleMoney() {
    moneyInfo.value.rechargeName = userStore.trueName || "";
    moneyInfo.value.rechargeDate = parseTime(
      new Date(),
      "{y}-{m}-{d} {h}:{i}:{s}"
    );
    attachmentFileList.value = [];
    moneyInfo.value.params.attachmentIds = [];
    moneyDialogVisible.value = true;
  }

  // 提交充值
  function submitMoney() {
    moneyFormRef.value.validate((valid) => {
      if (valid) {
        addOilRecharge({
          ...moneyInfo.value,
          params: {
            attachmentIds: moneyInfo.value.params?.attachmentIds || [],
          },
        })
          .then(() => {
            ElMessage.success(
              "油卡充值信息新增成功，请前往出差管理/加油卡充值记录查看"
            );
            moneyDialogVisible.value = false;
            // 清空附件
            attachmentFileList.value = [];
            moneyInfo.value.params.attachmentIds = [];
          })
          .catch((err) => {
            console.error("新增充值记录失败", err);
          });
      }
    });
  }

  // 附件上传成功
  function handleAttachmentSuccess(res, file) {
    if (res.code === 200) {
      const fileUrl = res.fileName || res.url || res.data?.url;
      if (fileUrl) {
        if (!moneyInfo.value.params.attachmentIds) {
          moneyInfo.value.params.attachmentIds = [];
        }
        moneyInfo.value.params.attachmentIds.push(fileUrl);
        ElMessage.success("上传成功");
      }
    } else {
      ElMessage.error(res.msg || "上传失败");
    }
  }

  // 附件移除
  function handleAttachmentRemove(file, fileList) {
    attachmentFileList.value = fileList;
    // 更新附件ID列表
    moneyInfo.value.params.attachmentIds = fileList
      .map((item) => item.response?.fileName || item.url)
      .filter(Boolean);
  }

  // 附件变化
  function handleAttachmentChange(file, fileList) {
    attachmentFileList.value = fileList;
  }

  // 加油卡操作
  function handleOption() {
    resetOption();
    optionVisible.value = true;
  }

  // 重置操作表单
  function resetOption() {
    oilCardOption.value = {
      id: null,
      oilMainCardNo: null,
      oilSecondCardNo: null,
      rechargeMoney: null,
      rechargeDate: parseTime(new Date(), "{y}-{m}-{d} {h}:{i}:{s}"),
      rechargeName: null,
      type: OilCardOptionType.MAIN_TO_SUB,
      comments: null,
    };
    proxy.resetForm("oilCardFormRef");
  }

  // 取消操作
  function cancelOilCardOption() {
    optionVisible.value = false;
    resetOption();
  }

  // 提交操作
  function submitOilCardOption() {
    oilCardFormRef.value.validate((valid) => {
      if (valid) {
        if (
          !oilCardOption.value.oilMainCardNo &&
          oilCardOption.value.type === OilCardOptionType.SUB_TO_SUB
        ) {
          oilCardOption.value.oilMainCardNo =
            oilCardOption.value.oilSecondCardNo;
        }

        if (
          oilCardOption.value.oilMainCardNo == null &&
          oilCardOption.value.type === OilCardOptionType.MAIN_TO_SUB
        ) {
          ElMessage.error("主卡卡号不能为空");
          return;
        }

        if (oilCardOption.value.id != null) {
          ElMessage.error("暂不支持修改");
          return;
        }

        const submitData = excludeParams(oilCardOption.value);
        addOilCardFundTransfer(submitData)
          .then(() => {
            ElMessage.success("新增成功,请前往加油卡操作记录查看");
            optionVisible.value = false;
            getList();
          })
          .catch((err) => {
            console.error("新增操作记录失败", err);
          });
      }
    });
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
        const tabsHeight = 50;
        const padding = 40;
        tableHeight.value = Math.max(
          window.innerHeight -
            searchHeight -
            toolbarHeight -
            paginationHeight -
            tabsHeight -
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
  .positive-amount {
    color: green;
  }

  .negative-amount {
    color: red;
  }

  .summary {
    margin-top: 20px;
    font-size: 14px;
  }
</style>
