<template>
  <div class="app-container">
    <el-form
      v-show="showSearch"
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="150px">
      <el-form-item
        v-if="searchFieldVisibility.storeHouseName"
        label="仓库名称"
        prop="storeHouseName">
        <el-input
          v-model="queryParams.storeHouseName"
          placeholder="请输入仓库名称"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'storeHouseName')" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.address"
        label="地址"
        prop="address">
        <el-input
          v-model="queryParams.address"
          placeholder="请输入地址"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'address')" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <search-field-control
          :field-map="searchFieldMap"
          :unique-key="'storehouse-search-fields'"
          @update:visibility="handleSearchFieldVisibility" />
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button icon="Refresh" @click="resetQuery">刷新</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['system:storehouse:add']"
          type="danger"
          @click="handleAdd"
          >添加仓库信息</el-button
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
              v-hasPermi="['system:storehouse:export']"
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
        :data="storeHouseList"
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
      <el-table id="printBox" border :data="storeHouseList">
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
              <el-button
                v-hasPermi="['system:storehouse:edit']"
                link
                type="primary"
                @click="handleUpdate(scope.row)"
                >编辑</el-button
              >
              <el-button
                v-hasPermi="['system:storehouse:remove']"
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

    <!-- 添加或修改库房对话框 -->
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
        <el-form-item label="仓库名称" prop="storeHouseName">
          <el-input
            v-model="form.storeHouseName"
            placeholder="请输入仓库名称"
            @input="handleInputTrim($event, form, 'storeHouseName')" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input
            v-model="form.address"
            placeholder="请输入地址"
            @input="handleInputTrim($event, form, 'address')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="StoreHouse">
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
  } from "element-plus";
  import {
    listStoreHouse,
    getStoreHouse,
    delStoreHouse,
    addStoreHouse,
    updateStoreHouse,
  } from "@/api/base-info/storehouse";
  import { usePrint } from "@/hooks/print";
  import { useColumnVisibility } from "@/hooks/useColumnVisibility";
  import { handleInputTrim } from "@/utils/common";
  import { excludeParams } from "@/utils/common";
  import { checkPermi } from "@/utils/permission";
  import { formRules } from "./config";
  import { tableColumns } from "./columns";
  import RightToolbar from "@/components/RightToolbar/index.vue";
  import Pagination from "@/components/Pagination/index.vue";
  import SearchFieldControl from "@/components/SearchFieldControl/index.vue";

  const { proxy } = getCurrentInstance();

  // 使用打印功能
  const { printHTML } = usePrint("printBox", {
    title: "仓库信息列表",
    landscape: true,
  });

  // 遮罩层
  const loading = ref(true);
  // 显示搜索条件
  const showSearch = ref(true);
  // 搜索字段显示状态
  const searchFieldVisibility = ref({
    storeHouseName: true,
    address: true,
  });
  // 搜索字段映射（字段名 -> 中文名）
  const searchFieldMap = {
    storeHouseName: "仓库名称",
    address: "地址",
  };
  // 选中数组
  const ids = ref([]);
  // 总条数
  const total = ref(0);
  // 库房表格数据
  const storeHouseList = ref([]);
  // 弹出层标题
  const title = ref("");
  // 是否显示弹出层
  const open = ref(false);

  const data = reactive({
    // 查询参数
    queryParams: {
      pageNum: 1,
      pageSize: 20,
      storeHouseName: null,
      address: null,
      delFlag: null,
    },
    // 表单参数
    form: {},
  });

  const { queryParams, form } = toRefs(data);

  // 使用列显隐控制 composable
  const { columns } = useColumnVisibility({
    columns: JSON.parse(JSON.stringify(tableColumns)),
    uniqueKey: "storehouse-table-columns",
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

          // 编辑按钮（需要权限）
          if (checkPermi(["system:storehouse:edit"])) {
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
          if (checkPermi(["system:storehouse:remove"])) {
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

      return baseColumn;
    });
  });

  // 表单校验规则
  const rules = computed(() => formRules);

  // 表单引用
  const formRef = ref();
  const queryRef = ref();

  /** 查询库房列表 */
  function getList() {
    loading.value = true;
    listStoreHouse(queryParams.value)
      .then((response) => {
        storeHouseList.value = response.rows;
        total.value = response.total;
        loading.value = false;
      })
      .catch((err) => {
        console.error("查询库房列表失败", err);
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
    form.value = {
      id: null,
      storeHouseName: null,
      address: null,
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

  // 行点击事件
  function handleRowClick(row) {
    // 可以在这里添加行点击逻辑
  }

  /** 新增按钮操作 */
  function handleAdd() {
    reset();
    open.value = true;
    title.value = "添加库房";
  }

  /** 修改按钮操作 */
  function handleUpdate(row) {
    reset();
    const id = row.id || ids.value;
    getStoreHouse(id)
      .then((response) => {
        form.value = response.data;
        open.value = true;
        title.value = "修改库房";
      })
      .catch((err) => {
        console.error("获取库房详情失败", err);
      });
  }

  /** 提交按钮 */
  function submitForm() {
    formRef.value.validate((valid) => {
      if (valid) {
        // 排除不需要的字段
        const submitData = excludeParams(form.value);
        if (form.value.id != null) {
          updateStoreHouse(submitData)
            .then(() => {
              proxy.$modal.msgSuccess("修改成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("修改库房失败", err);
            });
        } else {
          addStoreHouse(submitData)
            .then(() => {
              proxy.$modal.msgSuccess("新增成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("新增库房失败", err);
            });
        }
      }
    });
  }

  /** 删除按钮操作 */
  function handleDelete(row) {
    const deleteIds = row.id || ids.value;
    ElMessageBox.confirm(
      '是否确认删除库房编号为"' + deleteIds + '"的数据项？',
      "提示",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    )
      .then(() => {
        return delStoreHouse(deleteIds);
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
      "system/StoreHouse/export",
      {
        ...queryParams.value,
      },
      `StoreHouse_${new Date().getTime()}.xlsx`
    );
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
