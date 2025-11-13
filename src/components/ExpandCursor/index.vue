<template>
  <div
    class="expand-cursor-wrapper"
    :class="{ 'has-overflow': showExpandButton, 'input-style': inputStyle }">
    <div ref="textContainer" class="text-container" :style="containerStyle">
      <!-- 如果有插槽，使用插槽；否则使用文本 -->
      <span v-if="!hasSlot" ref="textContent" class="text-content">{{
        displayText
      }}</span>
      <span v-else ref="textContent" class="text-content">
        <slot></slot>
      </span>
    </div>
    <!-- 测量元素：用于测量内容的实际宽度 -->
    <span v-if="!hasSlot" ref="measureElement" class="measure-element">{{
      displayText
    }}</span>
    <span v-else ref="measureElement" class="measure-element"></span>
    <el-popover
      v-if="showExpandButton"
      ref="popover"
      placement="top"
      width="auto"
      trigger="click"
      :popper-class="popoverClass"
      :open-delay="0">
      <div class="popover-content">
        <!-- Popover 中显示插槽或文本 -->
        <slot v-if="hasSlot"></slot>
        <span v-else>{{ text }}</span>
      </div>
      <template #reference>
        <span
          class="expand-button"
          :class="{ 'input-style-button': inputStyle }">
          <el-icon><ArrowDownBold /></el-icon>
        </span>
      </template>
    </el-popover>
  </div>
</template>

<script setup>
  import {
    ref,
    computed,
    watch,
    onMounted,
    onBeforeUnmount,
    nextTick,
    useSlots,
  } from "vue";

  const props = defineProps({
    // 显示的文本内容
    text: {
      type: [String, Number],
      default: "",
    },
    // 文本容器的最大宽度（如果未设置，则使用父容器宽度）
    maxWidth: {
      type: [String, Number],
      default: null,
    },
    // Popover 的类名
    popoverClass: {
      type: String,
      default: "expand-cursor-popover",
    },
    // 是否禁用溢出检测
    disabled: {
      type: Boolean,
      default: false,
    },
    // 文本对齐方式
    textAlign: {
      type: String,
      default: "left",
      validator: (value) => ["left", "center", "right"].includes(value),
    },
    // 是否使用输入框样式（带边框）
    inputStyle: {
      type: Boolean,
      default: false,
    },
    // 输入框尺寸 (mini, small, medium)
    size: {
      type: String,
      default: "mini",
      validator: (value) => ["mini", "small", "medium"].includes(value),
    },
  });

  const slots = useSlots();

  // 响应式数据
  const isOverflowing = ref(false);
  const resizeObserver = ref(null);
  const resizeHandler = ref(null);

  // 模板引用
  const textContainer = ref(null);
  const textContent = ref(null);
  const measureElement = ref(null);
  const popover = ref(null);

  // 计算属性
  // 检查是否有插槽内容
  const hasSlot = computed(() => {
    return !!slots.default && slots.default().length > 0;
  });

  // 计算显示的文本内容
  const displayText = computed(() => {
    return props.text != null ? String(props.text) : "";
  });

  // 计算是否有内容（插槽或文本）
  const hasContent = computed(() => {
    return hasSlot.value || displayText.value;
  });

  // 计算是否需要显示扩展按钮
  const showExpandButton = computed(() => {
    if (props.disabled || !hasContent.value) {
      return false;
    }
    return isOverflowing.value;
  });

  // 计算容器的样式
  const containerStyle = computed(() => {
    const styles = {
      textAlign: props.textAlign,
    };

    if (props.maxWidth !== null) {
      const maxWidth =
        typeof props.maxWidth === "number"
          ? `${props.maxWidth}px`
          : props.maxWidth;
      styles.maxWidth = maxWidth;
    }

    return styles;
  });

  /**
   * 检查内容是否溢出
   * 使用测量元素来测量内容（文本或插槽）的实际宽度，并与 maxWidth 进行比较
   */
  function checkOverflow() {
    if (props.disabled || !hasContent.value) {
      isOverflowing.value = false;
      return;
    }

    nextTick(() => {
      const measureEl = measureElement.value;
      const container = textContainer.value;

      if (!measureEl || !container) {
        isOverflowing.value = false;
        return;
      }

      // 复制实际内容元素的样式到测量元素
      const textEl = textContent.value;
      if (textEl) {
        const computedStyle = window.getComputedStyle(textEl);
        // 设置影响宽度的关键样式
        measureEl.style.fontSize = computedStyle.fontSize;
        measureEl.style.fontWeight = computedStyle.fontWeight;
        measureEl.style.fontFamily = computedStyle.fontFamily;
        measureEl.style.fontStyle = computedStyle.fontStyle;
        measureEl.style.fontVariant = computedStyle.fontVariant;
        measureEl.style.letterSpacing = computedStyle.letterSpacing;
        measureEl.style.wordSpacing = computedStyle.wordSpacing;
        measureEl.style.padding = computedStyle.padding;
        measureEl.style.border = computedStyle.border;
        measureEl.style.boxSizing = computedStyle.boxSizing;
        measureEl.style.lineHeight = computedStyle.lineHeight;
        // 复制其他可能影响宽度的样式
        measureEl.style.margin = computedStyle.margin;
        measureEl.style.display = computedStyle.display;
        // 确保测量元素不受宽度限制
        measureEl.style.maxWidth = "none";
        measureEl.style.width = "auto";

        // 如果有插槽内容，需要克隆显示区域的内容到测量元素
        if (hasSlot.value) {
          // 等待插槽内容渲染完成
          nextTick(() => {
            if (textEl.children.length > 0) {
              // 清空测量元素
              measureEl.innerHTML = "";

              // 克隆所有子节点
              Array.from(textEl.children).forEach((child) => {
                const clonedChild = child.cloneNode(true);
                // 复制样式
                if (child.style && child.style.cssText) {
                  clonedChild.style.cssText = child.style.cssText;
                }
                // 复制计算样式中的关键属性
                const childComputedStyle = window.getComputedStyle(child);
                clonedChild.style.fontSize = childComputedStyle.fontSize;
                clonedChild.style.fontWeight = childComputedStyle.fontWeight;
                clonedChild.style.fontFamily = childComputedStyle.fontFamily;
                clonedChild.style.margin = childComputedStyle.margin;
                clonedChild.style.padding = childComputedStyle.padding;
                measureEl.appendChild(clonedChild);
              });
            }
            // 继续执行测量
            performMeasurement(measureEl, container);
          });
          return;
        }
      }

      // 等待内容渲染完成（文本内容）
      nextTick(() => {
        performMeasurement(measureEl, container);
      });
    });
  }

  /**
   * 执行实际的宽度测量和溢出判断
   */
  function performMeasurement(measureEl, container) {
    // 获取测量元素的实际宽度（内容自然展开的宽度）
    let contentWidth = measureEl.offsetWidth;

    // 如果测量元素内部有子元素（插槽内容），尝试获取子元素的实际宽度
    if (measureEl.children.length > 0) {
      // 遍历所有子元素，找到最宽的那个
      let maxChildWidth = 0;
      Array.from(measureEl.children).forEach((child) => {
        const childWidth = child.offsetWidth || child.scrollWidth;
        maxChildWidth = Math.max(maxChildWidth, childWidth);
      });
      // 如果有子元素宽度，使用子元素的宽度加上可能的边距
      if (maxChildWidth > 0) {
        const computedStyle = window.getComputedStyle(measureEl);
        const paddingLeft = parseFloat(computedStyle.paddingLeft) || 0;
        const paddingRight = parseFloat(computedStyle.paddingRight) || 0;
        contentWidth = maxChildWidth + paddingLeft + paddingRight;
      }
    }

    // 确定比较基准宽度
    let compareWidth;
    if (props.maxWidth !== null) {
      // 如果有设置 maxWidth，直接使用它
      if (typeof props.maxWidth === "number") {
        compareWidth = props.maxWidth;
      } else {
        // 如果是字符串（如 '100px', '50%'），需要转换为像素值
        // 使用容器的实际宽度作为参考
        const containerWidth = container.clientWidth;
        if (props.maxWidth.endsWith("%")) {
          const percent = parseFloat(props.maxWidth) / 100;
          compareWidth = containerWidth * percent;
        } else if (props.maxWidth.endsWith("px")) {
          compareWidth = parseFloat(props.maxWidth);
        } else {
          // 其他情况，尝试转换为数字
          compareWidth = parseFloat(props.maxWidth) || containerWidth;
        }
      }
    } else {
      // 如果没有设置 maxWidth，使用容器的实际宽度
      compareWidth = container.clientWidth;
    }

    // 考虑扩展按钮的宽度（如果有的话），避免误判
    const buttonWidth = props.inputStyle ? 28 : 24; // 输入框样式时按钮更宽
    isOverflowing.value = contentWidth > compareWidth - buttonWidth;
  }

  /**
   * 初始化 ResizeObserver 监听容器大小变化
   */
  function initResizeObserver() {
    if (typeof ResizeObserver === "undefined") {
      // 不支持 ResizeObserver 时，使用 window resize 事件
      resizeHandler.value = debounce(checkOverflow, 200);
      window.addEventListener("resize", resizeHandler.value);
      return;
    }

    if (!textContainer.value) {
      return;
    }

    resizeObserver.value = new ResizeObserver(() => {
      checkOverflow();
    });

    resizeObserver.value.observe(textContainer.value);
  }

  /**
   * 销毁 ResizeObserver
   */
  function destroyResizeObserver() {
    if (resizeObserver.value) {
      resizeObserver.value.disconnect();
      resizeObserver.value = null;
    }
    if (resizeHandler.value) {
      window.removeEventListener("resize", resizeHandler.value);
      resizeHandler.value = null;
    }
  }

  /**
   * 防抖函数
   */
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // 监听插槽变化
  watch(
    hasSlot,
    () => {
      nextTick(() => {
        checkOverflow();
      });
    },
    { immediate: false }
  );

  // 监听文本变化
  watch(
    displayText,
    () => {
      nextTick(() => {
        checkOverflow();
      });
    },
    { immediate: false }
  );

  // 监听 maxWidth 变化
  watch(
    () => props.maxWidth,
    () => {
      nextTick(() => {
        checkOverflow();
      });
    }
  );

  // 监听 disabled 变化
  watch(
    () => props.disabled,
    (newVal) => {
      if (!newVal) {
        nextTick(() => {
          checkOverflow();
        });
      } else {
        isOverflowing.value = false;
      }
    }
  );

  // 监听 inputStyle 变化
  watch(
    () => props.inputStyle,
    () => {
      nextTick(() => {
        checkOverflow();
      });
    }
  );

  onMounted(() => {
    checkOverflow();
    initResizeObserver();
  });

  onBeforeUnmount(() => {
    destroyResizeObserver();
  });
</script>

<style scoped lang="scss">
  .expand-cursor-wrapper {
    display: inline-flex;
    align-items: center;
    width: 100%;
    max-width: 100%;
    position: relative;

    .text-container {
      flex: 1;
      min-width: 0; // 允许 flex 子元素收缩
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      .text-content {
        display: inline-block;
        width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    &.has-overflow {
      .text-container {
        padding-right: 24px; // 为扩展按钮留出空间
      }

      &.input-style {
        .text-container {
          padding-right: 28px; // 输入框样式时按钮更宽
        }
      }
    }

    // 输入框样式
    &.input-style {
      border: 1px solid #dcdfe6;
      border-radius: 4px;
      background-color: #fff;
      transition: border-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);

      &:hover {
        border-color: #c0c4cc;
      }

      .text-container {
        height: 24px; // 与 Element UI mini 尺寸一致
        line-height: 24px;
        padding: 0 8px;
        font-size: 11px;
        color: #181818;
        font-weight: bold;
      }

      .text-content {
        height: 100%;
        line-height: 24px;
      }
    }

    .expand-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      flex-shrink: 0;
      cursor: pointer;
      color: #606266;
      font-size: 14px;
      margin-left: 4px;
      border-radius: 2px;
      transition: all 0.3s;
      position: absolute;
      right: 0;
      top: 50%;
      transform: translateY(-50%);
      background-color: rgba(255, 255, 255, 0.9);
      border: 1px solid #dcdfe6;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);

      &:hover {
        background-color: #409eff;
        color: #fff;
        border-color: #409eff;
        box-shadow: 0 2px 4px rgba(64, 158, 255, 0.3);
      }

      &:active {
        background-color: #337ecc;
        color: #fff;
        border-color: #337ecc;
      }

      i {
        font-size: 14px;
        transition: transform 0.3s;
      }

      // 输入框样式按钮
      &.input-style-button {
        width: 24px;
        height: 24px;
        margin-left: 0;
        border-left: 1px solid #dcdfe6;
        border-radius: 0 4px 4px 0;
        right: 0;
        background-color: #f5f7fa;
        border: 1px solid #dcdfe6;
        border-left: 1px solid #dcdfe6;

        &:hover {
          background-color: #409eff;
          color: #fff;
          border-color: #409eff;
          border-left-color: #409eff;
        }

        &:active {
          background-color: #337ecc;
          color: #fff;
          border-color: #337ecc;
          border-left-color: #337ecc;
        }

        i {
          font-size: 12px;
        }
      }
    }

    // 测量元素：用于测量内容（文本或插槽）实际宽度，不可见
    .measure-element {
      position: absolute;
      visibility: hidden;
      white-space: nowrap;
      top: -9999px;
      left: -9999px;
      height: auto;
      width: auto;
      // 确保测量元素不受任何宽度限制，让内容自然展开
      max-width: none;
      // 复制内容的样式
      display: inline-block;

      // 确保插槽内容也能正常测量
      :deep(> *) {
        display: inline-block;
        white-space: nowrap;
      }
    }
  }

  // Popover 内容样式
  :deep(.expand-cursor-popover) {
    .el-popover__inner {
      max-width: 400px;
      max-height: 300px;
      overflow-y: auto;
      word-break: break-all;
      white-space: pre-wrap;
      line-height: 1.5;
      padding: 12px;
    }
  }
</style>
