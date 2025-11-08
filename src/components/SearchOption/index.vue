<template>
  <div>
    <!-- 按钮组 - 悬停显示清空按钮 -->
    <div class="button-group">
      <el-button
        size="small"
        :icon="icon"
        type="primary"
        @click="handleCallBack"
        :disabled="disable"
        class="search-btn"></el-button>
      <el-button
        size="small"
        icon="Delete"
        type="danger"
        @click="handleClear"
        :disabled="disable"
        class="clear-btn"></el-button>
    </div>

    <!-- 弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="title"
      :width="width"
      :close-on-click-modal="false"
      append-to-body>
      <!-- 弹出的表格内容 -->
      <el-row>
        <div>
          <el-form
            ref="queryFormRef"
            :model="computedQueryItems"
            size="small"
            :inline="true"
            label-width="100px">
            <el-form-item :label="queryLabel">
              <div class="input-wrapper">
                <!-- 隐藏的测量元素，用于获取文本实际宽度 -->
                <span ref="widthMeasureRef" class="width-measure">{{
                  spanText
                }}</span>
                <el-input
                  v-model="query"
                  type="text"
                  placeholder="请输入"
                  size="small"
                  clearable
                  @input="updateInputWidth"
                  :style="{ width: inputWidth }"></el-input>
              </div>
            </el-form-item>
            <el-form-item
              v-for="item in computedQueryItems.queryList"
              :label="item.label"
              :prop="item.prop"
              :key="item.id">
              <template v-if="item.type === 'input'">
                <el-input
                  v-model="item.value"
                  placeholder="请输入"
                  size="small"
                  clearable></el-input>
              </template>
              <template v-else-if="item.type === 'select'">
                <el-select
                  v-model="item.value"
                  size="small"
                  placeholder="请选择"
                  clearable>
                  <el-option
                    v-for="option in item.options"
                    :key="option.value"
                    :label="option.label"
                    :value="option.value"></el-option>
                </el-select>
              </template>
              <template v-else-if="item.type === 'date-picker'">
                <el-date-picker
                  v-model="item.value"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="选择日期"
                  size="small"
                  clearable></el-date-picker>
              </template>
              <template v-else-if="item.type === 'date-range-picker'">
                <el-date-picker
                  v-model="item.value"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                  size="small"
                  clearable></el-date-picker>
              </template>
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                size="small"
                @click="handleSearchInfo"
                :disabled="disable"
                >搜索</el-button
              >
            </el-form-item>
          </el-form>
        </div>
        <el-table
          size="small"
          :key="tableData.length"
          v-loading="loading"
          :data="tableData"
          border>
          <el-table-column label="操作" width="60" align="center">
            <template #default="scope">
              <el-button
                type="danger"
                size="small"
                :disabled="disable"
                @click="commitSomeThing(scope.row)"
                >确认</el-button
              >
            </template>
          </el-table-column>
          <slot name="table-columns" :tableData="tableData"></slot>
        </el-table>
        <pagination
          v-if="isPage"
          v-show="total > 0"
          :total="total"
          v-model:page="pageNum"
          v-model:limit="pageSize"
          @pagination="getList" />
      </el-row>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCancel">取 消</el-button>
          <el-button type="primary" @click="handleSubmit">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
  import { ref, computed, watch, onMounted, nextTick } from "vue";
  import _ from "lodash";

  /**
   * SearchOption 通用搜索选择组件
   *
   * Props:
   * - getData: 获取数据的函数（必传）
   * - limitInfo: 限制条件对象（必传）
   * - title: 弹出框标题（默认：'请选择'）
   * - icon: 组件图标（默认：'Search'）
   * - queryInfo: 搜索框查询字段（默认：'name'）
   * - queryName: 搜索框输入值（默认：'name'）
   * - queryLabel: 搜索框标签（默认：'name'）
   * - disable: 是否禁用（默认：false）
   * - queryItems: 搜索项集合（默认：{ queryList: [] }）
   * - width: 弹窗宽度（默认：'65%'）
   * - isPage: 是否分页（默认：true）
   * - extraParams: 额外查询参数（默认：null）
   *
   * Events:
   * - update:queryName: 更新 queryName 值
   * - update:queryItems: 更新 queryItems 值
   * - commitBack: 点击确认后的回调，参数为选中的对象
   */

  const props = defineProps({
    // 获取数据的函数（必传）
    getData: {
      type: Function,
      required: true,
    },
    // 限制条件（必传）
    limitInfo: {
      type: Object,
      required: true,
    },
    // 弹出框的标题
    title: {
      type: String,
      default: "请选择",
    },
    // 图标信息
    icon: {
      type: String,
      default: "Search",
    },
    // 查询条件
    queryInfo: {
      type: String,
      default: "name",
    },
    queryName: {
      type: String,
      default: "",
    },
    // 查询标签
    queryLabel: {
      type: String,
      default: "name",
    },
    disable: {
      type: Boolean,
      default: false,
    },
    // 搜索项集合
    queryItems: {
      type: Object,
      default: () => {
        return {
          queryList: [],
        };
      },
    },
    // 弹窗宽度
    width: {
      type: [Number, String],
      default: "65%",
    },
    // 请求方法返回的数据是否分页
    isPage: {
      type: Boolean,
      default: true,
    },
    // 额外的查询参数信息
    extraParams: {
      type: Object,
      default: () => {
        return null;
      },
    },
  });

  const emit = defineEmits([
    "update:queryName",
    "update:queryItems",
    "commitBack",
  ]);

  // 显示总行数
  const total = ref(0);
  const pageNum = ref(1);
  const pageSize = ref(20);
  const dialogVisible = ref(false);
  // 加载效果
  const loading = ref(false);
  const tableData = ref([]);
  // 输入框宽度
  const inputWidth = ref("160px");
  // span文本内容（用于测量宽度）
  const spanText = ref("");
  const widthMeasureRef = ref(null);
  const queryFormRef = ref(null);

  // 计算属性：query
  const query = computed({
    get() {
      return props.queryName;
    },
    set(val) {
      emit("update:queryName", val);
    },
  });

  // 计算属性：queryItems
  const computedQueryItems = computed({
    get() {
      return props.queryItems;
    },
    set(val) {
      emit("update:queryItems", val);
    },
  });

  // 是否为params的限制信息
  const isParamsLimitInfo = computed(() => {
    return (
      props.limitInfo &&
      props.limitInfo.__params &&
      Object.keys(props.limitInfo.__params).length > 0
    );
  });

  // 监听 query 变化
  watch(query, (newVal) => {
    const queryParams = Object.create({});
    Object.defineProperty(queryParams, props.queryInfo, {
      value: newVal,
      enumerable: true,
    });
    Object.assign(props.limitInfo, queryParams);
  });

  // 更新输入框宽度（参考CSDN文章思路：使用隐藏span测量宽度）
  function updateInputWidth() {
    spanText.value = query.value || "";
    nextTick(() => {
      // 使用nextTick确保DOM更新后再获取宽度
      const spanEl = widthMeasureRef.value;
      if (spanEl) {
        const minWidth = 160; // 最小宽度
        const maxWidth = 400; // 最大宽度
        const padding = 30; // 输入框内边距和清空图标的空间
        const textWidth = spanEl.offsetWidth;
        const calculatedWidth =
          textWidth < minWidth
            ? minWidth
            : Math.min(textWidth + padding, maxWidth);
        inputWidth.value = calculatedWidth + "px";
      }
    });
  }

  // 获取表格数据
  function getTableData() {
    const query = {
      ...props.limitInfo,
      pageNum: pageNum.value,
      pageSize: pageSize.value,
    };

    // 判断一下 如果额外的请求参数不为空
    if (props.extraParams != null) {
      Object.assign(query, props.extraParams);
    }

    return props.getData(query).then((res) => {
      total.value = res.total || 0;
      tableData.value = res.rows || [];
      loading.value = false;
    });
  }

  function getList() {
    // 启动加载效果
    loading.value = true;
    // 获取表格数据
    getTableData();
  }

  // 点击弹窗
  function handleCallBack() {
    // 刷新状态
    tableData.value = [];
    // 初始化params属性
    _.set(props.limitInfo, "params", {});

    // 这里需要加一个特殊逻辑 支持limitInfo传入放置于params的属性
    if (isParamsLimitInfo.value) {
      Object.assign(props.limitInfo.params, props.limitInfo.__params);
      delete props.limitInfo.__params;
    }

    console.log(`已设置params属性`, props.limitInfo);
    // 获取数据 渲染表格
    getList();
    dialogVisible.value = true;
  }

  // 点击确认
  function commitSomeThing(row) {
    emit("commitBack", row);
    query.value = "";
    inputWidth.value = "160px"; // 重置宽度
    Object.keys(computedQueryItems.value.queryList).forEach((key) => {
      computedQueryItems.value.queryList[key].value = "";
    });
    dialogVisible.value = false;
  }

  // 条件查询
  function handleSearchInfo() {
    // 确保 params 属性存在，如果不存在则初始化
    if (!props.limitInfo.params) {
      props.limitInfo.params = {};
    }

    if (computedQueryItems.value.queryList.length > 0) {
      console.log(
        `computedQueryItems.queryList`,
        computedQueryItems.value.queryList
      );

      for (let item of computedQueryItems.value.queryList) {
        const queryItem = _.cloneDeep(item);

        // 如果是params的查询参数
        if (
          queryItem &&
          queryItem?.extraInfo &&
          queryItem?.extraInfo?.__isParams
        ) {
          // 如果是复合数据 如时间范围
          if (queryItem && queryItem?.extraInfo.__isMultiple) {
            const mutilMeta = (queryItem.prop + "").split("&");

            if (!Array.isArray(mutilMeta)) {
              throw new Error("组件内部错误,请检查复合查询参数是否正确");
            }

            mutilMeta.forEach((meta, index) => {
              props.limitInfo.params[meta] = Array.isArray(queryItem.value)
                ? queryItem.value[index]
                : "";
            });

            continue;
          }

          console.log(`limitInfo`, props.limitInfo);
          console.log(`limitInfo.params`, props.limitInfo.params);

          // 如果不是 直接添加
          props.limitInfo.params[queryItem.prop] = queryItem.value;

          continue;
        }

        props.limitInfo[queryItem.prop] = queryItem.value;
      }
    }

    props.limitInfo[props.queryInfo] = query.value;

    pageNum.value = 1; // 重置页码
    getList();
  }

  function handleCancel() {
    query.value = "";
    inputWidth.value = "160px"; // 重置宽度
    Object.keys(computedQueryItems.value.queryList).forEach((key) => {
      computedQueryItems.value.queryList[key].value = "";
    });
    dialogVisible.value = false;
  }

  function handleSubmit() {
    query.value = "";
    inputWidth.value = "160px"; // 重置宽度
    Object.keys(computedQueryItems.value.queryList).forEach((key) => {
      computedQueryItems.value.queryList[key].value = "";
    });
    dialogVisible.value = false;
  }

  // 点击清空按钮
  function handleClear() {
    emit("commitBack", {});
    query.value = "";
    inputWidth.value = "160px"; // 重置宽度
    Object.keys(computedQueryItems.value.queryList).forEach((key) => {
      computedQueryItems.value.queryList[key].value = "";
    });
  }

  onMounted(() => {
    // 初始化输入框宽度
    updateInputWidth();
  });
</script>

<style scoped lang="scss">
  // 按钮组悬停效果
  .button-group {
    display: inline-flex;
    align-items: center;
    gap: 0;
    position: relative;

    .search-btn {
      flex-shrink: 0;
      transition: all 0.3s ease;
    }

    .clear-btn {
      position: absolute;
      left: 100%;
      opacity: 0;
      visibility: hidden;
      transition: all 0.3s ease;
      margin-left: 4px;
      z-index: 999999;
    }

    &:hover {
      .clear-btn {
        opacity: 1;
        visibility: visible;
        z-index: 999999;
      }
    }
  }

  .el-form {
    margin-bottom: 10px;
    display: flex;
    flex-wrap: wrap;

    .el-form-item {
      margin-right: 15px;
      margin-bottom: 10px;
      flex: 0 0 auto;
    }
  }

  .el-table {
    margin-top: 10px;
    font-size: 13px;

    :deep(.el-table__header th) {
      padding: 8px 0;
    }

    :deep(.el-table__body td) {
      padding: 8px 0;
    }
  }

  .pagination {
    margin-top: 10px;
    text-align: right;

    :deep(.el-pagination__total),
    :deep(.el-pagination__jump) {
      font-size: 13px;
    }

    :deep(.el-pager li) {
      min-width: 24px;
      height: 24px;
      line-height: 24px;
      font-size: 13px;
    }

    :deep(.btn-prev),
    :deep(.btn-next) {
      min-width: 24px;
      height: 24px;
      line-height: 24px;
    }
  }

  // 输入框包装器
  .input-wrapper {
    position: relative;
    display: inline-block;
  }

  // 隐藏的测量元素（参考CSDN文章思路）
  .width-measure {
    font-size: 13px; // 与输入框字体大小保持一致（size="small"）
    position: absolute;
    left: 0;
    padding: 0 15px; // 与el-input的padding保持一致
    white-space: nowrap;
    visibility: hidden;
    pointer-events: none;
  }
</style>
