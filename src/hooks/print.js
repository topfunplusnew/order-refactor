/**
 * 打印功能 Composable
 * @param {string} elementId - 要打印的元素ID，默认为 'printBox'
 * @param {Object} options - 打印选项
 * @param {string} options.title - 打印标题，默认为 '打印'
 * @param {boolean} options.landscape - 是否横向打印，默认为 true
 * @returns {Function} printHTML - 打印函数
 */
export function usePrint(elementId = "printBox", options = {}) {
  const { title = "打印", landscape = true } = options;

  /**
   * 打印指定元素的内容
   */
  function printHTML() {
    const printElement = document.getElementById(elementId);
    if (!printElement) {
      console.error(`未找到ID为 "${elementId}" 的元素`);
      return;
    }

    // 获取表格的 HTML 内容
    let printContent = printElement.outerHTML;

    // 如果是 el-table，需要提取表格内容
    if (printElement.classList.contains("el-table")) {
      // 获取表头
      const headerWrapper = printElement.querySelector(
        ".el-table__header-wrapper"
      );
      const headerHTML = headerWrapper ? headerWrapper.outerHTML : "";

      // 获取表体
      const bodyWrapper = printElement.querySelector(".el-table__body-wrapper");
      const bodyHTML = bodyWrapper ? bodyWrapper.outerHTML : "";

      // 组合表格 HTML
      printContent = `
        <div class="el-table">
          ${headerHTML}
          ${bodyHTML}
        </div>
      `;
    }

    const newWindow = window.open("", "_blank");

    if (!newWindow) {
      console.error("无法打开新窗口，请检查浏览器弹窗设置");
      return;
    }

    // 构建打印页面的 HTML
    const printPageHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>${title}</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: Arial, "Microsoft YaHei", sans-serif;
              padding: 20px;
            }
            @media print {
              @page {
                size: ${landscape ? "landscape" : "portrait"};
                margin: 10mm;
              }
              body {
                padding: 0;
              }
            }
            /* Element Plus 表格样式 */
            .el-table {
              width: 100%;
              border-collapse: collapse;
              font-size: 12px;
            }
            .el-table__header-wrapper,
            .el-table__body-wrapper {
              width: 100%;
            }
            .el-table__header,
            .el-table__body {
              width: 100%;
              border-collapse: collapse;
            }
            .el-table th,
            .el-table td {
              border: 1px solid #ebeef5;
              padding: 8px;
              text-align: left;
              word-break: break-word;
            }
            .el-table th {
              background-color: #f5f7fa;
              font-weight: 600;
              text-align: center;
            }
            .el-table td {
              text-align: center;
            }
            .el-table tr {
              page-break-inside: avoid;
            }
            /* 隐藏不需要打印的元素 */
            .el-button,
            .el-link,
            .el-tag {
              display: none;
            }
            /* 打印标题 */
            .print-title {
              text-align: center;
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 20px;
            }
            @media print {
              .print-title {
                margin-bottom: 10px;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-title">${title}</div>
          ${printContent}
        </body>
      </html>
    `;

    newWindow.document.write(printPageHTML);
    newWindow.document.close();

    // 等待内容加载完成后打印
    setTimeout(() => {
      newWindow.focus();
      newWindow.print();
      // 打印后关闭窗口
      setTimeout(() => {
        newWindow.close();
      }, 100);
    }, 300);
  }

  return {
    printHTML,
  };
}
