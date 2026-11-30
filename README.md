# 光的手记 · Luna Light Journal

**[星空背景版](https://277wwj.github.io/luna-light-journal/)** · **[棱镜背景版](https://277wwj.github.io/luna-light-journal/prism/)** · [浏览摄影系列](https://277wwj.github.io/luna-light-journal/#work)

九张叠图在进入视野时自动展开，离开时收拢。取景十字线跟随鼠标贯穿整个摄影站，在导航、作品封面、服务选项和图集按钮上会显示四角对焦框与尺寸。首屏「浏览作品」、三个系列的圆形「＋」和页脚两个链接带有跟随指针的边缘高光。点开照片即可浏览所属系列。

[![摄影作品集首页，星空中的橙光人像和摄影叠图](showcase/homepage.jpg)](https://277wwj.github.io/luna-light-journal/)

棱镜版以缓慢旋转的银灰色光面衬托照片，移动指针可改变棱镜的倾角。两个版本的页脚都可以切换背景。星空版发布时的完整源码与素材已归档在 [galaxy-v1](https://github.com/277Wwj/luna-light-journal/tree/galaxy-v1)。

棱镜版的开场从一道窄光开始，随后展开照片，分三拍揭开标题。滚动时，章节标题先入场，卡片与图片依次跟进。开启“减少动态效果”可直接阅读。[观看约 15 秒的动效实录](https://277wwj.github.io/luna-light-journal/showcase/prism-motion.mp4)

[![棱镜背景版首页，银灰色折光衬托橙色人像](showcase/prism.jpg)](https://277wwj.github.io/luna-light-journal/prism/)

## 林岑 · 商业空间设计

**[打开商业空间设计版](https://277wwj.github.io/luna-light-journal/interiors/)** · [浏览空间案例](https://277wwj.github.io/luna-light-journal/interiors/#work)

商业空间设计师的独立作品集，收录三个概念方案。点选图片可查看设计问题、空间回应与材料细节。

[![商业空间设计作品集首页，浅色背景上展示书店、餐厅与办公空间概念图](showcase/spatial-design.jpg)](https://277wwj.github.io/luna-light-journal/interiors/)

## 空间案例

| 概念项目 | 设计问题 | 方案 |
| --- | --- | --- |
| 折光书店 · Fold Bookshop | 怎样让初次到访的读者找到浏览方向？ | 低矮的钴蓝陈列岛保持入口视线通透，周边木书架组织环形路径。 |
| 炉间餐厅 · Hearth Dining | 如何兼顾观看烹饪与出餐通行？ | 铜色操作台居中，外围餐桌与炉台之间留出连续的服务通道。 |
| 间序工作室 · Interval Studio | 如何让讨论与专注工作同时进行？ | 半透明玻璃区分两种活动，让自然光进入内侧工位。 |

## 浏览方式

首屏叠图在进入视野时自动展开，停留时可直接选图。向下滚动离开时，图片会收拢。项目图集支持点按和左右方向键翻页，按 Esc 可以回到刚才选中的图。系统开启“减少动态效果”时，叠图保持静态展开。

## 本地运行

下载仓库后在浏览器中打开 `index.html` 浏览星空版，`prism/index.html` 浏览棱镜版，或 `interiors/index.html` 浏览商业空间设计版。脚本、图片与字体随仓库提供。

摄影版的背景使用 React Bits Galaxy。星光会随指针让开，点按会让星空短暂加速。系统开启“减少动态效果”时，星空保持静止。浏览器无法使用 WebGL 2 时会显示由同一着色器生成的静态星图。

棱镜版使用 React Bits Prism，开启“减少动态效果”或 WebGL 2 不可用时显示静态棱镜。两版各自加载对应背景与全页取景准星 Crosshair。修改 `crosshair/` 里的组件后，在该目录执行 `npm ci` 和 `npm run build` 即可更新两版的发布脚本。

摄影版标有 `data-specular` 的元素共用一个 WebGL 渲染器，使用 React Bits SpecularButton 的着色器绘制高光。浏览器无法使用 WebGL 2 时会改用 CSS 渐变。[React Bits 许可](crosshair/REACT-BITS-LICENSE.md)

首屏英文标题与中文简介使用 React Bits StrokeText 的逐字描边和填色效果。修改文字动效后，在 `crosshair/` 执行 `npm ci` 和 `npm run build` 可重新生成发布脚本。[GSAP 许可](https://gsap.com/standard-license)

## 关于素材

林岑与 Luna Lin 均为示例人物。空间案例为概念方案，图像由 AI 生成。叠图和章节动效的起点是对 Oversight 作品集模板的设计研究。[Campione 原站](https://ovo-campione.webflow.io/)

英文字体 Instrument Serif 按 SIL Open Font License 1.1 分发。[字体许可](assets/instrument-serif-LICENSE.txt)
