<template>
  <div class="app-container">
    <el-form
      v-show="showSearch"
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="150px">
      <el-form-item
        v-if="searchFieldVisibility.model"
        label="车辆型号"
        prop="model">
        <el-input
          v-model="queryParams.model"
          placeholder="请输入车辆型号"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'model')" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.licensePlate"
        label="车牌号"
        prop="licensePlate">
        <el-input
          v-model="queryParams.licensePlate"
          placeholder="请输入车牌号"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'licensePlate')" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.purchaseDate"
        label="购买时间"
        prop="purchaseDate">
        <el-date-picker
          v-model="queryParams.purchaseDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择购买时间"
          clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <search-field-control
          :field-map="searchFieldMap"
          :unique-key="'vehicle-search-fields'"
          @update:visibility="handleSearchFieldVisibility" />
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button icon="Refresh" @click="resetQuery">刷新</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          v-hasPermi="['system:vehicles:add']"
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
              v-hasPermi="['system:vehicles:export']"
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
        :data="vehiclesList"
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
      <el-table id="printBox" border :data="vehiclesList">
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
            <template v-if="column.slot === 'attachment'">
              <el-button
                link
                type="primary"
                icon="Upload"
                @click="handleUploadAttachments(scope.row)"
                >附件上传</el-button
              >
            </template>
            <template v-if="column.slot === 'action'">
              <el-button
                link
                type="primary"
                icon="Edit"
                @click="handleUpdate(scope.row)"
                v-hasPermi="['system:vehicles:edit']"
                >修改</el-button
              >
              <el-button
                link
                type="danger"
                icon="Delete"
                @click="handleDelete(scope.row)"
                v-hasPermi="['system:vehicles:remove']"
                >删除</el-button
              >
              <el-button
                link
                type="info"
                icon="Picture"
                @click="handleViewAttachments(scope.row)"
                >查看附件</el-button
              >
            </template>
          </template>
          <template #default="scope" v-else-if="column.prop === 'purchaseDate' || column.prop === 'maintenanceDate'">
            <span>{{ parseTime(scope.row[column.prop], "{y}-{m}-{d}") }}</span>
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

    <!-- 添加或修改车辆信息对话框 -->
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
        <el-form-item label="车辆型号" prop="model">
          <el-input
            v-model="form.model"
            placeholder="请输入车辆型号"
            @input="handleInputTrim($event, form, 'model')" />
        </el-form-item>
        <el-form-item label="车牌号" prop="licensePlate">
          <el-input
            v-model="form.licensePlate"
            placeholder="请输入车牌号"
            @input="handleInputTrim($event, form, 'licensePlate')" />
        </el-form-item>
        <el-form-item label="购买时间" prop="purchaseDate">
          <el-date-picker
            v-model="form.purchaseDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择购买时间"
            clearable
            style="width: 100%" />
        </el-form-item>
        <el-form-item label="行驶里程" prop="mileage">
          <el-input
            v-model="form.mileage"
            placeholder="请输入行驶里程"
            @input="handleVehicleNumberInput($event, form, 'mileage')" />
        </el-form-item>
        <el-form-item label="保养金额" prop="maintenanceCost">
          <el-input
            v-model="form.maintenanceCost"
            placeholder="请输入保养金额"
            @input="
              handleVehicleNumberInput($event, form, 'maintenanceCost')
            " />
        </el-form-item>
        <el-form-item label="保养日期" prop="maintenanceDate">
          <el-date-picker
            v-model="form.maintenanceDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择保养日期"
            clearable
            style="width: 100%" />
        </el-form-item>
        <el-form-item label="保险金额" prop="insuranceCost">
          <el-input
            v-model="form.insuranceCost"
            placeholder="请输入保险金额"
            @input="handleVehicleNumberInput($event, form, 'insuranceCost')" />
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="form.notes"
            type="textarea"
            placeholder="请输入内容"
            @input="handleInputTrim($event, form, 'notes')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看附件对话框 -->
    <el-dialog
      v-model="attachmentsDialogVisible"
      title="查看附件"
      width="600px"
      append-to-body
      :close-on-click-modal="false">
      <h3>图片附件</h3>
      <el-carousel
        v-if="imageAttachments.length"
        :interval="5000"
        type="card"
        height="400px">
        <el-carousel-item
          v-for="(item, index) in imageAttachments"
          :key="index">
          <img
            :src="item.url"
            :alt="item.name"
            style="width: 100%; height: 100%; object-fit: contain" />
        </el-carousel-item>
      </el-carousel>
      <div
        v-if="!imageAttachments.length"
        style="text-align: center; padding: 20px; color: #999">
        暂无图片附件
      </div>
      <div v-if="nonImageAttachments.length" class="non-image-attachments">
        <h3>非图片附件</h3>
        <div
          v-for="(item, index) in nonImageAttachments"
          :key="index"
          class="attachment-item">
          <el-icon><Document /></el-icon>
          <a :href="item.url" target="_blank">{{ item.name }}</a>
        </div>
      </div>
    </el-dialog>

    <!-- 附件上传对话框 -->
    <el-dialog
      v-model="uploadDialogVisible"
      title="附件上传"
      width="600px"
      append-to-body
      :close-on-click-modal="false">
      <el-upload
        class="upload-demo"
        :action="uploadFileUrl"
        :headers="uploadHeaders"
        list-type="picture-card"
        :on-success="handleUploadSuccess"
        multiple
        :file-list="fileList"
        :on-preview="handlePreview"
        :on-remove="handleRemove"
        :on-change="handleChange">
        <el-icon><Plus /></el-icon>
      </el-upload>
      <div style="text-align: center; margin-top: 20px">
        <el-button type="primary" @click="submitUpload">上传</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup name="Vehicle">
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
  import { ElMessage, ElMessageBox, ElButton, TableV2FixedDir } from "element-plus";
  import { Plus, Document, Upload, Edit, Delete, Picture } from "@element-plus/icons-vue";
  import {
    listVehicles,
    getVehicles,
    delVehicles,
    addVehicles,
    updateVehicles,
  } from "@/api/base-info/vehicles";
  import { usePrint } from "@/hooks/print";
  import { useColumnVisibility } from "@/hooks/useColumnVisibility";
  import { handleInputTrim } from "@/utils/common";
  import { parseTime } from "@/utils/ruoyi";
  import { getToken } from "@/utils/auth";
  import { checkPermi } from "@/utils/permission";
  import { formRules } from "./config";
  import { tableColumns } from "./columns";
  import RightToolbar from "@/components/RightToolbar/index.vue";
  import Pagination from "@/components/Pagination/index.vue";
  import SearchFieldControl from "@/components/SearchFieldControl/index.vue";

  const { proxy } = getCurrentInstance();

  // 使用打印功能
  const { printHTML } = usePrint("printBox", {
    title: "车辆信息列表",
    landscape: true,
  });

  // 遮罩层
  const loading = ref(true);
  // 显示搜索条件
  const showSearch = ref(true);
  // 搜索字段显示状态
  const searchFieldVisibility = ref({
    model: true,
    licensePlate: true,
    purchaseDate: true,
  });
  // 搜索字段映射（字段名 -> 中文名）
  const searchFieldMap = {
    model: "车辆型号",
    licensePlate: "车牌号",
    purchaseDate: "购买时间",
  };
  // 总条数
  const total = ref(0);
  // 车辆信息表格数据
  const vehiclesList = ref([]);
  // 弹出层标题
  const title = ref("");
  // 是否显示弹出层
  const open = ref(false);
  // 附件相关
  const attachmentsDialogVisible = ref(false);
  const attachments = ref([]);
  const imageAttachments = ref([]);
  const nonImageAttachments = ref([]);
  const uploadDialogVisible = ref(false);
  const fileList = ref([]);
  const currentRow = ref(null);
  const uploadList = ref([]);
  const uploadFileUrl = ref(
    import.meta.env.VITE_APP_BASE_API + "/common/upload"
  );
  // 上传请求头
  const uploadHeaders = computed(() => ({
    Authorization: "Bearer " + getToken(),
  }));

  const data = reactive({
    // 查询参数
    queryParams: {
      pageNum: 1,
      pageSize: 20,
      model: null,
      licensePlate: null,
      purchaseDate: null,
      mileage: null,
      maintenanceCost: null,
      maintenanceDate: null,
      insuranceCost: null,
      notes: null,
      extraInfo: null,
    },
    // 表单参数
    form: {},
  });

  const { queryParams, form } = toRefs(data);

  // 使用列显隐控制 composable
  const { columns } = useColumnVisibility({
    columns: JSON.parse(JSON.stringify(tableColumns)),
    uniqueKey: "vehicle-table-columns",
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

      // 如果是附件列
      if (col.slot === "attachment") {
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          return h(
            ElButton,
            {
              link: true,
              type: "primary",
              icon: Upload,
              onClick: (e) => {
                e.stopPropagation();
                handleUploadAttachments(rowData);
              },
            },
            { default: () => "附件上传" }
          );
        };
      }
      // 如果是操作列
      else if (col.slot === "action") {
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          const buttons = [];

          // 修改按钮（需要权限）
          if (checkPermi(["system:vehicles:edit"])) {
            buttons.push(
              h(
                ElButton,
                {
                  link: true,
                  type: "primary",
                  icon: Edit,
                  onClick: (e) => {
                    e.stopPropagation();
                    handleUpdate(rowData);
                  },
                },
                { default: () => "修改" }
              )
            );
          }

          // 删除按钮（需要权限）
          if (checkPermi(["system:vehicles:remove"])) {
            buttons.push(
              h(
                ElButton,
                {
                  link: true,
                  type: "danger",
                  icon: Delete,
                  onClick: (e) => {
                    e.stopPropagation();
                    handleDelete(rowData);
                  },
                },
                { default: () => "删除" }
              )
            );
          }

          // 查看附件按钮
          buttons.push(
            h(
              ElButton,
              {
                link: true,
                type: "info",
                icon: Picture,
                onClick: (e) => {
                  e.stopPropagation();
                  handleViewAttachments(rowData);
                },
              },
              { default: () => "查看附件" }
            )
          );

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
            buttons
          );
        };
      } else {
        // 普通列使用 dataKey
        baseColumn.dataKey = col.prop;
        // 日期列需要格式化
        if (col.prop === "purchaseDate" || col.prop === "maintenanceDate") {
          baseColumn.cellRenderer = ({ cellData }) => {
            return parseTime(cellData, "{y}-{m}-{d}");
          };
        }
        // 如果需要显示溢出提示
        else if (col.showOverflowTooltip) {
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

  // 处理数字输入框，只允许输入数字和小数点（车辆专用，只允许正数）
  function handleVehicleNumberInput(event, obj, prop) {
    const val = event.target ? event.target.value : event;
    if (!val) {
      obj[prop] = "";
      return;
    }
    // 移除所有非数字和小数点的字符
    let cleanValue = val.replace(/[^\d.]/g, "");
    // 确保只有一个小数点
    let parts = cleanValue.split(".");
    if (parts.length > 2) {
      cleanValue = parts[0] + "." + parts.slice(1).join("");
    }
    // 限制小数点后最多两位
    if (parts.length === 2 && parts[1].length > 2) {
      cleanValue = parts[0] + "." + parts[1].substring(0, 2);
    }
    // 防止以小数点开头
    if (cleanValue.startsWith(".")) {
      cleanValue = "0" + cleanValue;
    }
    // 防止以0开头但不是0.xx的情况
    if (
      cleanValue.length > 1 &&
      cleanValue.startsWith("0") &&
      !cleanValue.startsWith("0.")
    ) {
      cleanValue = cleanValue.substring(1);
    }
    obj[prop] = cleanValue;
  }

  /** 查询车辆信息列表 */
  function getList() {
    loading.value = true;
    listVehicles(queryParams.value)
      .then((response) => {
        vehiclesList.value = response.rows;
        total.value = response.total;
        loading.value = false;
      })
      .catch((err) => {
        console.error("查询车辆信息列表失败", err);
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
      model: null,
      licensePlate: null,
      purchaseDate: null,
      mileage: null,
      maintenanceCost: null,
      maintenanceDate: null,
      insuranceCost: null,
      notes: null,
      extraInfo: null,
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
    title.value = "添加车辆信息";
  }

  /** 修改按钮操作 */
  function handleUpdate(row) {
    reset();
    const id = row?.id;
    if (!id) {
      ElMessage.warning("请选择要修改的数据");
      return;
    }
    getVehicles(id)
      .then((response) => {
        form.value = response.data;
        open.value = true;
        title.value = "修改车辆信息";
      })
      .catch((err) => {
        console.error("获取车辆信息详情失败", err);
      });
  }

  /** 提交按钮 */
  function submitForm() {
    formRef.value.validate((valid) => {
      if (valid) {
        if (form.value.id != null) {
          updateVehicles(form.value)
            .then(() => {
              proxy.$modal.msgSuccess("修改成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("修改车辆信息失败", err);
            });
        } else {
          addVehicles(form.value)
            .then(() => {
              proxy.$modal.msgSuccess("新增成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("新增车辆信息失败", err);
            });
        }
      }
    });
  }

  /** 删除按钮操作 */
  function handleDelete(row) {
    const deleteIds = row?.id;
    if (!deleteIds) {
      ElMessage.warning("请选择要删除的数据");
      return;
    }
    ElMessageBox.confirm(
      '是否确认删除车辆信息编号为"' + deleteIds + '"的数据项？',
      "提示",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    )
      .then(() => {
        return delVehicles(deleteIds);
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
      "system/vehicles/export",
      {
        ...queryParams.value,
      },
      `vehicles_${new Date().getTime()}.xlsx`
    );
  }

  /** 查看附件按钮操作 */
  function handleViewAttachments(row) {
    // 获取附件数据
    if (!row.extraInfo) {
      ElMessage.error("该车辆没有附件");
      return;
    }
    if (!row.extraInfo.attachments) {
      ElMessage.error("该车辆没有附件");
      return;
    }
    attachments.value = row.extraInfo.attachments;
    imageAttachments.value = attachments.value
      .filter((item) => item.name.match(/\.(jpeg|jpg|gif|png)$/i))
      .map((item) => ({
        ...item,
        url: item.url.replace(/^blob:/, ""),
      }));
    nonImageAttachments.value = attachments.value.filter(
      (item) => !item.name.match(/\.(jpeg|jpg|gif|png)$/i)
    );
    attachmentsDialogVisible.value = true;
  }

  /** 附件上传按钮操作 */
  function handleUploadAttachments(row) {
    currentRow.value = row;
    fileList.value = row.extraInfo?.attachments
      ? row.extraInfo.attachments
      : [];
    uploadList.value = [...fileList.value];
    uploadDialogVisible.value = true;
  }

  // 上传成功回调
  function handleUploadSuccess(res, file) {
    if (res.code === 200) {
      const fileUrl = res.fileName || res.url || res.data?.url;
      if (fileUrl) {
        uploadList.value.push({ name: file.name, url: fileUrl });
        ElMessage.success("上传成功");
      } else {
        ElMessage.error("上传成功但未返回文件地址");
      }
    } else {
      ElMessage.error(res.msg || "上传失败");
    }
  }

  // 预览
  function handlePreview(file) {
    window.open(file.url);
  }

  // 移除
  function handleRemove(file, fileList) {
    fileList.value = fileList;
    uploadList.value = fileList.map((item) => ({
      name: item.name,
      url: item.url || item.response?.fileName || item.response?.url,
    }));
  }

  // 文件变化
  function handleChange(file, fileList) {
    fileList.value = fileList;
  }

  // 提交上传
  function submitUpload() {
    // 将上传的文件信息保存到当前行的 extraInfo 字段中
    currentRow.value.extraInfo = {
      attachments: uploadList.value,
    };
    // 更新当前行数据
    updateVehicles(currentRow.value)
      .then(() => {
        getList();
        ElMessage.success("上传成功");
        uploadDialogVisible.value = false;
      })
      .catch((err) => {
        console.error("更新附件失败", err);
        ElMessage.error("更新附件失败");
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
  .non-image-attachments {
    margin-top: 20px;
  }

  .attachment-item {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
    padding: 10px;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    background-color: #f5f7fa;

    a {
      color: #409eff;
      text-decoration: none;
      margin-left: 10px;

      &:hover {
        text-decoration: underline;
      }
    }
  }
</style>
