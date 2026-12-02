# E5573S 电池替代板 V1.1 / E5573S battery replacement board V1.1

这块板从 E5573S 的 USB 5 V 点取电，GND 焊接到热点主板另一侧。一路稳压为 ESP32 供电，另一路给取下锂电池后的电池接口供电。电池接口的设计目标约为 4.35 V，原理图标注实测 4.32 V。

The board draws 5 V from the E5573S USB power pad. Ground is soldered to a pad on the other side of the hotspot PCB. One regulated rail powers the ESP32. The other feeds the battery terminals after the lithium battery is removed. The design target is approximately 4.35 V; the schematic records a measured 4.32 V.

## 设计 / Design

| 文件 / File | 内容 / Contents |
| --- | --- |
| [EasyEDA Pro 工程 / Project](design/e5573s-v1.1.epro2) | 可编辑 PCB 与原理图 / Editable PCB and schematic |
| [原理图 / Schematic](design/schematic.pdf) | 供电和信号连接 / Power and signal connections |
| [STEP 模型 / STEP model](design/board.step) | 机械与装配参考 / Mechanical and assembly reference |
| [原版交互 iBOM + 3D / Original interactive iBOM + 3D](../docs/assets/board-ibom.html) | 下载 HTML 后用浏览器打开，可查看 3D 并定位元件 / Download the HTML and open it in a browser to inspect the 3D view and locate components |

## 制造 / Fabrication

**该版本的导出报告记录 DRC 未通过，且未提供问题细目。下单前请在 EasyEDA 中重新运行 DRC，并确认制造参数。** CPL 导出把 H1 从贴片坐标中排除。

**The export report records a failed DRC without item details. Run DRC again in EasyEDA and verify the fabrication settings before ordering.** H1 was excluded from the placement export.

- [制造要求 / Fabrication notes](fabrication/READ_FIRST.txt)
- [Gerber](fabrication/gerber.zip)
- [物料清单 / BOM](fabrication/bom.xlsx)
- [贴片坐标 / Component placement](fabrication/placement.xlsx)

## 组装 / Assembly

1. [USB 5 V 取电点 / Marked USB 5 V power tap](photos/usb-5v.webp)
2. [正极接线 / Positive wire](photos/positive-solder.webp)
3. [主板另一侧的负极接线 / Ground on the opposite side](photos/ground-solder.webp)
4. [原电池仓 / Original battery bay](photos/battery-bay.webp)
5. [替代板安装完成 / Replacement PCB installed](photos/board-installed.webp)
6. [通电运行 / Powered prototype](photos/powered-on.webp)

照片为公开版，已遮盖可见的设备识别标签并去除相机元数据。

The public photos have visible device identification labels masked and camera metadata removed.
