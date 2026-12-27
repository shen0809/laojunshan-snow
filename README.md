# 云游老君山

一个面向手机浏览器的老君山沉浸式体验项目。

## 当前线上体验

- 页面： https://shen0809.github.io/laojunshan-snow/
- 当前主场景：公开发布的老君山 360° 全景作品（芊云全景）。
- 当前能力：全景环视、全屏沉浸、游览导览。
- 重要说明：当前素材是 360° 全景影像，不是完整可自由行走的三维数字孪生。

## 真实三维升级路线

目标是优先使用老君山金顶道观群的真实采集数据，采用 3D Gaussian Splatting（3DGS）或摄影测量网格，不使用程序生成的方块建筑冒充实景。

### 已确认的公开技术线索

1. 大疆官方项目介绍提到：中国老君山金顶古建筑使用 DJI Matrice 4E 采集数据，并通过 3D Gaussian Splatting 重建。
2. 大疆行业应用账号发布了《当老君山遇到 3D 高斯泼溅，细节拉满太真实了》项目视频，介绍了老君山毫米级分辨率数据采集和重建。
3. 上述视频于 2025-07-25 发布，明确介绍了老君山毫米级分辨率数据采集及大疆智图 3D 高斯泼溅重建，并提供项目咨询表单。它证明项目存在，但不代表模型文件可公开下载或已授权本仓库使用。联系申请草稿见 [MODEL_ASSET_REQUEST.md](MODEL_ASSET_REQUEST.md)。公开模型资源核查记录见 [ASSET_RESEARCH.md](ASSET_RESEARCH.md)。

参考链接：
- DJI 项目介绍：https://enterprise.dji.com/dji-terra
- DJI 行业应用项目视频：https://www.bilibili.com/list/1923908090?bvid=BV1DJbCz8Era&oid=114908326859984
- DJI Terra（支持 3D Gaussian Splatting，并可导出 PLY、B3DM/3D Tiles）：https://enterprise.dji.com/dji-terra

## 接入真实模型前的要求

- 必须取得模型文件及网页展示/再分发许可，不能从宣传视频中截取画面伪装成三维模型。
- 优先以金顶道观群作为首个独立场景，先验证手机端加载速度、显存占用、画面稳定性和视角移动效果。
- 优先评估 3DGS PLY 或 3D Tiles（B3DM）等可交付格式；最终以数据提供方的实际导出格式和授权范围为准。
- 模型文件不要直接塞进 Git 仓库的大型二进制提交；应评估合适的静态资源托管、压缩、分块加载和缓存策略。
- 只有真实模型接入并在手机端验证后，才将场景标记为“真实三维漫游”。

## 目前的限制与下一步

目前最大阻塞不是网页代码，而是尚未取得老君山真实三维模型及授权。公开资源核查也未发现可确认免费且允许网页展示的真实航测模型；不采用收费或仿制场景冒充实景，详见 [ASSET_RESEARCH.md](ASSET_RESEARCH.md)。 免费公开资源筛选与接入流程见 [PUBLIC_ASSET_PIPELINE.md](PUBLIC_ASSET_PIPELINE.md)。大疆公开项目视频附有联系入口，但正式申请可能需要联系人、公司/机构等信息；不得虚构身份或擅自提交个人资料。

在模型授权到位前，继续维护真实全景体验，并保持页面对素材性质的准确说明。

## 网页端真实三维显示方案（已完成技术选型）

模型取得并获得许可后，优先评估 PlayCanvas SuperSplat Viewer：

- 官方项目：https://github.com/playcanvas/supersplat-viewer
- 官方嵌入说明：https://developer.playcanvas.com/user-manual/supersplat/viewer/
- 官方自托管说明：https://developer.playcanvas.com/user-manual/supersplat/viewer/self-hosting/
- 许可证：SuperSplat Viewer 开源仓库采用 MIT 许可证；部署时仍需保留相应版权/许可声明。
- 支持的场景数据包括 PLY、压缩 PLY、SOG 等；官方说明支持 orbit、fly、walk 等相机模式，并可配置碰撞资产。
- 渲染器可使用 WebGPU，并可回退到 WebGL；手机端需要对实际设备做性能测试，不能仅凭桌面效果判断。

接入策略：
1. 不直接将未经授权的场景文件上传到仓库。
2. 先用授权方提供的低分辨率样例验证格式与效果。
3. 优先采用压缩 SOG 或分层/渐进加载方案，评估手机端首屏时间和内存。
4. 如需真正“走路”，需要额外的碰撞网格或体素碰撞数据；仅有 3DGS 外观并不自动意味着可准确行走。
5. 在真实模型、授权和手机端测试全部通过前，主页面仍保持真实 360° 全景入口。
