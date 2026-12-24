# SOP作业流程EXE · 自动化 SOP

按**整条产线**编排的 Web 应用：可录入/编辑工序、在附图上打标注、打印 A4 工艺卡。样例为连贯产线（非离散单机台）。

## 核心能力

1. **工序录入与编辑**：新建/修改工序文案、步骤、质检点；产线信息可改；数据存本机 `localStorage`，支持 JSON 导入导出。
2. **附图注释**：在步骤附图上放置箭头、序号、文字框、关键点，注释随工序数据保存。
3. **打印工艺卡**：单工序或全部工序的 A4 打印友好页（步骤 + 附图 + 注释）。
4. **聚合物标签**：选项（自定义除外）按项目扫码核对工单 IMEI；OK/NG 弹窗；默认同号只留最后一次；可勾选「允许单个重」；提供打印测试。自定义独立排版，不套用上述规则。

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

```bash
npm run build
npm run preview
```

## 打包 Windows EXE

在 `sop-web` 目录：

```bash
npm install
npm run pack:win
```

产物在 `sop-web/release/`：

- `SOP作业流程EXE.exe`：便携版，双击打开
- `SOP作业流程EXE-Setup.exe`：安装包

桌面壳使用 Electron，窗口内界面与 Web 版一致（工序编辑、图注、打印、聚合物标签扫码）。

## 信息架构

| 路由 | 说明 |
| --- | --- |
| `/` | 首页：产线说明、工序流、列表；新建/导入导出/恢复样例 |
| `/process/:id` | 工序详情（含图注） |
| `/edit/:id` | 编辑工序与附图注释（`new` 为新建） |
| `/print/:id` | 单工序 A4 打印预览 |
| `/print/all` | 全部工序打印 |
| `/polymer-label` | 聚合物标签：选项、项目、扫码核对、允许单个重、自定义 |
| `/polymer-label/print-test` | 受规则选项的打印测试；自定义为独立打印 |

## 示例产线（可改）

默认种子：**A 线 · 精密组件装配产线**（5 道）

1. 来料检 → 放行至线边  
2. 上料 → 套料移交装配  
3. 装配 / 加工 → 在制品移交过程检  
4. 过程检 → PASS 放行包装 / FAIL 返修  
5. 包装入库 → 移交聚合物标签  
6. 聚合物标签 → 按项目扫码核对后入成品仓  

数据：`src/data/seed.ts`（种子）+ `src/state/SopStore.tsx`（运行时）；示意图：`src/components/Illustrations.tsx`。
