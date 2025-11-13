<template>
  <div class="app-container">
    <!-- 搜索栏 -->
    <!-- 用 v-show 避免 $refs 丢失 -->
    <el-form
      v-show="showSearch"
      ref="queryFormRef"
      :model="queryParams"
      :inline="true"
      label-width="100px">
      <el-form-item v-if="searchFieldVisibility.dateRange" label="时间范围">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          size="small"
          class="date-range-280"
          unlink-panels
          clearable
          @change="onDateRangeChange" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.customer"
        label="客户名称"
        prop="customer">
        <el-input
          v-model="queryParams.customer"
          placeholder="请输入客户名称"
          clearable
          size="small"
          class="input-standard"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.supplierNames"
        label="供应商"
        prop="supplierNames">
        <el-input
          v-model="queryParams.params.supplierNames"
          placeholder="请输入供应商名称"
          clearable
          size="small"
          class="input-standard"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.landDriverName"
        label="司机名称"
        prop="landDriverName">
        <el-input
          v-model="queryParams.landDriverName"
          placeholder="请输入司机名称"
          clearable
          size="small"
          class="input-medium"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.landCarNo"
        label="车牌"
        prop="landCarNo">
        <el-input
          v-model="queryParams.landCarNo"
          placeholder="请输入车牌"
          clearable
          size="small"
          class="input-short"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.seaDriverName"
        label="海运公司"
        prop="seaDriverName">
        <el-input
          v-model="queryParams.seaDriverName"
          placeholder="请输入海运公司"
          clearable
          size="small"
          class="input-medium"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.seaCarNo"
        label="柜号"
        prop="seaCarNo">
        <el-input
          v-model="queryParams.seaCarNo"
          placeholder="请输入柜号"
          clearable
          size="small"
          class="input-short"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.fleet"
        label="车队名称"
        prop="fleet">
        <el-input
          v-model="queryParams.fleet"
          placeholder="请输入车队名称"
          clearable
          size="small"
          class="input-medium"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.userName"
        label="录入员"
        prop="userName">
        <el-input
          v-model="queryParams.userName"
          placeholder="请输入录入员"
          clearable
          size="small"
          class="input-medium"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.saleManager"
        label="销售经理"
        prop="saleManager">
        <el-input
          v-model="queryParams.saleManager"
          placeholder="请输入销售经理"
          clearable
          size="small"
          class="input-medium"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.checkState"
        label="审核状态"
        prop="checkState">
        <el-select
          style="width: 80px"
          v-model="queryParams.checkState"
          placeholder="请选择"
          size="small"
          clearable
          class="select-standard">
          <el-option
            v-for="item in checkStateOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.isIncludeTaxFactory"
        label="供应商是否开票">
        <el-select
          v-model="queryParams.params.isIncludeTaxFactory"
          placeholder="请选择"
          size="small"
          clearable
          class="input-short"
          style="width: 80px">
          <el-option
            v-for="item in invoiceOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.isIncludeTaxSale"
        label="客户是否开票">
        <el-select
          style="width: 80px"
          v-model="queryParams.params.isIncludeTaxSale"
          placeholder="请选择"
          size="small"
          clearable
          class="input-short">
          <el-option
            v-for="item in invoiceOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.levelName"
        label="级别名称"
        prop="levelName">
        <el-input
          v-model="queryParams.params.levelName"
          placeholder="请输入级别名称"
          clearable
          size="small"
          class="input-medium"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.length"
        label="长度"
        prop="length">
        <el-input
          v-model="queryParams.params.length"
          placeholder="请输入长度"
          clearable
          size="small"
          class="input-short"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.width"
        label="宽度"
        prop="width">
        <el-input
          v-model="queryParams.params.width"
          placeholder="请输入宽度"
          clearable
          size="small"
          class="input-short"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item
        v-if="searchFieldVisibility.height"
        label="厚度"
        prop="height">
        <el-input
          v-model="queryParams.params.height"
          placeholder="请输入厚度"
          clearable
          size="small"
          class="input-short"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          size="small"
          @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="Refresh" size="small" @click="resetQuery"
          >刷新</el-button
        >
        <search-field-control
          :field-map="searchFieldMap"
          :unique-key="'goodsorder-search-fields'"
          @update:visibility="handleSearchFieldVisibility" />
      </el-form-item>
    </el-form>

    <!-- 右侧的工具栏 -->
    <el-row :gutter="10" class="mb8">
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList">
        <!-- 左侧的新增订单的按钮 -->
        <template #left>
          <div style="padding: 10px">
            <el-row :gutter="10" class="mb8">
              <el-col v-if="!isAdjustOrder" :span="1.5">
                <el-button
                  v-hasPermi="['system:goodsorder:add']"
                  type="danger"
                  size="small"
                  @click="handleAdd">
                  添加订单信息
                </el-button>
              </el-col>
            </el-row>
          </div>
        </template>
        <template #export>
          <el-col :span="1.5">
            <el-button
              v-hasPermi="['system:goodsorder:export']"
              plain
              icon="FolderOpened"
              size="small"
              @click="handleExport">
              导出订单目录
            </el-button>
            <el-button
              v-hasPermi="['system:goodsorder:export']"
              plain
              icon="FolderOpened"
              size="small"
              @click="handleExportNoPage">
              导出全部订单
            </el-button>
          </el-col>
        </template>
      </right-toolbar>
    </el-row>

    <!-- 订单表格 数据量较大 -->
    <div class="table-container">
      <!-- 虚拟滚动表格 -->
      <div v-loading="loading" style="position: relative">
        <el-table-v2
          :columns="tableV2Columns"
          :data="goodsOrderList"
          :width="tableWidth"
          :height="tableHeight"
          :row-height="55"
          fixed
          @row-click="handleRowClick">
        </el-table-v2>
      </div>

      <!-- 分页组件 -->
      <pagination
        v-if="total > 0"
        :total="total"
        :page-sizes="[20, 50, 100, 500, 1000, 10000]"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList" />

      <br />

      <div v-if="isAdjustOrder">
        <el-row>
          <el-card class="box-card">
            <template #header>
              <div class="clearfix">
                <span style="font-weight: bold; font-size: 16px"
                  >调整次数示意</span
                >
                <el-tooltip
                  content="负数单，表示该订单为调整订单A后，A订单产生的负数订单，数值与A订单为相反数调整一次意为订单A调整一次,产生的调整单B,记录此时该调整单B为一次调整;调整两次为，对调整单B进行调整，生成调整单C,记录该调整单C为二次调整,以此类推"
                  placement="bottom"
                  effect="light">
                  <el-button style="float: right; padding: 3px 0" type="text"
                    >解释?</el-button
                  >
                </el-tooltip>
              </div>
            </template>
            <el-alert
              title="订单列表点击调整单后，会在此生成调整单，不能对负数单进行调整，且负数单不可修改!"
              type="warning"
              style="margin-bottom: 10px"
              show-icon
              effect="light" />
            <el-tag class="custom-tag">负数单</el-tag>
            <el-tag type="info" class="tag-spacing">调整一次</el-tag>
            <el-tag type="success" class="tag-spacing">调整两次</el-tag>
            <el-tag type="warning" class="tag-spacing">调整三次</el-tag>
            <el-tag
              style="background-color: #ed5b3a; color: white"
              class="tag-spacing"
              >三次以上</el-tag
            >
          </el-card>
        </el-row>
      </div>
    </div>

    <!-- 客户开票列表弹窗 -->
    <el-dialog
      v-model="customerInvoiceListVisible"
      title="客户开票记录"
      width="70%"
      :before-close="closeCustomerInvoiceList"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      append-to-body>
      <div v-if="currentOrderInfo" class="invoice-dialog-content">
        <!-- 订单信息卡片 -->
        <el-card class="order-info-card" shadow="hover">
          <div class="order-info-header">
            <span class="order-title">订单信息</span>
          </div>
          <div class="order-info-content">
            <div class="order-info-item">
              <span class="info-label">订单ID:</span>
              <span class="info-value order-id"
                >#{{ currentOrderInfo.id }}</span
              >
            </div>
            <div class="order-info-item">
              <span class="info-label">客户名称:</span>
              <span class="info-value customer-name">{{
                currentOrderInfo.customer
              }}</span>
            </div>
            <div class="order-info-item">
              <span class="info-label">总货款:</span>
              <span class="info-value total-amount"
                >¥{{
                  Number(currentOrderInfo.allPayments || 0).toLocaleString()
                }}</span
              >
            </div>
          </div>
        </el-card>

        <!-- 操作按钮区域 -->
        <div class="action-bar">
          <div class="action-left">
            <el-tag
              v-if="customerInvoiceList.length > 0"
              type="info"
              size="medium">
              已开票 {{ customerInvoiceList.length }} 次
            </el-tag>
          </div>
          <div class="action-right">
            <el-button
              type="primary"
              size="medium"
              @click="handleAddCustomerInvoice">
              新增开票
            </el-button>
          </div>
        </div>

        <!-- 开票记录表格 -->
        <div class="invoice-table-container">
          <el-table
            v-loading="customerInvoiceListLoading"
            :data="customerInvoiceList"
            border
            stripe
            size="small">
            <el-table-column
              prop="orderDate"
              label="日期"
              align="center"
              width="170">
              <template #default>
                <div class="date-cell">
                  {{
                    currentOrderInfo && currentOrderInfo.orderDate
                      ? parseTime(currentOrderInfo.orderDate, "{y}-{m}-{d}")
                      : "-"
                  }}
                </div>
              </template>
            </el-table-column>
            <el-table-column
              prop="companyName"
              label="客户名称"
              align="center"
              min-width="120">
              <template #default="scope">
                <div class="company-cell">{{ scope.row.companyName }}</div>
              </template>
            </el-table-column>
            <el-table-column
              prop="allPayments"
              label="需开票金额"
              align="center"
              width="110">
              <template #default>
                <div class="amount-cell need-amount">
                  ¥{{
                    Number(
                      currentOrderInfo ? currentOrderInfo.allPayments : 0
                    ).toLocaleString()
                  }}
                </div>
              </template>
            </el-table-column>
            <el-table-column
              prop="invoiceDate"
              label="开票时间"
              align="center"
              width="200">
              <template #default="scope">
                <div class="datetime-cell">
                  {{
                    scope.row.invoiceDate
                      ? parseTime(scope.row.invoiceDate, "{y}-{m}-{d} {h}:{i}")
                      : "-"
                  }}
                </div>
              </template>
            </el-table-column>
            <el-table-column
              prop="invoiceAmount"
              label="开票金额"
              align="center"
              width="130">
              <template #default="scope">
                <div class="amount-cell invoiced-amount">
                  ¥{{ Number(scope.row.invoiceAmount || 0).toLocaleString() }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="累计开票金额" align="center" width="140">
              <template #default="scope">
                <div class="amount-cell accumulated-amount">
                  ¥{{
                    Number(
                      calculateAccumulatedInvoiceAmount(scope.$index)
                    ).toLocaleString()
                  }}
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>

    <!-- 供应商开票列表弹窗 -->
    <el-dialog
      v-model="supplierInvoiceListVisible"
      title="供应商开票记录"
      width="75%"
      :before-close="closeSupplierInvoiceList"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      append-to-body>
      <div v-if="currentOrderInfo" class="invoice-dialog-content">
        <!-- 订单信息卡片 -->
        <el-card class="order-info-card" shadow="hover">
          <div class="order-info-header">
            <span class="order-title">订单信息</span>
          </div>
          <div class="order-info-content">
            <div class="order-info-item">
              <span class="info-label">订单ID:</span>
              <span class="info-value order-id">{{ currentOrderInfo.id }}</span>
            </div>
            <div class="order-info-item">
              <span class="info-label">供应商数量:</span>
              <span class="info-value total-amount"
                >{{ supplierInvoiceGroups.length }} 家</span
              >
            </div>
          </div>
        </el-card>

        <!-- 供应商开票记录分组展示 -->
        <div
          v-if="supplierInvoiceGroups.length > 0"
          class="supplier-groups-container">
          <div
            v-for="group in supplierInvoiceGroups"
            :key="group.companyId"
            class="supplier-group-card">
            <!-- 供应商信息标题 -->
            <div class="supplier-group-header">
              <div class="supplier-info">
                <span class="supplier-name">{{ group.companyName }}</span>
                <el-tag type="warning" size="small" style="margin-left: 10px"
                  >{{ group.invoices.length }} 条记录</el-tag
                >
              </div>
              <div class="supplier-actions">
                <el-button
                  type="primary"
                  size="small"
                  @click="handleAddSupplierInvoice(group)">
                  新增开票
                </el-button>
              </div>
            </div>

            <!-- 该供应商的开票记录表格 -->
            <div class="supplier-table-container">
              <el-table :data="group.invoices" border stripe size="small">
                <el-table-column
                  prop="orderDate"
                  label="日期"
                  align="center"
                  width="170">
                  <template #default>
                    <div class="date-cell">
                      {{
                        currentOrderInfo && currentOrderInfo.orderDate
                          ? parseTime(currentOrderInfo.orderDate, "{y}-{m}-{d}")
                          : "-"
                      }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="companyName"
                  label="供应商名称"
                  align="center"
                  min-width="120">
                  <template #default="scope">
                    <div class="company-cell">{{ scope.row.companyName }}</div>
                  </template>
                </el-table-column>
                <el-table-column label="需开票金额" align="center" width="130">
                  <template #default>
                    <div class="amount-cell need-amount">
                      ¥{{ Number(group.needInvoiceAmount).toLocaleString() }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="invoiceDate"
                  label="开票时间"
                  align="center"
                  width="200">
                  <template #default="scope">
                    <div class="datetime-cell">{{ scope.row.invoiceDate }}</div>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="invoiceAmount"
                  label="开票金额"
                  align="center"
                  width="130">
                  <template #default="scope">
                    <div class="amount-cell invoiced-amount">
                      ¥{{
                        Number(scope.row.invoiceAmount || 0).toLocaleString()
                      }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  label="累计开票金额"
                  align="center"
                  width="140">
                  <template #default="scope">
                    <div class="amount-cell accumulated-amount">
                      ¥{{
                        Number(
                          calculateSupplierAccumulatedInvoiceAmount(
                            group.invoices,
                            scope.$index
                          )
                        ).toLocaleString()
                      }}
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 添加订单弹窗 -->
    <TaskDialog
      v-model="addOrderDialog.visible.value"
      :dialog-id="addOrderDialogId"
      :task-id="addOrderTaskId"
      :title="addOrderDialog.title.value"
      :route-path="route.path"
      :open-event="'open-add-order-dialog'"
      width="90%"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-footer="true"
      :show-cancel="true"
      :show-confirm="true"
      cancel-text="关闭"
      confirm-text="确认"
      @confirm="handleConfirmAddOrder"
      @cancel="addOrderDialog.handleCancel"
      class="add-order-dialog">
      <el-form
        ref="addOrderFormRef"
        :model="addOrderForm"
        :rules="addOrderFormRules"
        label-width="100px"
        class="add-order-form">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="*订单日期" prop="orderDate">
              <el-date-picker
                v-model="addOrderForm.orderDate"
                type="date"
                placeholder="请选择订单日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                size="default" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="*客户" prop="customer">
              <el-row>
                <el-col :span="14">
                  <el-input
                    v-model="addOrderForm.customer"
                    placeholder="请输入客户名称"
                    disabled
                    clearable />
                </el-col>
                <el-col :span="10">
                  <search-option
                    title="客户信息"
                    :limit-info="{ companyType: '客户' }"
                    :get-data="listCompany"
                    query-info="companyName"
                    query-label="公司名称"
                    :query-name="queryCustomerName"
                    @update:queryName="handleUpdateCustomerName"
                    @commitBack="handleCommitBackCustomer"
                    :query-items="queryItemsCustomer">
                    <template #table-columns>
                      <el-table-column
                        label="公司名称"
                        align="center"
                        prop="companyName" />
                      <el-table-column
                        label="销售经理"
                        align="center"
                        prop="salesManager" />
                      <el-table-column
                        label="老板姓名"
                        align="center"
                        prop="leader" />
                      <el-table-column
                        label="老板电话"
                        align="center"
                        prop="leaderTel" />
                      <el-table-column
                        label="区域"
                        align="center"
                        prop="region" />
                      <el-table-column
                        label="联系人"
                        align="center"
                        prop="relationName" />
                    </template>
                  </search-option>
                </el-col>
              </el-row>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="*销售经理" prop="saleManager">
              <el-input
                v-model="addOrderForm.saleManager"
                placeholder="请输入销售经理"
                clearable />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="备注" prop="remarks">
              <el-input
                v-model="addOrderForm.remarks"
                placeholder="请输入备注"
                clearable />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="运输方式" prop="transportMethod">
              <el-radio-group v-model="addOrderForm.transportMethod">
                <el-radio label="陆运">陆运</el-radio>
                <el-radio label="海运">海运</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!-- 订单明细表格操作按钮 -->
      <div class="order-items-toolbar">
        <el-button type="primary" size="small" @click="handleAddOrderItem"
          >添加</el-button
        >
        <el-button type="danger" size="small" @click="handleDeleteOrderItem"
          >删除</el-button
        >
        <el-button type="warning" size="small" @click="handleEditOrderSubItem"
          >编辑子项</el-button
        >
        <el-button type="success" size="small" @click="handleSaveAllOrderItems"
          >全部保存</el-button
        >
      </div>

      <!-- 订单明细表格 -->
      <div class="order-items-table-container">
        <el-table
          ref="orderItemsTableRef"
          :data="orderItemsList"
          border
          stripe
          size="small"
          height="400"
          @selection-change="handleOrderItemSelectionChange">
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column
            type="index"
            label="序号"
            width="60"
            align="center" />
          <el-table-column label="行操作" width="100" align="center">
            <template #default="scope">
              <el-button
                link
                type="primary"
                size="small"
                @click="handleEditOrderItem(scope.row)"
                >编辑</el-button
              >
            </template>
          </el-table-column>
          <el-table-column
            prop="supplierWarehouse"
            label="供应商/仓库"
            width="150"
            align="center"
            show-overflow-tooltip />
          <el-table-column
            prop="levelName"
            label="级别名称"
            width="120"
            align="center"
            show-overflow-tooltip />
          <el-table-column
            prop="unit"
            label="计量单位"
            width="100"
            align="center" />
          <el-table-column
            prop="thickness"
            label="厚度"
            width="80"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.thickness"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column prop="length" label="长度" width="80" align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.length"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column prop="width" label="宽度" width="80" align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.width"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="piecesPerPack"
            label="每包片数"
            width="100"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.piecesPerPack"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column prop="packs" label="包数" width="80" align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.packs"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="factoryPieces"
            label="出厂片数"
            width="100"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.factoryPieces"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="factoryUnitPrice"
            label="出厂单价"
            width="100"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.factoryUnitPrice"
                :v-autoFix="null"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="isIncludeTaxFactory"
            label="是否含税"
            width="100"
            align="center">
            <template #default="scope">
              <el-tag
                :type="scope.row.isIncludeTaxFactory ? 'success' : 'info'"
                size="small">
                {{ scope.row.isIncludeTaxFactory ? "是" : "否" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            prop="miscFee"
            label="杂费"
            width="100"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.miscFee"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="factoryPayment"
            label="出厂货款"
            width="120"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.factoryPayment"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="unloadingPieces"
            label="卸货片数"
            width="100"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.unloadingPieces"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="unloadingPrice"
            label="卸货价"
            width="100"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.unloadingPrice"
                :v-autoFix="null"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="isIncludeTaxSale"
            label="是否含税"
            width="100"
            align="center">
            <template #default="scope">
              <el-tag
                :type="scope.row.isIncludeTaxSale ? 'success' : 'info'"
                size="small">
                {{ scope.row.isIncludeTaxSale ? "是" : "否" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            prop="totalPaymentMiscFee"
            label="总货款杂费"
            width="120"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.totalPaymentMiscFee"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="totalPayment"
            label="总货款"
            width="120"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.totalPayment"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column prop="error" label="误差" width="80" align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.error"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="tonnage"
            label="吨位"
            width="100"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.tonnage"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
          <el-table-column
            prop="totalFreight"
            label="总运"
            width="100"
            align="center">
            <template #default="scope">
              <el-input
                v-model="scope.row.totalFreight"
                v-autoFix="2"
                size="small"
                placeholder="请输入"
                style="width: 100%" />
            </template>
          </el-table-column>
        </el-table>
      </div>
    </TaskDialog>
  </div>
</template>

<script setup>
  import {
    ref,
    reactive,
    computed,
    watch,
    onMounted,
    onBeforeUnmount,
    getCurrentInstance,
    nextTick,
    h,
  } from "vue";
  import { useRoute, useRouter } from "vue-router";
  import {
    ElMessage,
    ElMessageBox,
    ElButton,
    TableV2FixedDir,
    ElForm,
    ElFormItem,
    ElInput,
    ElDatePicker,
    ElRadioGroup,
    ElRadio,
    ElTable,
    ElTableColumn,
    ElTag,
    ElDialog,
    ElCard,
  } from "element-plus";
  import { parseTime } from "@/utils/ruoyi";
  import {
    listGoodsOrder,
    delGoodsOrder,
    auditGoodsOrder,
    getGoodsOrder,
    updateGoodsOrder,
  } from "@/api/order-man/goodsorder";
  import { useColumnVisibility } from "@/hooks/useColumnVisibility";
  import { useCheckFile } from "@/hooks/useCheckFile";
  import { checkPermi } from "@/utils/permission";
  import * as XLSX from "xlsx";
  import {
    cloneDeep,
    isEmpty,
    isArray,
    merge,
    get,
    set,
    map,
    filter,
  } from "lodash";
  import { getDateRangeDays } from "@/utils/index";
  import RightToolbar from "@/components/RightToolbar/index.vue";
  import Pagination from "@/components/Pagination/index.vue";
  import SearchFieldControl from "@/components/SearchFieldControl/index.vue";
  import ExpandCursor from "@/components/ExpandCursor/index.vue";
  import CheckFiles from "@/components/CheckFiles/index.vue";
  import { tableColumns } from "./columns";
  import { searchFieldMap, checkStateOptions, invoiceOptions } from "./config";
  import { YES_OR_NO } from "@/enum/enum";
  import { PUBLIC_DICT_TYPE } from "@/enum/common";
  import {
    preprocessOrderData,
    formatOrderDateRange,
    formatCellValue,
  } from "./utils";
  import { useOrderInvoice } from "./hooks/useOrderInvoice";
  import { listInvoiceOut } from "@/api/order-man/invoiceOut";
  import { listInvoiceIn } from "@/api/order-man/invoiceIn";
  import { listCompany } from "@/api/base-info/company";
  import SearchOption from "@/components/SearchOption/index.vue";
  import { useSearchOption } from "@/hooks/useSearchOption";
  import TaskDialog from "@/components/TaskDialog/index.vue";
  import { useTaskDialog } from "@/hooks/useTaskDialog";
  import useTaskbarStore from "@/store/modules/taskbar";

  const route = useRoute();
  const router = useRouter();
  const { proxy } = getCurrentInstance();

  // 从路由参数获取是否为调整单
  const isAdjustOrder = computed(() => {
    const isAdjust = route.query.isAdjust;
    // 将字符串 "true"/"false" 转换为布尔值，默认为 false
    return isAdjust === "true" || isAdjust === true;
  });

  // 加载中的效果
  const loading = ref(true);
  // 显示搜索条件
  const showSearch = ref(true);
  // 订单总数 用于分页
  const total = ref(0);
  // 订单列表
  const goodsOrderList = ref([]);
  // 搜索字段显示状态
  const searchFieldVisibility = ref({});

  // 本地维护的查询参数
  const queryParams = reactive({
    orderDateStart: null,
    orderDateEnd: null,
    pageNum: 1,
    pageSize: 50,
    customer: "",
    saleManager: "",
    landDriverName: "",
    landCarNo: "",
    seaDriverName: "",
    seaCarNo: "",
    fleet: "",
    userName: "",
    checkState: "",
    params: {
      isIncludeTaxSale: "",
      isIncludeTaxFactory: "",
      supplierNames: "",
      levelName: "",
      length: "",
      width: "",
      height: "",
    },
  });

  // 日期范围
  const dateRange = ref([]);

  // 查询表单引用
  const queryFormRef = ref();

  // 使用列显隐控制
  const { columns } = useColumnVisibility({
    columns: cloneDeep(tableColumns),
    uniqueKey: "goodsorder-table-columns",
    autoSave: true,
    immediate: true,
  });

  // 使用文件更新处理 hook
  const { handleUpdateFilePath } = useCheckFile({
    exclude: [], // 可以根据需要添加额外需要排除的字段
  });

  // 使用订单发票功能 hook
  const {
    hasInvoice,
    updateOrderItemVisibleCustomerInvoice,
    updateOrderItemVisibleSupplierInvoice,
  } = useOrderInvoice();

  // 客户开票列表相关状态
  const customerInvoiceListVisible = ref(false);
  const customerInvoiceList = ref([]);
  const customerInvoiceListLoading = ref(false);
  const currentOrderInfo = ref(null);

  // 供应商开票列表相关状态
  const supplierInvoiceListVisible = ref(false);
  const supplierInvoiceList = ref([]);
  const supplierInvoiceListLoading = ref(false);
  const supplierInvoiceGroups = ref([]);

  // 任务栏 store
  const taskbarStore = useTaskbarStore();

  // 添加订单弹窗相关状态 - 使用 TaskDialog
  const addOrderDialogId = "add-order-dialog";
  const addOrderTaskId = "add-order-task";

  // 使用 TaskDialog hook
  const addOrderDialog = useTaskDialog({
    dialogId: addOrderDialogId,
    taskId: addOrderTaskId,
    title: "添加订单",
    onCancel: handleCloseAddOrderDialog,
  });

  // 确认添加订单
  function handleConfirmAddOrder() {
    if (!addOrderFormRef.value) {
      addOrderDialog.close();
      return;
    }
    addOrderFormRef.value.validate((valid) => {
      if (valid) {
        // TODO: 实现订单提交逻辑
        ElMessage.success("订单添加成功");
        handleCloseAddOrderDialog();
        getList();
      } else {
        ElMessage.warning("请完善必填信息");
        // 验证失败时不关闭弹窗
      }
    });
  }

  const addOrderFormRef = ref();
  const addOrderForm = reactive({
    orderDate: "",
    customer: "",
    customerID: "",
    saleManager: "",
    remarks: "",
    transportMethod: "陆运",
  });
  const addOrderFormRules = {
    orderDate: [
      { required: true, message: "请选择订单日期", trigger: "change" },
    ],
    customer: [{ required: true, message: "请输入客户", trigger: "blur" }],
    saleManager: [
      { required: true, message: "请输入销售经理", trigger: "blur" },
    ],
  };
  const orderItemsList = ref([]);
  const orderItemsTableRef = ref();
  const selectedOrderItems = ref([]);

  // 客户搜索相关 - 使用 useSearchOption hook
  const {
    queryName: queryCustomerName,
    handleUpdateQueryName: handleUpdateCustomerName,
    handleCommitBack: handleCommitBackCustomer,
  } = useSearchOption({
    formData: addOrderForm,
    fieldMapping: {
      companyName: "customer",
      id: "customerID",
      salesManager: "saleManager",
    },
    successMessage: "已选择客户信息",
  });

  // 客户搜索查询项
  const queryItemsCustomer = reactive({
    queryList: [
      {
        id: 1,
        label: "老板姓名",
        prop: "leader",
        type: "input",
        value: "",
      },
    ],
  });

  // 计算可见的列
  const visibleColumns = computed(() => {
    return filter(columns.value, (col) => col.visible !== false);
  });

  // 表格宽度和高度
  const tableWidth = ref(1200);
  const tableHeight = ref(750);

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

          // 查看按钮
          if (checkPermi(["system:goodsorder:query"])) {
            buttons.push(
              h(
                ElButton,
                {
                  link: true,
                  type: "primary",
                  size: "small",
                  onClick: (e) => {
                    e.stopPropagation();
                    checkOrderItemInfo(rowData);
                  },
                },
                { default: () => "查看" }
              )
            );
          }

          // 修改按钮（需要权限）
          if (
            checkPermi(["system:goodsorder:edit"]) &&
            rowData.isedit &&
            rowData.isAdjust >= 0 &&
            !isOrderExpired(rowData.addtime)
          ) {
            buttons.push(
              h(
                ElButton,
                {
                  link: true,
                  type: "primary",
                  size: "small",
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
          if (checkPermi(["system:goodsorder:remove"])) {
            buttons.push(
              h(
                ElButton,
                {
                  link: true,
                  type: "danger",
                  size: "small",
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
      } else if (col.slot === "supplierWarehouse") {
        // 供应商/仓库列
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          const suppliers = get(rowData, "_uniqueSuppliers", []);
          const warehouses = get(rowData, "_uniqueWarehouses", []);

          // 构建供应商和仓库的内容
          const containerChildren = [];

          if (suppliers.length === 0 && warehouses.length === 0) {
            containerChildren.push(h("span", { class: "empty-item" }, "-"));
          } else {
            // 供应商
            suppliers.forEach((supplier, index) => {
              containerChildren.push(
                h(
                  "span",
                  {
                    key: `supplier-${supplier.supplierID}`,
                    class: "supplier-name",
                    onClick: (e) => {
                      e.stopPropagation();
                      // TODO: 实现供应商开票功能
                      // updateOrderItemVisibleSupplierInvoice(rowData, supplier.supplierID);
                    },
                  },
                  supplier.supplier
                )
              );
              if (index < suppliers.length - 1) {
                containerChildren.push(h("span", ", "));
              }
            });

            // 仓库
            if (suppliers.length > 0 && warehouses.length > 0) {
              containerChildren.push(h("span", " "));
            }

            warehouses.forEach((warehouse, index) => {
              containerChildren.push(
                h(
                  "span",
                  {
                    key: `warehouse-${warehouse.storeHouseID}`,
                    class: "warehouse-name",
                  },
                  warehouse.storeHouseName
                )
              );
              if (index < warehouses.length - 1) {
                containerChildren.push(h("span", ", "));
              }
            });
          }

          // 使用 ExpandCursor 组件包裹内容
          const container = h(
            "div",
            { class: "supplier-warehouse-container" },
            containerChildren
          );

          return h(
            ExpandCursor,
            {},
            {
              default: () => container,
            }
          );
        };
      } else if (col.slot === "attachment") {
        // 附件列
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          const attachmentList = get(rowData, "attachmentList", []);
          if (Array.isArray(attachmentList)) {
            return h(CheckFiles, {
              attachmentList: attachmentList,
              flag: "path",
              onNeedToUpdate: (value) => {
                handleUpdateFilePath(
                  value,
                  rowData,
                  getGoodsOrder,
                  updateGoodsOrder
                );
              },
            });
          } else {
            return h(ElTag, { type: "danger" }, () => "加载错误");
          }
        };
      } else if (col.slot === "receivedAttachment") {
        // 收到条附件列
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          const attachmentList = get(rowData, "attachmentList", []);
          if (Array.isArray(attachmentList)) {
            return h(CheckFiles, {
              attachmentList: attachmentList,
              flag: "receiveProof",
              onNeedToUpdate: (value) => {
                handleUpdateFilePath(
                  value,
                  rowData,
                  getGoodsOrder,
                  updateGoodsOrder
                );
              },
            });
          } else {
            return h(ElTag, { type: "danger" }, () => "加载错误");
          }
        };
      } else if (col.slot === "isEdit") {
        // 是否可编辑列
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          const isEdit = get(rowData, "isedit", 0);
          const isEditable = isEdit !== 0;
          return h(
            ElTag,
            {
              type: isEditable ? "success" : "info",
            },
            () => (isEditable ? "是" : "否")
          );
        };
      } else if (col.slot === "customerTax") {
        // 客户是否含税列
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          const hasCustomerInvoice = hasInvoice(
            rowData,
            PUBLIC_DICT_TYPE.CUSTOMER
          );
          if (hasCustomerInvoice) {
            return h(
              ElButton,
              {
                link: true,
                type: "primary",
                size: "small",
                onClick: (e) => {
                  e.stopPropagation();
                  showCustomerInvoiceList(rowData);
                },
              },
              { default: () => "是" }
            );
          } else {
            return h(ElTag, { type: "info" }, () => "否");
          }
        };
      } else if (col.slot === "supplierInvoice") {
        // 供应商是否开票列
        baseColumn.dataKey = "id";
        baseColumn.cellRenderer = ({ rowData }) => {
          const hasSupplierInvoice = hasInvoice(
            rowData,
            PUBLIC_DICT_TYPE.SUPPLIER
          );
          if (hasSupplierInvoice) {
            return h(
              ElButton,
              {
                link: true,
                type: "primary",
                size: "small",
                onClick: (e) => {
                  e.stopPropagation();
                  showSupplierInvoiceList(rowData);
                },
              },
              { default: () => "是" }
            );
          } else {
            return h(ElTag, { type: "info" }, () => "否");
          }
        };
      } else {
        // 普通列使用 dataKey
        baseColumn.dataKey = col.prop;

        // 日期列特殊处理
        if (col.key === 1 && col.prop === "orderDate") {
          baseColumn.cellRenderer = ({ cellData }) => {
            return cellData ? parseTime(cellData, "{y}-{m}-{d}") : "";
          };
        }

        // 如果需要显示溢出提示
        if (col.showOverflowTooltip) {
          const originalRenderer = baseColumn.cellRenderer;
          baseColumn.cellRenderer = ({ cellData, rowData }) => {
            const content = originalRenderer
              ? originalRenderer({ cellData, rowData })
              : cellData ?? "";
            return h(
              "div",
              {
                style:
                  "overflow: hidden; text-overflow: ellipsis; white-space: nowrap;",
                title: String(content),
              },
              content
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

  // 查询列表
  function getList() {
    loading.value = true;

    const query = cloneDeep(queryParams);
    if (!get(queryParams, "isAdjust")) {
      set(query, "isAdjust", isAdjustOrder.value ? -1 : 0);
    }

    listGoodsOrder(query)
      .then((response) => {
        // 直接预处理订单数据
        goodsOrderList.value = preprocessOrderData(get(response, "rows", []));
        total.value = get(response, "total", 0);
        loading.value = false;
      })
      .catch((err) => {
        console.error("查询订单列表失败", err);
        loading.value = false;
      });
  }

  // 行点击事件
  function handleRowClick(row) {
    // 可以在这里添加行点击逻辑
  }

  // 检查订单是否超过7天
  function isOrderExpired(addtime) {
    if (isEmpty(addtime)) return false;
    const addDate = new Date(addtime);
    const currentDate = new Date();
    const daysDiff =
      (currentDate.getTime() - addDate.getTime()) / (24 * 60 * 60 * 1000);
    return daysDiff >= 7;
  }

  // 查看订单详情
  function checkOrderItemInfo(row) {
    ElMessage.info("查看订单详情功能待实现");
  }

  // 处理下拉菜单
  function handleCommand(command, row) {
    switch (command) {
      case "handleUpdate":
        handleUpdate(row);
        break;
      case "handleDelete":
        handleDelete(row);
        break;
      default:
        break;
    }
  }

  // 处理搜索字段显示状态变化
  function handleSearchFieldVisibility(visibilityMap) {
    searchFieldVisibility.value = { ...visibilityMap };
  }

  // 初始化默认查询
  async function initializeDefaultQuery() {
    try {
      const range = (await getDateRangeDays()) || {};
      const startTime = get(range, "startTime");
      const endTime = get(range, "endTime");

      if (startTime && endTime) {
        const start = String(startTime).substring(0, 10);
        const end = String(endTime).substring(0, 10);
        dateRange.value = [start, end];
        set(queryParams, "orderDateStart", start);
        set(queryParams, "orderDateEnd", end);
        const query = cloneDeep(queryParams);
        formatOrderDateRange(query);
        nextTick(() => {
          merge(queryParams, query);
          getList();
        });
      } else {
        // 如果没有获取到默认时间范围，直接调用 getList
        getList();
      }
    } catch (e) {
      console.error("获取默认时间范围失败:", e);
      // 获取失败时也要调用 getList
      getList();
    }
  }

  // 监听搜索表单显隐，更新表格高度
  watch(showSearch, () => {
    updateTableSize();
  });

  // 日期范围变化
  function onDateRangeChange(val) {
    if (isArray(val) && val.length === 2) {
      dateRange.value = val;
      handleQuery();
    } else {
      dateRange.value = [];
    }
  }

  // 搜索查询
  function handleQuery() {
    set(queryParams, "pageNum", 1);
    set(queryParams, "pageSize", 50);

    if (isArray(dateRange.value) && dateRange.value.length === 2) {
      set(queryParams, "orderDateStart", dateRange.value[0]);
      set(queryParams, "orderDateEnd", dateRange.value[1]);
    } else {
      set(queryParams, "orderDateStart", null);
      set(queryParams, "orderDateEnd", null);
    }

    const queryData = cloneDeep(queryParams);
    formatOrderDateRange(queryData);
    merge(queryParams, queryData);
    getList();
  }

  // 重置查询
  function resetQuery() {
    if (queryFormRef.value) {
      queryFormRef.value.resetFields();
    }

    const defaultParams = {
      orderDateStart: null,
      orderDateEnd: null,
      pageNum: 1,
      pageSize: 50,
      customer: "",
      saleManager: "",
      landDriverName: "",
      landCarNo: "",
      seaDriverName: "",
      seaCarNo: "",
      fleet: "",
      userName: "",
      checkState: "",
      params: {
        isIncludeTaxSale: "",
        isIncludeTaxFactory: "",
        supplierNames: "",
        levelName: "",
        length: "",
        width: "",
        height: "",
      },
    };

    merge(queryParams, defaultParams);
    dateRange.value = [];
    handleQuery();
  }

  // 删除订单
  function handleDelete(row) {
    const ids = row.id;
    ElMessageBox.confirm('是否确认删除订单ID为"' + ids + '"的订单？', "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    })
      .then(() => {
        return delGoodsOrder(ids);
      })
      .then(() => {
        getList();
        proxy.$modal.msgSuccess("删除成功");
      })
      .catch(() => {});
  }

  // 修改订单
  function handleUpdate(row) {
    // TODO: 需要实现订单修改功能
    ElMessage.info("修改订单功能待实现");
  }

  // 添加订单
  function handleAdd() {
    // 重置表单
    Object.assign(addOrderForm, {
      orderDate: "",
      customer: "",
      customerID: "",
      saleManager: "",
      remarks: "",
      transportMethod: "陆运",
    });
    // 重置客户搜索
    queryCustomerName.value = "";
    orderItemsList.value = [];
    selectedOrderItems.value = [];
    // 打开弹窗
    addOrderDialog.open();
  }

  // 关闭添加订单弹窗
  function handleCloseAddOrderDialog() {
    addOrderDialog.close();
    if (addOrderFormRef.value) {
      addOrderFormRef.value.resetFields();
    }
    // 重置客户搜索
    queryCustomerName.value = "";
    orderItemsList.value = [];
    selectedOrderItems.value = [];
  }

  // 添加订单明细
  function handleAddOrderItem() {
    orderItemsList.value.push({
      supplierWarehouse: "",
      levelName: "",
      unit: "",
      thickness: "",
      length: "",
      width: "",
      piecesPerPack: "",
      packs: "",
      factoryPieces: "",
      factoryUnitPrice: "",
      isIncludeTaxFactory: false,
      miscFee: "",
      factoryPayment: "",
      unloadingPieces: "",
      unloadingPrice: "",
      isIncludeTaxSale: false,
      totalPaymentMiscFee: "",
      totalPayment: "",
      error: "",
      tonnage: "",
      totalFreight: "",
    });
  }

  // 删除订单明细
  function handleDeleteOrderItem() {
    if (selectedOrderItems.value.length === 0) {
      ElMessage.warning("请选择要删除的订单明细");
      return;
    }
    const selectedIds = selectedOrderItems.value.map((item) => item.id || item);
    orderItemsList.value = orderItemsList.value.filter(
      (item, index) => !selectedIds.includes(index)
    );
    selectedOrderItems.value = [];
    ElMessage.success("删除成功");
  }

  // 编辑订单明细
  function handleEditOrderItem(row) {
    // TODO: 实现编辑订单明细功能
    ElMessage.info("编辑订单明细功能待实现");
  }

  // 编辑子项
  function handleEditOrderSubItem() {
    if (selectedOrderItems.value.length === 0) {
      ElMessage.warning("请选择要编辑的订单明细");
      return;
    }
    // TODO: 实现编辑子项功能
    ElMessage.info("编辑子项功能待实现");
  }

  // 全部保存订单明细
  function handleSaveAllOrderItems() {
    if (orderItemsList.value.length === 0) {
      ElMessage.warning("没有可保存的订单明细");
      return;
    }
    // TODO: 实现全部保存功能
    ElMessage.success("全部保存成功");
  }

  // 订单明细选择变化
  function handleOrderItemSelectionChange(selection) {
    selectedOrderItems.value = selection;
  }

  // ==================== 客户开票列表相关方法 ====================
  // 获取客户开票列表
  async function getCustomerInvoiceList(orderId) {
    customerInvoiceListLoading.value = true;
    try {
      const response = await listInvoiceOut({
        noPage: true,
        isOrderTax: orderId,
      });
      if (response.code === 200) {
        customerInvoiceList.value = response.rows || [];
      } else {
        ElMessage.error(response.msg || "获取开票列表失败");
        customerInvoiceList.value = [];
      }
    } catch (error) {
      ElMessage.error("获取开票列表失败");
      customerInvoiceList.value = [];
    } finally {
      customerInvoiceListLoading.value = false;
    }
  }

  // 显示客户开票列表弹窗
  function showCustomerInvoiceList(row) {
    currentOrderInfo.value = row;
    customerInvoiceListVisible.value = true;
    getCustomerInvoiceList(row.id);
  }

  // 关闭客户开票列表弹窗
  function closeCustomerInvoiceList() {
    customerInvoiceListVisible.value = false;
    customerInvoiceList.value = [];
    currentOrderInfo.value = null;
  }

  // 添加新的客户开票
  function handleAddCustomerInvoice() {
    if (!currentOrderInfo.value) return;
    updateOrderItemVisibleCustomerInvoice(currentOrderInfo.value);
    closeCustomerInvoiceList();
  }

  // 计算累计开票金额
  function calculateAccumulatedInvoiceAmount(index) {
    let accumulated = 0;
    for (let i = 0; i <= index; i++) {
      accumulated += Number(customerInvoiceList.value[i].invoiceAmount || 0);
    }
    return accumulated.toFixed(2);
  }

  // ==================== 供应商开票列表相关方法 ====================
  // 获取供应商开票列表
  async function getSupplierInvoiceList(orderId) {
    supplierInvoiceListLoading.value = true;
    try {
      const response = await listInvoiceIn({
        noPage: true,
        isOrderTax: orderId,
      });
      if (response.code === 200) {
        supplierInvoiceList.value = response.rows || [];
        groupSupplierInvoicesByCompany();
      } else {
        ElMessage.error(response.msg || "获取供应商开票列表失败");
        supplierInvoiceList.value = [];
        supplierInvoiceGroups.value = [];
      }
    } catch (error) {
      ElMessage.error("获取供应商开票列表失败");
      supplierInvoiceList.value = [];
      supplierInvoiceGroups.value = [];
    } finally {
      supplierInvoiceListLoading.value = false;
    }
  }

  // 按供应商分组开票记录
  function groupSupplierInvoicesByCompany() {
    const groups = {};
    supplierInvoiceList.value.forEach((invoice) => {
      const companyId = invoice.companyID;
      if (!groups[companyId]) {
        groups[companyId] = {
          companyId: companyId,
          companyName: invoice.companyName,
          invoices: [],
          totalInvoiceAmount: 0,
          needInvoiceAmount: 0,
        };
      }
      groups[companyId].invoices.push(invoice);
      groups[companyId].totalInvoiceAmount += Number(
        invoice.invoiceAmount || 0
      );
    });

    // 计算每个供应商的需开票金额（从订单详情中获取）
    if (currentOrderInfo.value && currentOrderInfo.value.smailOrderDetails) {
      currentOrderInfo.value.smailOrderDetails.forEach((detail) => {
        if (detail.supplierID && groups[detail.supplierID]) {
          groups[detail.supplierID].needInvoiceAmount += Number(
            detail.paymentFactory || 0
          );
        }
      });
    }

    // 如果订单中有供应商但没有开票记录，也要创建分组
    if (currentOrderInfo.value && currentOrderInfo.value.smailOrderDetails) {
      currentOrderInfo.value.smailOrderDetails.forEach((detail) => {
        if (
          detail.supplierID &&
          !groups[detail.supplierID] &&
          detail.supplier
        ) {
          groups[detail.supplierID] = {
            companyId: detail.supplierID,
            companyName: detail.supplier,
            invoices: [],
            totalInvoiceAmount: 0,
            needInvoiceAmount: Number(detail.paymentFactory || 0),
          };
        }
      });
    }

    supplierInvoiceGroups.value = Object.values(groups);
  }

  // 显示供应商开票列表弹窗
  async function showSupplierInvoiceList(row) {
    currentOrderInfo.value = row;
    supplierInvoiceListVisible.value = true;
    // 先获取订单详情，以便计算需开票金额
    try {
      const orderRes = await getGoodsOrder(row.id);
      if (orderRes.data) {
        currentOrderInfo.value = orderRes.data;
      }
    } catch (error) {
      console.error("获取订单详情失败:", error);
    }
    getSupplierInvoiceList(row.id);
  }

  // 关闭供应商开票列表弹窗
  function closeSupplierInvoiceList() {
    supplierInvoiceListVisible.value = false;
    supplierInvoiceList.value = [];
    supplierInvoiceGroups.value = [];
    currentOrderInfo.value = null;
  }

  // 添加新的供应商开票
  function handleAddSupplierInvoice(supplierGroup) {
    if (!currentOrderInfo.value) return;
    updateOrderItemVisibleSupplierInvoice(
      currentOrderInfo.value,
      supplierGroup.companyId
    );
    closeSupplierInvoiceList();
  }

  // 计算供应商累计开票金额
  function calculateSupplierAccumulatedInvoiceAmount(invoices, index) {
    let accumulated = 0;
    for (let i = 0; i <= index; i++) {
      accumulated += Number(invoices[i].invoiceAmount || 0);
    }
    return accumulated.toFixed(2);
  }

  // 审核订单
  function handleCheck(row) {
    ElMessageBox.confirm("是否审核该信息?", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    })
      .then(() => {
        return auditGoodsOrder({ id: row.id, isaudit: YES_OR_NO.YES });
      })
      .then(() => {
        ElMessage.success("操作成功~!");
        getList();
      })
      .catch(() => {});
  }

  // 导出订单
  function handleExport() {
    try {
      ElMessage({
        message: "正在生成Excel文件，请稍候...",
        type: "info",
      });
      const excelData = generateExcelData();
      downloadExcel(excelData);
      ElMessage({
        message: "Excel文件导出成功！",
        type: "success",
      });
    } catch (error) {
      console.error("Excel导出失败:", error);
      ElMessage({
        message: "Excel导出失败，请重试",
        type: "error",
      });
    }
  }

  // 生成Excel数据
  function generateExcelData() {
    const visibleCols = filter(columns.value, (col) => col.visible);
    const headers = map(visibleCols, "label");
    const rows = map(goodsOrderList.value, (row) => {
      return map(visibleCols, (col) => formatCellValue(row, col.key));
    });
    return { headers, rows };
  }

  // 下载Excel文件
  function downloadExcel(data) {
    const worksheetData = [data.headers, ...data.rows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    const colWidths = data.headers.map(() => ({ wch: 15 }));
    worksheet["!cols"] = colWidths;
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "订单列表");
    const fileName = `订单列表_${parseTime(
      new Date(),
      "{y}{m}{d}_{h}{i}{s}"
    )}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  }

  // 订单列表 不分页的导出
  function handleExportNoPage() {
    proxy.download(
      "system/goodsOrder/export",
      merge(cloneDeep(queryParams), {
        isAdjusted: isAdjustOrder.value ? 1 : 0,
        noPage: true,
      }),
      `goodsOrder_${Date.now()}.xlsx`
    );
  }

  // 计算表格宽度和高度
  function updateTableSize() {
    nextTick(() => {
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

  // 监听打开弹窗事件（用于路由切换后恢复弹窗）
  const handleOpenAddOrderDialog = (event) => {
    const { taskId } = event.detail || {};
    if (taskId === addOrderTaskId) {
      addOrderDialog.open();
    }
  };

  onMounted(async () => {
    // 初始化默认查询
    await initializeDefaultQuery();
    updateTableSize();
    window.addEventListener("resize", handleResize);
    // 监听打开弹窗事件
    window.addEventListener("open-add-order-dialog", handleOpenAddOrderDialog);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("resize", handleResize);
    // 移除打开弹窗事件监听
    window.removeEventListener(
      "open-add-order-dialog",
      handleOpenAddOrderDialog
    );
  });
</script>

<style scoped lang="scss">
  // 供应商和仓库的容器
  .supplier-warehouse-container {
    display: inline-flex;
    align-items: center;
    justify-content: flex-start;
    flex-wrap: nowrap;
    gap: 4px;
    max-width: 100%;
    overflow: hidden;
    line-height: 1.2;
  }

  .supplier-name {
    color: #409eff;
    cursor: pointer;
    display: inline-block;
    margin-right: 4px;
    white-space: nowrap;
    font-weight: 500;
    &:hover {
      color: #df6565;
      font-weight: bold;
    }
    &:not(:last-of-type)::after {
      content: ",";
      margin-right: 4px;
      color: #909399;
    }
  }

  .warehouse-name {
    color: #67c23a;
    display: inline-block;
    margin-right: 4px;
    white-space: nowrap;
    font-weight: 500;
    &:not(:last-of-type)::after {
      content: ",";
      margin-right: 4px;
      color: #909399;
    }
  }

  .empty-item {
    color: #909399;
    display: inline-block;
    font-style: italic;
  }

  .tag-spacing {
    margin-right: 8px;
  }

  .custom-tag {
    background-color: #ffffff !important;
    border: 0.4px solid #aed3fa !important;
    color: #a6a5a5 !important;
    font-weight: bold;
    margin-right: 8px;
  }

  // 表格容器样式
  .table-container {
    position: relative;
  }

  // 开票列表弹窗样式
  .invoice-dialog-content {
    padding: 0;
  }

  .order-info-card {
    margin-bottom: 20px;
    border-radius: 8px;
    border: 1px solid #e4e7ed;

    .order-info-header {
      display: flex;
      align-items: center;
      margin-bottom: 15px;
      color: #409eff;

      .order-title {
        font-size: 16px;
        font-weight: 600;
      }
    }

    .order-info-content {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;

      .order-info-item {
        display: flex;
        align-items: center;
        flex: 1;
        min-width: 200px;

        .info-label {
          color: #606266;
          font-weight: 500;
          margin-right: 8px;
          white-space: nowrap;
        }

        .info-value {
          font-weight: 600;

          &.order-id {
            color: #409eff;
          }

          &.customer-name {
            color: #67c23a;
          }

          &.total-amount {
            color: #e6a23c;
            font-size: 16px;
          }
        }
      }
    }
  }

  .action-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .invoice-table-container {
    .invoice-table {
      border-radius: 8px;
      overflow: hidden;

      .date-cell,
      .datetime-cell,
      .company-cell {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .amount-cell {
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;

        &.need-amount {
          color: #e6a23c;
        }

        &.invoiced-amount {
          color: #67c23a;
        }

        &.accumulated-amount {
          color: #409eff;
          font-size: 14px;
        }
      }
    }
  }

  .supplier-groups-container {
    .supplier-group-card {
      margin-bottom: 25px;
      border: 1px solid #e4e7ed;
      border-radius: 8px;
      overflow: hidden;
      background: #fff;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

      &:last-child {
        margin-bottom: 0;
      }

      .supplier-group-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 15px 20px;
        background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
        border-bottom: 1px solid #e4e7ed;

        .supplier-info {
          display: flex;
          align-items: center;

          .supplier-name {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
          }
        }
      }

      .supplier-table-container {
        padding: 0;

        .supplier-invoice-table {
          border: none;
          margin: 0;

          .date-cell,
          .datetime-cell,
          .company-cell {
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .amount-cell {
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;

            &.need-amount {
              color: #e6a23c;
            }

            &.invoiced-amount {
              color: #67c23a;
            }

            &.accumulated-amount {
              color: #409eff;
              font-size: 14px;
            }
          }
        }
      }
    }
  }

  // 添加订单弹窗样式
  .add-order-dialog {
    .el-dialog__body {
      padding: 20px;
    }
  }

  .add-order-form {
    margin-bottom: 20px;
    padding: 20px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }

  .order-items-toolbar {
    margin-bottom: 15px;
    display: flex;
    gap: 10px;
  }

  .order-items-table-container {
    max-height: 450px;
    overflow: auto;
  }
</style>
