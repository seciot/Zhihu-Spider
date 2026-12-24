# SOP作业流程EXE

主体 Web 应用位于 [`sop-web/`](./sop-web/)。自动化 SOP：支持工序录入编辑、附图注释、A4 工艺卡打印。默认样例按 **A 线 · 精密组件装配产线** 连贯工序编排（来料检 → 上料 → 装配/加工 → 过程检 → 包装入库 → 聚合物标签）。聚合物标签除「自定义」外，按项目核对扫码与工单 IMEI，并提供「允许单个重」与打印测试。

```bash
cd sop-web
npm install
npm run dev
```

Windows 桌面版（Electron）打包：

```bash
cd sop-web
npm install
npm run pack:win
```

产物：`sop-web/release/SOP作业流程EXE.exe`（便携双击）与 `SOP作业流程EXE-Setup.exe`（安装包）。

详见 [`sop-web/README.md`](./sop-web/README.md)。
