该目录结构：

supplier/   -- 业务类型
├── components/ -- 业务所需组件 
├── README.md   -- 业务说明
├── config.js   -- 业务配置 用于配置表单的校验规则等
├── columns.js  -- 业务的表格中的列，用于在index.vue中动态渲染表格的列
└── index.vue   -- 业务页面


所有的业务，比如订单、库存等，都应该遵守这个目录结构

顶部搜索栏的自定义 要通过SearchFieldControl组件来实现