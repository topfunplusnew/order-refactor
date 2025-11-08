<template>
  <div class="app-container">
    <el-form
      v-show="showSearch"
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      label-width="150px">
      <el-form-item
        v-if="searchFieldVisibility.categoryName"
        label="分类名称"
        prop="categoryName">
        <el-input
          v-model="queryParams.categoryName"
          placeholder="请输入分类名称"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'categoryName')" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.levelName"
        label="级别名称"
        prop="levelName">
        <el-input
          v-model="queryParams.levelName"
          placeholder="请输入级别名称"
          clearable
          @keyup.enter="handleQuery"
          @input="handleInputTrim($event, queryParams, 'levelName')" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <search-field-control
          :field-map="searchFieldMap"
          :unique-key="'product-level-search-fields'"
          @update:visibility="handleSearchFieldVisibility" />
      </el-form-item>
    </el-form>

    <el-row>
      <el-col :span="5">
        <el-tree
          :data="tempCategories"
          :props="defaultProps"
          @node-click="handleNodeClick">
          <template #default="{ data }">
            <span class="custom-tree-node">
              <span>
                <el-icon><DocumentRemove /></el-icon>
                {{ data.value }} {{ data.label }}
              </span>
            </span>
          </template>
        </el-tree>
        <div style="width: 100%">
          <pagination
            v-show="categoryTotal > 0"
            :total="categoryTotal"
            v-model:page="categoryPageNum"
            v-model:limit="categoryPageSize"
            @pagination="getCategoryList" />
        </div>
      </el-col>
      <el-col :span="19">
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-button icon="Refresh" @click="resetQuery">刷新</el-button>
          </el-col>
          <el-col :span="1.5">
            <el-button type="primary" @click="handleAddProductSort"
              >添加产品分类</el-button
            >
          </el-col>
          <el-col :span="1.5">
            <el-button type="danger" @click="handleAddProductLevel"
              >新增产品级别信息</el-button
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
            <template #export>
              <el-tooltip
                class="item"
                effect="dark"
                content="导出"
                placement="top">
                <el-button
                  v-hasPermi="['system:productlevel:export']"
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
            :data="productLevelList"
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
          <el-table id="printBox" border :data="productLevelList">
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
                    v-hasPermi="['system:productlevel:edit']"
                    link
                    type="primary"
                    @click="handleUpdate(scope.row)"
                    >修改</el-button
                  >
                  <el-button
                    v-hasPermi="['system:productlevel:remove']"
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
      </el-col>
    </el-row>

    <!-- 添加产品分类的弹窗 -->
    <el-dialog
      v-model="addCategoryOpen"
      title="添加产品分类"
      width="600px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <el-row>
        <el-col :span="12">
          <el-row>
            <span>级别编码</span>
          </el-row>
          <el-row>
            <el-input
              disabled
              v-model="tempCategoryInfo.levelNo"
              placeholder="请输入级别编码"
              @input="validateLevelNo" />
          </el-row>
        </el-col>
        <el-col :span="12">
          <el-row>
            <span>分类名称</span>
          </el-row>
          <el-row>
            <el-input
              v-model="tempCategoryInfo.categoryName"
              placeholder="请输入分类名称"
              @input="
                handleInputTrim($event, tempCategoryInfo, 'categoryName')
              " />
          </el-row>
        </el-col>
      </el-row>
      <!-- 提交 -->
      <el-row>
        <el-button type="primary" @click="submitAddCategory">提 交</el-button>
      </el-row>
      <br />
      <el-row>
        <el-table :data="tempCategoryList" border style="width: 100%">
          <el-table-column prop="dictValue" label="分类编码"></el-table-column>
          <el-table-column prop="dictLabel" label="分类名称"></el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="scope">
              <el-row>
                <el-col :span="5">
                  <el-button
                    link
                    type="primary"
                    @click="handleClickCategoryList(scope.row)"
                    >编辑</el-button
                  >
                </el-col>
                <el-col :span="5">
                  <el-button
                    link
                    type="danger"
                    @click="handleDeteleLevel(scope.row)"
                    >删除分类</el-button
                  >
                </el-col>
              </el-row>
            </template>
          </el-table-column>
        </el-table>
        <!-- 分页 -->
        <pagination
          v-show="levelTotal > 0"
          :total="levelTotal"
          v-model:page="levelPageNum"
          v-model:limit="levelPageSize"
          @pagination="getDictsData" />
      </el-row>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelAddProductLevel">取 消</el-button>
          <el-button type="primary" @click="addCategoryOpen = false"
            >确 定</el-button
          >
        </div>
      </template>
    </el-dialog>

    <!-- 添加产品级别的弹窗 -->
    <el-dialog
      v-model="addProductLevelVisible"
      title="添加产品级别"
      width="600px"
      append-to-body
      :close-on-click-modal="false"
      :show-close="false">
      <!-- 添加产品级别的表单 -->
      <el-form
        ref="productFormRef"
        :model="addCategoryModel"
        label-width="120px"
        :rules="formRules"
        @keyup.enter="submitAddLevel">
        <el-form-item label="分类" prop="categoryName">
          <el-select
            v-model="addCategoryModel.categoryName"
            placeholder="请选择分类名称"
            @change="handleChangeLevelNo"
            style="width: 100%">
            <el-option
              v-for="item in orderProductCategories"
              :key="item.value"
              :label="item.label"
              :value="item.label"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="分类编号" prop="categoryNo">
          <el-input
            v-model="addCategoryModel.categoryNo"
            placeholder="请输入分类编号"
            @input="handleInputTrim($event, addCategoryModel, 'categoryNo')" />
        </el-form-item>
        <el-form-item label="级别编码" prop="levelNo">
          <el-input
            v-model="addCategoryModel.levelNo"
            placeholder="请输入级别编码"
            @input="handleInputTrim($event, addCategoryModel, 'levelNo')" />
        </el-form-item>
        <el-form-item label="级别名称" prop="levelName">
          <el-input
            v-model="addCategoryModel.levelName"
            placeholder="请输入级别名称"
            @input="handleInputTrim($event, addCategoryModel, 'levelName')" />
        </el-form-item>
        <el-form-item label="厚度" prop="height">
          <el-input
            v-model="addCategoryModel.height"
            placeholder="请输入厚度"
            @input="handleNumberInput($event, addCategoryModel, 'height')" />
        </el-form-item>
        <el-form-item label="长度" prop="length">
          <el-input
            v-model="addCategoryModel.length"
            placeholder="请输入长度"
            @input="handleNumberInput($event, addCategoryModel, 'length')" />
        </el-form-item>
        <el-form-item label="宽度" prop="width">
          <el-input
            v-model="addCategoryModel.width"
            placeholder="请输入宽度"
            @input="handleNumberInput($event, addCategoryModel, 'width')" />
        </el-form-item>
        <el-form-item label="吨位差" prop="tonnage">
          <el-input
            v-model="addCategoryModel.tonnage"
            placeholder="请输入吨位差"
            @input="handleNumberInput($event, addCategoryModel, 'tonnage')" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitAddLevel">保 存</el-button>
          <el-button @click="cancelAddProductCategory">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 添加或修改产品级别对话框 -->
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
        :rules="formRules"
        label-width="80px"
        @keyup.enter="submitForm">
        <el-form-item label="级别编码" prop="levelNo">
          <el-input
            v-model="form.levelNo"
            placeholder="请输入级别编码"
            @input="handleInputTrim($event, form, 'levelNo')" />
        </el-form-item>
        <el-form-item label="级别名称" prop="levelName">
          <el-input
            v-model="form.levelName"
            placeholder="请输入级别名称"
            @input="handleInputTrim($event, form, 'levelName')" />
        </el-form-item>
        <el-form-item label="分类编号" prop="categoryNo">
          <el-input
            v-model="form.categoryNo"
            placeholder="请输入分类编号"
            @input="validateFormCategory" />
        </el-form-item>
        <el-form-item label="分类名称" prop="categoryName">
          <el-select
            v-model="form.categoryName"
            placeholder="请选择分类名称"
            style="width: 100%">
            <el-option
              v-for="item in orderProductCategories"
              :key="item.value"
              :label="item.label"
              :value="item.label"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="厚度" prop="height">
          <el-input
            v-model="form.height"
            placeholder="请输入厚度"
            @input="handleNumberInput($event, form, 'height')" />
        </el-form-item>
        <el-form-item label="长度" prop="length">
          <el-input
            v-model="form.length"
            placeholder="请输入长度"
            @input="handleNumberInput($event, form, 'length')" />
        </el-form-item>
        <el-form-item label="宽度" prop="width">
          <el-input
            v-model="form.width"
            placeholder="请输入宽度"
            @input="handleNumberInput($event, form, 'width')" />
        </el-form-item>
        <el-form-item label="吨位差" prop="tonnage">
          <el-input
            v-model="form.tonnage"
            placeholder="请输入吨位差"
            @input="handleNumberInput($event, form, 'tonnage')" />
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

<script setup name="ProductLevel">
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
  import { DocumentRemove } from "@element-plus/icons-vue";
  import {
    listProductLevel,
    getProductLevel,
    addProductLevel,
    updateProductLevel,
    delProductLevel,
    getMaxLevelNo,
  } from "@/api/base-info/productLevel";
  import {
    listData,
    getDicts,
    addData,
    updateData,
    delData,
  } from "@/api/system/dict/data";
  import { usePrint } from "@/hooks/print";
  import { useColumnVisibility } from "@/hooks/useColumnVisibility";
  import {
    excludeParams,
    handleInputTrim,
    handleNumberInput,
  } from "@/utils/common";
  import { checkPermi } from "@/utils/permission";
  import { useDict } from "@/utils/dict";
  import { formRules } from "./config";
  import { tableColumns } from "./columns";
  import SearchFieldControl from "@/components/SearchFieldControl/index.vue";
  import RightToolbar from "@/components/RightToolbar/index.vue";

  const { proxy } = getCurrentInstance();

  // 使用字典
  const { order_product_categories } = useDict("order_product_categories");
  const orderProductCategories = computed(
    () => order_product_categories.value || []
  );

  // 使用打印功能
  const { printHTML } = usePrint("printBox", {
    title: "产品级别列表",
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
    categoryName: true,
    levelName: true,
  });
  // 搜索字段映射（字段名 -> 中文名）
  const searchFieldMap = {
    categoryName: "分类名称",
    levelName: "级别名称",
  };
  // 总条数
  const total = ref(0);
  // 产品级别表格数据
  const productLevelList = ref([]);
  // 弹出层标题
  const title = ref("");
  // 是否显示弹出层
  const open = ref(false);
  // 添加产品分类的弹窗
  const addCategoryOpen = ref(false);
  // 添加产品级别的弹窗
  const addProductLevelVisible = ref(false);
  // 左侧树表的数据
  const tempCategories = ref([]);
  const categoryTotal = ref(0);
  const categoryPageNum = ref(1);
  const categoryPageSize = ref(20);
  // 弹窗中的分类列表
  const tempCategoryList = ref([]);
  const levelTotal = ref(0);
  const levelPageNum = ref(1);
  const levelPageSize = ref(20);
  // 字典列表
  const dictList = ref([]);

  const data = reactive({
    // 查询参数
    queryParams: {
      pageNum: 1,
      pageSize: 20,
      levelNo: null,
      levelName: null,
      categoryNo: null,
      categoryName: null,
      height: null,
      length: null,
      width: null,
      tonnage: null,
      addtime: null,
      userId: null,
      UserName: null,
      delFlag: null,
    },
    // 表单参数
    form: {},
    // 弹窗中的 级别编码 分类名称
    tempCategoryInfo: {
      dictCode: "",
      levelNo: "",
      categoryName: "",
    },
    // 添加字典信息
    addDictInfo: {
      dictLabel: "",
      dictSort: "",
      dictType: "order_product_categories",
      dictValue: "",
      listClass: "default",
      status: "0",
    },
    // 添加产品级别的表单参数
    addCategoryModel: {},
    // 树形组件默认属性
    defaultProps: {
      children: "children",
      label: "label",
    },
  });

  const {
    queryParams,
    form,
    tempCategoryInfo,
    addDictInfo,
    addCategoryModel,
    defaultProps,
  } = toRefs(data);

  // 使用列显隐控制 composable
  const { columns } = useColumnVisibility({
    columns: JSON.parse(JSON.stringify(tableColumns)),
    uniqueKey: "product-level-table-columns",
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
        baseColumn.cellRenderer = ({ rowData }) => {
          const buttons = [];

          // 修改按钮（需要权限）
          if (checkPermi(["system:productlevel:edit"])) {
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
                { default: () => "修改" }
              )
            );
          }

          // 删除按钮（需要权限）
          if (checkPermi(["system:productlevel:remove"])) {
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

  // 表单引用
  const queryRef = ref();
  const formRef = ref();
  const productFormRef = ref();
  // 监听产品分类变化 自动填充分类编码
  function handleChangeLevelNo(newVal) {
    if (newVal) {
      getMaxLevelNo()
        .then((res) => {
          const _levelMap = res?.data;
          const category = dictList.value.find(
            (item) => item.dictLabel === newVal
          );

          if (!category) {
            ElMessage.error("分类名称不存在!");
            return;
          }

          // 自动填充分类编码
          addCategoryModel.value.categoryNo = category.dictValue;

          if (!_levelMap) {
            ElMessage.error("请先添加分类!");
            return;
          }

          if (!_levelMap[addCategoryModel.value.categoryNo]) {
            ElMessage.warning("无相关数据 已生成");
            proxy.$nextTick(() => {
              addCategoryModel.value.levelNo =
                addCategoryModel.value.categoryNo + "1";
            });
            return;
          }

          proxy.$nextTick(() => {
            addCategoryModel.value.levelNo =
              addCategoryModel.value.categoryNo +
              plusOne(_levelMap[addCategoryModel.value.categoryNo]);
          });
        })
        .catch((err) => {
          console.error("获取最大级别编码失败", err);
        });
    }
  }

  // 校验级别编码
  function validateLevelNo(val) {
    if (val && isNaN(val)) {
      ElMessage.error("请输入数字");
      tempCategoryInfo.value.levelNo = "";
    }
  }

  // 校验表单分类编号
  function validateFormCategory(newVal) {
    if (newVal !== null && dictList.value.length > 0) {
      const category = dictList.value.find((item) => item.dictValue === newVal);
      if (category) {
        form.value.categoryName = category.dictLabel;
      }
    }
  }

  // 左侧的产品列表点击某个分类
  function handleNodeClick(data) {
    listProductLevel({
      categoryNo: data.value,
      pageNum: queryParams.value.pageNum,
      pageSize: queryParams.value.pageSize,
    }).then((res) => {
      productLevelList.value = res.rows;
      total.value = res.total;
    });
  }

  // 数字加一函数（字符串处理）
  function plusOne(maxValue) {
    let arr = maxValue.split("");
    let carry = 1; // 进位标志，初始为1（要加1）
    const originalLength = arr.length; // 保存原始长度

    // 从右到左逐位处理
    for (let i = arr.length - 1; i >= 0; i--) {
      if (carry === 0) {
        // 没有进位了，直接跳出循环
        break;
      }

      // 当前位加上进位
      let sum = Number(arr[i]) + carry;
      carry = Math.floor(sum / 10); // 计算新的进位
      arr[i] = (sum % 10).toString(); // 当前位的值
    }

    // 如果还有进位，需要在前面添加1
    if (carry > 0) {
      arr.unshift("1");
    }

    // 保持原有的位数（前面补0）
    while (arr.length < originalLength) {
      arr.unshift("0");
    }

    return arr.join("");
  }

  // 点击添加产品分类信息
  function handleAddProductSort() {
    // 获取产品字典信息 为了自动填充最大的分类编码
    getDicts("order_product_categories")
      .then((res) => {
        // 如果没有数据 则默认为001
        if (!res.data || res.data.length === 0) {
          tempCategoryInfo.value.levelNo = "001";
        } else {
          // 否则获取最大的分类编码
          const maxNo = Math.max(
            ...res.data.map((obj) => Number(obj.dictValue))
          );
          let maxValue = res.data.find(
            (obj) => Number(obj.dictValue) === maxNo
          ).dictValue;

          tempCategoryInfo.value.levelNo = plusOne(maxValue);
        }

        getDictsData();
        addCategoryOpen.value = true;
      })
      .catch((err) => {
        console.error("获取字典数据失败", err);
      });
  }

  // 点击新增产品级别信息获取字典数据
  function getDictsValues() {
    getDicts("order_product_categories")
      .then((res) => {
        dictList.value = res.data;
      })
      .catch((err) => {
        console.error("获取字典数据失败", err);
      });
  }

  // 点击添加产品级别信息
  function handleAddProductLevel() {
    getDictsValues();
    addProductLevelVisible.value = true;
  }

  // 点击编辑
  function handleClickCategoryList(row) {
    tempCategoryInfo.value.dictCode = row.dictCode;
    tempCategoryInfo.value.levelNo = row.dictValue;
    tempCategoryInfo.value.categoryName = row.dictLabel;
  }

  // 点击提交 这里修改产品分类 添加到字典中
  function submitAddCategory() {
    // 两种情况 如果没有自动填充dictCode 说明是新增 需要添加到字典中 其他则是修改
    if (tempCategoryInfo.value.dictCode) {
      // 修改
      addDictInfo.value.dictLabel = tempCategoryInfo.value.categoryName;
      addDictInfo.value.dictValue = tempCategoryInfo.value.levelNo;
      addDictInfo.value.dictCode = tempCategoryInfo.value.dictCode;
      addDictInfo.value.dictSort = tempCategoryInfo.value.dictCode;

      updateData(addDictInfo.value)
        .then(() => {
          ElMessage.success("修改成功~");
          getList();
          getCategoryList();
          cancelAddProductLevel();
        })
        .catch((err) => {
          console.error("更新字典数据失败", err);
        });
    } else {
      // 新增
      addDictInfo.value.dictLabel = tempCategoryInfo.value.categoryName;
      addDictInfo.value.dictValue = tempCategoryInfo.value.levelNo;
      addDictInfo.value.dictType = "order_product_categories";

      addData(addDictInfo.value)
        .then(() => {
          ElMessage.success("添加成功~");
          getList();
          getCategoryList();
          cancelAddProductLevel();
        })
        .catch((err) => {
          console.error("添加字典数据失败", err);
        });
    }
  }

  // 删除分类
  function handleDeteleLevel(row) {
    ElMessageBox.confirm("是否要删除该分类?", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    })
      .then(async () => {
        try {
          await delData(row.dictCode);

          // 处理弹窗内分页边界：若当前页只有1条且不是第1页，删除后回退一页
          if (
            levelPageNum.value > 1 &&
            tempCategoryList.value &&
            tempCategoryList.value.length === 1
          ) {
            levelPageNum.value = levelPageNum.value - 1;
          }

          await getDictsData();
          await getCategoryList();

          // 若右侧当前筛选分类等于被删分类，则清空筛选并刷新列表
          if (
            queryParams.value &&
            queryParams.value.categoryNo === row.dictValue
          ) {
            queryParams.value.categoryNo = null;
          }

          await getList();

          ElMessage.success("删除成功!");
        } catch (err) {
          console.error("删除失败", err);
          ElMessage.error("删除失败，请重试");
        }
      })
      .catch(() => {
        ElMessage.info("已取消删除操作");
      });
  }

  // 点击添加级别信息
  function submitAddLevel() {
    productFormRef.value.validate((valid) => {
      if (valid) {
        addProductLevel(excludeParams(addCategoryModel.value))
          .then(() => {
            ElMessage.success("添加成功~");
            cancelAddProductCategory();
            getList();
          })
          .catch((err) => {
            console.error("添加产品级别失败", err);
          });
      }
    });
  }

  // 查询产品级别列表
  function getList() {
    loading.value = true;
    listProductLevel(queryParams.value)
      .then((response) => {
        productLevelList.value = response.rows;
        total.value = response.total;
        loading.value = false;
      })
      .catch((err) => {
        console.error("查询产品级别列表失败", err);
        loading.value = false;
      });
  }

  // 分页获取左边的分类树
  function getCategoryList() {
    return listData({
      dictType: "order_product_categories",
      pageNum: categoryPageNum.value,
      pageSize: categoryPageSize.value,
    })
      .then((res) => {
        tempCategories.value = res.rows
          .map((item) => {
            return {
              label: item.dictLabel,
              value: item.dictValue,
              children: [],
            };
          })
          .sort((a, b) => Number(a.value) - Number(b.value));
        categoryTotal.value = res.total;
      })
      .catch((err) => {
        console.error("获取分类列表失败", err);
      });
  }

  // 添加产品分类弹窗中的分页获取数据的函数
  function getDictsData() {
    return listData({
      dictType: "order_product_categories",
      pageNum: levelPageNum.value,
      pageSize: levelPageSize.value,
    })
      .then((res) => {
        tempCategoryList.value = res.rows;
        levelTotal.value = res.total;
      })
      .catch((err) => {
        console.error("获取字典数据失败", err);
      });
  }

  function cancelAddProductLevel() {
    addCategoryOpen.value = false;
    tempCategoryInfo.value = {
      dictCode: "",
      levelNo: "",
      categoryName: "",
    };
  }

  function cancelAddProductCategory() {
    resetCategoryModel();
    addProductLevelVisible.value = false;
  }

  function resetCategoryModel() {
    addCategoryModel.value = {
      categoryName: "",
      categoryNo: "",
      levelNo: "",
      levelName: "",
      height: "",
      length: "",
      width: "",
      tonnage: "",
      addtime: "",
      userId: "",
      UserName: "",
    };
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
      levelNo: null,
      levelName: null,
      categoryNo: null,
      categoryName: null,
      height: null,
      length: null,
      width: null,
      tonnage: null,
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

  /** 修改按钮操作 */
  function handleUpdate(row) {
    reset();
    const id = row.id || ids.value;
    getProductLevel(id)
      .then((response) => {
        form.value = response.data;
        open.value = true;
        title.value = "修改产品级别";
      })
      .catch((err) => {
        console.error("获取产品级别详情失败", err);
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
          updateProductLevel(form.value)
            .then(() => {
              proxy.$modal.msgSuccess("修改成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("更新产品级别失败", err);
            });
        } else {
          form.value.delFlag = null;
          form.value.addtime = null;
          form.value.updateTime = null;
          form.value.userId = null;
          addProductLevel(form.value)
            .then(() => {
              proxy.$modal.msgSuccess("新增成功");
              open.value = false;
              getList();
            })
            .catch((err) => {
              console.error("添加产品级别失败", err);
            });
        }
      }
    });
  }

  /** 删除按钮操作 */
  function handleDelete(row) {
    const ids = row.id || ids.value;
    ElMessageBox.confirm(
      '是否确认删除产品级别编号为"' + ids + '"的数据项？',
      "提示",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    )
      .then(() => {
        return delProductLevel(ids);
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
      "system/productLevel/export",
      {
        ...queryParams.value,
      },
      `productLevel_${new Date().getTime()}.xlsx`
    );
  }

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
    getCategoryList();
    updateTableSize();
    window.addEventListener("resize", handleResize);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("resize", handleResize);
  });
</script>

<style scoped lang="scss">
  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    padding-right: 8px;

    .el-icon {
      margin-right: 4px;
    }
  }
</style>
