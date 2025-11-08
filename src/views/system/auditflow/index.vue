<template>
  <div class="app-container">
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['system:auditflow:edit']"
          type="danger"
          @click="handleAdd"
          >更改审核流程</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button icon="Refresh" @click="resetQuery">刷新</el-button>
      </el-col>
    </el-row>

    <el-row style="margin-top: 60px">
      <el-steps :active="displayFlowList.length" direction="vertical">
        <el-step
          v-for="(item, index) in displayFlowList"
          :key="item.id || index">
          <template #icon>
            <span class="af-step-index">{{ index + 1 }}</span>
          </template>
          <template #title>
            <span class="af-flow-title">{{
              item.flowname || "未命名步骤"
            }}</span>
            <el-tag
              size="small"
              type="success"
              effect="plain"
              style="margin-left: 8px"
              >第 {{ item.step || index + 1 }} 步 / 共
              {{ item.stepnum || displayFlowList.length }} 步</el-tag
            >
          </template>
          <template #description>
            <div class="af-auditor-wrap">
              <span class="af-label">审核人员：</span>
              <el-tag
                v-for="uid in item.auditors"
                :key="uid"
                size="small"
                type="info"
                style="margin-right: 6px; cursor: pointer"
                @click="openUser(uid)"
                >{{ uid }}</el-tag
              >
              <span
                v-if="!item.auditors || item.auditors.length === 0"
                class="af-placeholder"
                >未设置</span
              >
            </div>
          </template>
        </el-step>
      </el-steps>
    </el-row>

    <!-- 添加或修改审核流程对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="700px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-row>
        <el-steps :active="stepLength" align-center direction="vertical">
          <el-step v-for="(item, index) in checkStepList" :key="item.id">
            <template #icon>
              <span>{{ index + 1 }}</span>
            </template>
            <template #title>
              <el-button
                v-if="item.auditauthority.length === 0"
                icon="Plus"
                type="success"
                @click="selectAuditFlowPersons(index)"
                >选择审核人员</el-button
              >
              <el-button
                v-else
                icon="Plus"
                type="success"
                @click="selectAuditFlowPersons(index)"
                >已选择{{ getUserNames(item.auditauthority) }}</el-button
              >
            </template>
            <template #description>
              <el-input
                v-model="item.flowname"
                type="text"
                :placeholder="`请输入第${index + 1}步审核流程名称`" />
            </template>
          </el-step>
        </el-steps>
      </el-row>
      <template #footer>
        <div class="dialog-footer">
          <el-button icon="Plus" type="success" @click="addCheckStateStep"
            >添加审核步骤</el-button
          >
          <el-button
            v-if="checkStepList.length !== 0"
            type="danger"
            @click="deleteCheckStateStep"
            >删除审核步骤</el-button
          >
          <el-button type="primary" @click="submitForm">提交审核步骤</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 选择审核人员对话框 -->
    <el-dialog
      v-model="auditFlowPersonsVisible"
      title="选择审核人员"
      width="900px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false"
      @open="onOpenAuditFlowDialog">
      <el-row>
        <el-col :span="6">
          <div style="margin-bottom: 10px; font-weight: 600">请选择部门</div>
          <el-tree
            ref="treeRef"
            :data="deptOptions"
            :props="defaultProps"
            :expand-on-click-node="false"
            :filter-node-method="filterNode"
            node-key="id"
            default-expand-all
            highlight-current
            @node-click="handleNodeClick" />
        </el-col>
        <el-col :span="18">
          <div style="margin-bottom: 10px; font-weight: 600">
            请选择部门人员
          </div>
          <el-button
            v-if="selectedUserIds.length !== 0"
            type="success"
            size="small"
            @click="handleSelectAll"
            >确认已选择的</el-button
          >
          <el-button
            v-if="selectedUserIds.length !== 0"
            type="danger"
            size="small"
            @click="handleDeleteAll"
            >删除已选择的</el-button
          >
          <el-table
            v-loading="userListLoading"
            border
            :data="userList"
            size="small"
            :cell-style="() => ({ padding: '2px' })"
            @selection-change="handleUserSelectionChange">
            <el-table-column type="selection" width="50" align="center" />
            <el-table-column
              key="userId"
              label="用户编号"
              align="center"
              prop="userId" />
            <el-table-column
              key="userName"
              label="用户名称"
              align="center"
              prop="userName"
              :show-overflow-tooltip="true" />
            <el-table-column
              key="nickName"
              label="用户昵称"
              align="center"
              prop="nickName"
              :show-overflow-tooltip="true" />
            <el-table-column
              key="trueName"
              label="真实姓名"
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
              key="phonenumber"
              label="手机号码"
              align="center"
              prop="phonenumber"
              width="120" />
            <el-table-column
              key="state"
              label="在职状态"
              align="center"
              prop="state"
              width="120" />
            <el-table-column
              key="startDate"
              label="入职时间"
              align="center"
              prop="startDate"
              width="120" />
            <el-table-column
              key="iDCard"
              label="身份证号码"
              align="center"
              prop="iDCard"
              width="120" />
            <el-table-column
              key="sex"
              label="性别"
              align="center"
              prop="sex"
              width="120" />
            <el-table-column
              key="birthday"
              label="出生日期"
              align="center"
              prop="birthday"
              width="120" />
            <el-table-column
              key="nation"
              label="民族"
              align="center"
              prop="nation"
              width="120" />
            <el-table-column label="操作" align="center" fixed="right">
              <template #default="scope">
                <el-button
                  type="success"
                  size="small"
                  @click="handleSelect(scope.row)"
                  >选择</el-button
                >
              </template>
            </el-table-column>
          </el-table>
          <pagination
            v-show="userTotal > 0"
            :total="userTotal"
            v-model:page="userQueryParams.pageNum"
            v-model:limit="userQueryParams.pageSize"
            @pagination="getUserList" />
        </el-col>
      </el-row>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeAuditFlowDialog">取消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 用户信息对话框 -->
    <el-dialog
      v-model="userInfoDialogVisible"
      title="用户信息"
      width="520px"
      append-to-body>
      <!-- TODO: 需要实现 USER_INFO 组件或使用现有组件 -->
      <div>用户ID: {{ currentUserId }}</div>
    </el-dialog>
  </div>
</template>

<script setup name="Auditflow">
  import {
    ref,
    reactive,
    computed,
    onMounted,
    getCurrentInstance,
    nextTick,
  } from "vue";
  import { ElMessage, ElMessageBox } from "element-plus";
  import { listAuditflow, updateAuditflow } from "@/api/money/auditflow";
  import { listUser, deptTreeSelect } from "@/api/system/user";
  import { checkPermi } from "@/utils/permission";
  import Pagination from "@/components/Pagination/index.vue";

  const { proxy } = getCurrentInstance();

  // 遮罩层
  const loading = ref(true);
  // 审核流程列表
  const auditflowList = ref([]);
  // 弹出层标题
  const title = ref("");
  // 是否显示弹出层
  const open = ref(false);
  // 审核步骤列表
  const checkStepList = ref([]);
  // 下一个步骤ID
  const nextStepId = ref(1);
  // 是否显示选择审核人员对话框
  const auditFlowPersonsVisible = ref(false);
  // 当前审核步骤的索引
  const currentId = ref("");
  // 用户信息对话框
  const userInfoDialogVisible = ref(false);
  // 当前查看的用户ID
  const currentUserId = ref("");

  // 用户列表相关
  const userListLoading = ref(false);
  const userList = ref([]);
  const userTotal = ref(0);
  const selectedUserIds = ref([]);
  const treeRef = ref(null);
  const deptOptions = ref([]);
  const defaultProps = {
    children: "children",
    label: "label",
  };

  // 用户查询参数
  const userQueryParams = reactive({
    pageNum: 1,
    pageSize: 20,
    userName: undefined,
    phonenumber: undefined,
    status: undefined,
    deptId: undefined,
  });

  // 查询参数
  const queryParams = reactive({
    pageNum: 1,
    pageSize: 20,
    flowname: null,
    stepnum: null,
    step: null,
    auditauthority: null,
  });

  // 计算属性：步骤长度
  const stepLength = computed(() => {
    return checkStepList.value.length;
  });

  // 计算属性：展示流程（解析审计人员列表）
  const displayFlowList = computed(() => {
    return (auditflowList.value || []).map((item) => ({
      ...item,
      auditors:
        typeof item.auditauthority === "string" &&
        item.auditauthority.trim() !== ""
          ? item.auditauthority.split(",")
          : [],
    }));
  });

  // 获取用户名称
  function getUserNames(ids) {
    if (Array.isArray(ids)) {
      return ids.join(",");
    }
    return ids;
  }

  // 点击用户编号，打开用户信息
  function openUser(uid) {
    if (!uid) return;
    currentUserId.value = uid;
    userInfoDialogVisible.value = true;
    // TODO: 需要实现 USER_INFO 组件来显示用户详细信息
  }

  // 添加审核步骤
  function addCheckStateStep() {
    checkStepList.value.push({
      id: nextStepId.value++,
      flowname: "",
      auditauthority: [],
    });
  }

  // 删除审核步骤
  function deleteCheckStateStep() {
    checkStepList.value.pop();
  }

  // 选择审核人员
  function selectAuditFlowPersons(index) {
    auditFlowPersonsVisible.value = true;
    currentId.value = index;
  }

  // 打开选择审核人员对话框
  function onOpenAuditFlowDialog() {
    getDeptTree();
    getUserList();
  }

  // 关闭选择审核人员对话框
  function closeAuditFlowDialog() {
    auditFlowPersonsVisible.value = false;
    selectedUserIds.value = [];
  }

  // 获取部门树
  function getDeptTree() {
    deptTreeSelect()
      .then((response) => {
        deptOptions.value = response.data;
      })
      .catch((err) => {
        console.error("获取部门树失败", err);
      });
  }

  // 获取用户列表
  function getUserList() {
    userListLoading.value = true;
    listUser(userQueryParams)
      .then((response) => {
        userList.value = response.rows;
        userTotal.value = response.total;
        userListLoading.value = false;
      })
      .catch((err) => {
        console.error("获取用户列表失败", err);
        userListLoading.value = false;
      });
  }

  // 筛选节点
  function filterNode(value, data) {
    if (!value) return true;
    return data.label.indexOf(value) !== -1;
  }

  // 用户多选框选中数据
  function handleUserSelectionChange(selection) {
    selectedUserIds.value = selection.map((item) => item.userId);
  }

  // 节点单击事件
  function handleNodeClick(data) {
    userQueryParams.deptId = data.id;
    handleUserQuery();
  }

  // 用户查询
  function handleUserQuery() {
    userQueryParams.pageNum = 1;
    getUserList();
  }

  // 选择某个人员
  function handleSelect(row) {
    changeSelectListAudit(row.userId);
    closeAuditFlowDialog();
  }

  // 确认已选择的
  function handleSelectAll() {
    changeSelectListAudit(selectedUserIds.value);
    closeAuditFlowDialog();
  }

  // 删除已选择的
  function handleDeleteAll() {
    deleteSelectList(selectedUserIds.value);
    closeAuditFlowDialog();
  }

  // 选择后自动填充
  function changeSelectListAudit(id) {
    if (typeof id === "object") {
      id.forEach((item) => {
        checkStepList.value[currentId.value].auditauthority.push(item);
      });
      checkStepList.value[currentId.value].auditauthority = [
        ...new Set(checkStepList.value[currentId.value].auditauthority),
      ];
      checkStepList.value[currentId.value].step = currentId.value + 1;
    } else {
      checkStepList.value[currentId.value].auditauthority.push(id);
      checkStepList.value[currentId.value].auditauthority = [
        ...new Set(checkStepList.value[currentId.value].auditauthority),
      ];
      checkStepList.value[currentId.value].step = currentId.value + 1;
    }
  }

  // 删除审核人员
  function deleteSelectList(id) {
    if (typeof id === "object") {
      checkStepList.value[currentId.value].auditauthority = checkStepList.value[
        currentId.value
      ].auditauthority.filter((item) => !id.includes(item));
      checkStepList.value[currentId.value].auditauthority = [
        ...new Set(checkStepList.value[currentId.value].auditauthority),
      ];
    } else {
      checkStepList.value[currentId.value].auditauthority = checkStepList.value[
        currentId.value
      ].auditauthority.filter((item) => item !== id);
      checkStepList.value[currentId.value].auditauthority = [
        ...new Set(checkStepList.value[currentId.value].auditauthority),
      ];
    }
  }

  // 查询审核流程列表
  function getList() {
    loading.value = true;
    listAuditflow(queryParams)
      .then((response) => {
        auditflowList.value = response.rows;
        loading.value = false;
      })
      .catch((err) => {
        console.error("查询审核流程列表失败", err);
        loading.value = false;
      });
  }

  // 取消按钮
  function cancel() {
    open.value = false;
    reset();
  }

  // 表单重置
  function reset() {
    checkStepList.value = [];
    nextStepId.value = 1;
  }

  // 重置按钮操作
  function resetQuery() {
    getList();
  }

  // 新增按钮操作
  function handleAdd() {
    title.value = "更改审核流程";
    open.value = true;
    checkStepList.value = [];

    auditflowList.value.forEach((item) => {
      const stepItem = {
        ...item,
        auditauthority:
          typeof item.auditauthority === "string" &&
          item.auditauthority.trim() !== ""
            ? item.auditauthority.split(",")
            : [],
      };
      checkStepList.value.push(stepItem);
    });

    if (checkStepList.value.length === 0) {
      addCheckStateStep();
    }
  }

  // 提交审核步骤
  function submitForm() {
    const submitData = checkStepList.value.map((item, index) => ({
      ...item,
      stepnum: checkStepList.value.length,
      step: index + 1,
      auditauthority: Array.isArray(item.auditauthority)
        ? item.auditauthority.join(",")
        : item.auditauthority,
    }));

    updateAuditflow(submitData)
      .then(() => {
        ElMessage.success("更新审核流程成功");
        open.value = false;
        getList(); // 重新获取最新数据
      })
      .catch((err) => {
        console.error("更新审核流程失败", err);
        ElMessage.error("更新审核流程失败");
      });
  }

  onMounted(() => {
    getList();
    checkStepList.value = [];
  });
</script>

<style scoped lang="scss">
  .af-step-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #409eff;
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    box-shadow: 0 0 0 2px #e6f2ff inset;
  }

  .af-flow-title {
    font-weight: 600;
    font-size: 14px;
  }

  .af-auditor-wrap {
    margin-top: 10px;
    font-size: 12px;
    color: #666;
  }

  .af-label {
    color: #999;
    margin-right: 6px;
  }

  .af-placeholder {
    color: #bbb;
  }

  :deep(
      .el-steps.is-vertical .el-step.is-vertical:not(:last-child) .el-step__line
    ) {
    height: 42px;
  }

  :deep(.el-steps.is-vertical .el-step__main) {
    padding-bottom: 16px;
  }
</style>
