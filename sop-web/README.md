# 工站 SOP · 工厂生产作业标准工具

按**整条产线**编排的 Web 前端主体框架：线首到线尾工序列表、工序详情（目的 / 前置 / 步骤 / 注意 / 质检点）、每步附图指引。样例为连贯产线，非离散单机台演示。

## 技术栈

- Vite + React + TypeScript
- React Router
- 纯 CSS（工厂作业指导风格，中文 UI）

## 本地运行

```bash
cd sop-web
npm install
npm run dev
```

浏览器打开终端提示的本地地址（默认 `http://localhost:5173`）。

生产构建：

```bash
npm run build
npm run preview
```

## 信息架构

| 路由 | 说明 |
| --- | --- |
| `/` | 首页：产线说明 + 工序流 + 工序列表（含上/下游） |
| `/process/:id` | 工序详情、产线衔接、逐步附图指引 |

## 示例产线（5 道连贯工序）

产线：**A 线 · 精密组件装配产线**

1. 来料检 → 放行至线边  
2. 上料 → 套料移交装配  
3. 装配 / 加工 → 在制品移交过程检  
4. 过程检 → PASS 放行包装 / FAIL 返修  
5. 包装入库 → 扫码结线入成品仓  

数据源：`src/data/processes.ts`；示意图：`src/components/Illustrations.tsx`。
