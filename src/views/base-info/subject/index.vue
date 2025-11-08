<template>
  <div class="app-container">
    <el-row>
      <!-- 表格 -->
      <el-col :span="24">
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button type="info" plain @click="toggleExpandAll"
              >展开/折叠</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button plain @click="resetQuery">刷新</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="primary" @click="handleAddType"
              >1-添加科目类型</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button
              v-hasPermi="['system:subject:add']"
              type="danger"
              @click="handleAdd"
              >2-添加科目信息</el-button
            >
          </el-col>
          <right-toolbar
            v-model:showSearch="showSearch"
            :columns="columns"
            @queryTable="getList">
            <template #print>
              <el-tooltip
                class="item"
                effect="dark"
                content="打印"
                placement="top">
                <el-button circle icon="Printer" @click="printHTML"></el-button>
              </el-tooltip>
            </template>
          </right-toolbar>
        </el-row>

        <!-- 树形表格 -->
        <el-table
          id="printBox"
          v-if="refreshTable"
          v-loading="loading"
          border
          :data="subjectList"
          row-key="id"
          :default-expand-all="isExpandAll"
          :tree-props="{
            children: 'children',
            hasChildren: 'hasChildren',
          }"
          size="small">
          <el-table-column
            v-if="columns[0].visible"
            label="科目名称"
            prop="title" />
          <el-table-column
            v-if="columns[1].visible"
            label="科目编码"
            align="center"
            prop="subjectNo" />
          <el-table-column
            label="排序"
            prop="orderNum"
            width="120"></el-table-column>
          <!-- 是否禁用列 -->
          <el-table-column
            label="是否禁用"
            prop="STATUS"
            align="center"
            width="100">
            <template #default="scope">
              <span v-if="scope.row.STATUS === YES_OR_NO.YES">是</span>
              <span v-else>否</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="columns[2].visible"
            label="备注"
            align="center"
            prop="remark" />
          <el-table-column
            label="操作"
            align="center"
            class-name="small-padding fixed-width"
            width="280">
            <template #default="scope">
              <el-button
                v-hasPermi="['system:subject:edit']"
                link
                type="primary"
                @click="handleUpdate(scope.row)"
                >修改</el-button
              >
              <el-button
                v-hasPermi="['system:subject:add']"
                link
                type="primary"
                @click="handleAdd(scope.row)"
                >新增</el-button
              >
              <el-button
                v-hasPermi="['system:subject:remove']"
                link
                type="danger"
                @click="handleDelete(scope.row)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-col>
    </el-row>

    <!-- 添加或修改科目对话框 -->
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
        label-width="80px"
        @keyup.enter="submitForm">
        <el-form-item label="父级ID" prop="parentId">
          <el-tree-select
            v-model="form.parentId"
            :data="subjectOptions"
            :props="{ value: 'id', label: 'title', children: 'children' }"
            value-key="id"
            placeholder="请选择父级ID"
            check-strictly />
        </el-form-item>

        <el-form-item label="科目名称" prop="title">
          <el-input
            v-model="form.title"
            placeholder="请输入科目名称"
            @input="handleInputTrim($event, form, 'title')" />
        </el-form-item>

        <el-form-item label="排序" prop="orderNum">
          <el-input
            v-model="form.orderNum"
            placeholder="请输入排序"
            @input="handleInputTrim($event, form, 'orderNum')" />
        </el-form-item>

        <el-form-item label="编号" prop="subjectNo">
          <el-input
            v-model="form.subjectNo"
            placeholder="请输入编号"
            @input="handleInputTrim($event, form, 'subjectNo')" />
        </el-form-item>

        <el-form-item label="是否禁用" prop="STATUS">
          <el-radio-group v-model="form.STATUS">
            <el-radio :label="YES_OR_NO.YES">是</el-radio>
            <el-radio :label="YES_OR_NO.NO">否</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入内容"
            @input="handleInputTrim($event, form, 'remark')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加科目分类的弹窗 -->
    <el-dialog
      v-model="openType"
      title="添加科目分类"
      width="500px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-form
        ref="formTypeRef"
        :model="formType"
        :rules="typeRules"
        label-width="80px"
        @keyup.enter="submitFormType">
        <el-form-item label="科目分类" prop="type">
          <el-select v-model="formType.type" placeholder="请选择">
            <el-option
              v-for="item in subjectTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="科目编号" prop="subjectNo">
          <el-input
            v-model="formType.subjectNo"
            type="textarea"
            placeholder="请输入科目编号"
            @input="handleInputTrim($event, formType, 'subjectNo')" />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="formType.remark"
            type="textarea"
            placeholder="请输入备注"
            @input="handleInputTrim($event, formType, 'remark')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitFormType">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Subject">
  import {
    ref,
    reactive,
    toRefs,
    watch,
    onMounted,
    getCurrentInstance,
    computed,
    nextTick,
  } from "vue";
  import { ElMessage, ElMessageBox } from "element-plus";
  import {
    listSubject,
    getSubject,
    delSubject,
    addSubject,
    updateSubject,
  } from "@/api/base-info/subject";
  import { usePrint } from "@/hooks/print";
  import { useColumnVisibility } from "@/hooks/useColumnVisibility";
  import { handleInputTrim } from "@/utils/common";
  import { handleTree } from "@/utils/ruoyi";
  import { formRules, typeRules, subjectTypeOptions } from "./config";
  import { tableColumns } from "./columns";
  import RightToolbar from "@/components/RightToolbar/index.vue";
  import { YES_OR_NO } from "@/enum/common/index";

  const { proxy } = getCurrentInstance();

  // 使用打印功能
  const { printHTML } = usePrint("printBox", {
    title: "科目信息列表",
    landscape: true,
  });

  // 遮罩层
  const loading = ref(true);
  // 显示搜索条件
  const showSearch = ref(true);
  // 科目表格数据
  const subjectList = ref([]);
  // 科目树选项
  const subjectOptions = ref([]);
  // 弹出层标题
  const title = ref("");
  // 是否显示弹出层
  const open = ref(false);
  // 是否展开，默认全部展开
  const isExpandAll = ref(true);
  // 重新渲染表格状态
  const refreshTable = ref(true);
  // 添加科目类型弹窗
  const openType = ref(false);

  const data = reactive({
    // 查询参数
    queryParams: {
      title: null,
      type: null,
      subjectNo: null,
      parentId: null,
      orderNum: null,
      STATUS: null,
    },
    // 表单参数
    form: {
      type: "",
      STATUS: YES_OR_NO.NO, // 默认否（不禁用）
    },
    // 科目类型表单
    formType: {
      type: "",
      subjectNo: "",
      remark: "",
    },
  });

  const { queryParams, form, formType } = toRefs(data);

  // 使用列显隐控制 composable
  const { columns } = useColumnVisibility({
    columns: JSON.parse(JSON.stringify(tableColumns)),
    uniqueKey: "subject-table-columns",
    autoSave: true,
    immediate: true,
  });

  // 表单校验规则
  const rules = computed(() => formRules);

  // 表单引用
  const formRef = ref();
  const formTypeRef = ref();

  // 排序函数
  function orderNumSort(list) {
    list.sort((a, b) => a.orderNum - b.orderNum);
    list.forEach((item) => {
      if (item.children !== undefined) {
        orderNumSort(item.children);
      }
    });
  }

  // 添加科目分类
  function handleAddType() {
    openType.value = true;
  }

  // 查询科目列表
  function getList() {
    loading.value = true;
    // 第二个参数 false 表示不过滤禁用项，显示所有科目
    listSubject(queryParams.value, false)
      .then((response) => {
        subjectList.value = handleTree(response.data, "id", "parentId");
        orderNumSort(subjectList.value);
        loading.value = false;
      })
      .catch((err) => {
        console.error("查询科目列表失败", err);
        loading.value = false;
      });
  }

  // 查询科目下拉树结构
  function getTreeselect() {
    listSubject({}, false)
      .then((response) => {
        subjectOptions.value = [];
        const data = { id: 0, title: "科目根信息", children: [] };
        data.children = handleTree(response.data, "id", "parentId");
        subjectOptions.value.push(data);
      })
      .catch((err) => {
        console.error("查询科目树失败", err);
      });
  }

  // 取消按钮
  function cancel() {
    open.value = false;
    openType.value = false;
    reset();
  }

  // 表单重置
  function reset() {
    form.value = {
      id: null,
      title: null,
      type: null,
      subjectNo: null,
      parentId: null,
      orderNum: null,
      STATUS: YES_OR_NO.NO, // 默认否（不禁用）
      createBy: null,
      createTime: null,
      updateBy: null,
      updateTime: null,
      remark: null,
    };
    proxy.resetForm("formRef");
  }

  // 搜索按钮操作
  function handleQuery() {
    getList();
  }

  // 重置按钮操作
  function resetQuery() {
    // 重置查询参数
    queryParams.value = {
      title: null,
      type: null,
      subjectNo: null,
      parentId: null,
      orderNum: null,
      STATUS: null,
    };
    handleQuery();
  }

  // 新增按钮操作
  function handleAdd(row) {
    reset();
    getTreeselect();

    if (row != null && row.id) {
      form.value.parentId = row.id;
    } else {
      form.value.parentId = 0;
    }

    open.value = true;
    title.value = "添加科目";
  }

  // 展开/折叠操作
  function toggleExpandAll() {
    refreshTable.value = false;
    isExpandAll.value = !isExpandAll.value;
    nextTick(() => {
      refreshTable.value = true;
    });
  }

  // 修改按钮操作
  function handleUpdate(row) {
    ElMessageBox.confirm(
      "修改科目可能会影响系统数据完整性，若该科目已被引用，修改可能导致系统故障。是否继续？",
      "操作提示",
      {
        confirmButtonText: "是",
        cancelButtonText: "否",
        type: "warning",
      }
    )
      .then(() => {
        reset();
        getTreeselect();

        if (row != null) {
          form.value.parentId = row.parentId;
        }

        getSubject(row.id)
          .then((response) => {
            form.value = response.data;
            open.value = true;
            title.value = "修改科目";
          })
          .catch((err) => {
            console.error("获取科目详情失败", err);
          });
      })
      .catch(() => {});
  }

  // 提交按钮
  function submitForm() {
    formRef.value.validate((valid) => {
      if (valid) {
        // 如果添加类别
        if (form.value.id != null) {
          updateSubject(form.value)
            .then(() => {
              proxy.$modal.msgSuccess("修改成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("修改科目失败", err);
            });
        } else {
          addSubject(form.value)
            .then(() => {
              proxy.$modal.msgSuccess("新增成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("新增科目失败", err);
            });
        }
      }
    });
  }

  // 提交添加分类
  function submitFormType() {
    formTypeRef.value.validate((valid) => {
      if (valid) {
        formType.value.title = formType.value.type;
        addSubject(formType.value)
          .then(() => {
            proxy.$modal.msgSuccess("新增成功");
            openType.value = false;
            formType.value = {
              type: "",
              subjectNo: "",
              remark: "",
            };
            getList();
          })
          .catch((err) => {
            console.error("新增科目类型失败", err);
          });
      }
    });
  }

  // 删除按钮操作
  function handleDelete(row) {
    ElMessageBox.confirm(
      "删除科目可能会影响系统数据完整性，若该科目已被引用，删除可能导致系统故障。是否继续？",
      "操作提示",
      {
        confirmButtonText: "是",
        cancelButtonText: "否",
        type: "warning",
      }
    )
      .then(() => {
        ElMessageBox.confirm(
          '是否确认删除科目编号为"' + row.id + '"的数据项？',
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          }
        )
          .then(() => {
            return delSubject(row.id);
          })
          .then(() => {
            getList();
            proxy.$modal.msgSuccess("删除成功");
          })
          .catch(() => {});
      })
      .catch(() => {});
  }

  // 监听父级ID变化，自动生成科目编号
  watch(
    () => form.value.parentId,
    (val) => {
      if (val !== 0 && val !== null && val !== undefined) {
        // 先获取父级信息，填充科目编号
        getSubject(val)
          .then((response) => {
            form.value.subjectNo = response.data.subjectNo;
            // 然后查询该父级下的子元素个数，用来拼接
            listSubject({ parentId: val }, false)
              .then((response) => {
                // 查询该父级下的子元素数组
                const childCount = response.data.filter((item) => {
                  return item.parentId === val;
                }).length;
                // 生成序号，格式：00X（X为序号，不足两位补0）
                const sequence = String(childCount + 1).padStart(2, "0");
                form.value.subjectNo += sequence;
              })
              .catch((err) => {
                console.error("查询子科目失败", err);
              });
          })
          .catch((err) => {
            console.error("获取父级科目失败", err);
          });
      }
    }
  );

  onMounted(() => {
    getList();
  });
</script>

<style scoped lang="scss"></style>
