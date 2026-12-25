# 在集美，走过四季

[双校区漫游](https://wufan20050210-oss.github.io/jimei-campus-tour/) · [宣传片 MP4](https://wufan20050210-oss.github.io/jimei-campus-tour/trailer.mp4?v=wide86) · [分章节观看](https://wufan20050210-oss.github.io/jimei-campus-tour/film.html) · [四季 360° 全景](https://wufan20050210-oss.github.io/jimei-campus-tour/seasons.html)

个人创作，非学校官方网站。建筑与道路依据公开资料及实拍进行近似复原，部分室内布局、景观、夜景照明为创作性推演。秋色及积雪属于艺术化场景。请以现场标示为准。

从首页开始漫游，按 WASD 移动，拖动视角，按 Shift 加速，按 1 至 5 调速，按 V 切换视角，按 B 使用航拍。近距离按 F 骑车。点击问号可查看操作并切换自适应、高清和流畅三种画质。手机可滑动取景，使用屏幕摇杆移动。

全景页有两处固定的空中机位，共 16 个时段。拖动旋转，滚轮或双指缩放。在同一校区切换季节与昼夜时镜头方向不变。宣传片可通过章节定位。

## 本地开发

使用 Node.js 22、npm 和 Python 3。在项目目录运行以下命令，再访问 http://localhost:8000/ 。发布版已附带编译结果，单纯浏览可直接启动静态服务器。播放长视频并跳转章节时，建议使用支持 HTTP Range 的服务器。

    npm ci
    npm run build
    python3 -m http.server 8000 --bind 127.0.0.1

React Three Fiber 漫游入口为 src/scene.jsx，独立全景入口为 src/pano.mjs。site.js 存放地理数据、碰撞与加载信息。六个分区 GLB 使用 Meshopt。全景图和视频由单独页面加载。没有包含参考照片原件、用户工作目录或账户配置。

## 来源与使用

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，遵循 ODbL。地标资料见各地标卡片及 src/motion.mjs。Three.js、React、React Three Fiber 等依赖遵循各自的许可。

仓库公开提供前端源代码。校名、校徽、第三方角色、配音、音乐及视频素材的权利归各权利人所有。仓库公开不代表向第三方授予素材的再发布许可。

## 精修版

景祺楼采用[学院介绍中的 20 层、107 米](https://chengyi.jmu.edu.cn/info/1058/1261.htm)，按实拍调整楼冠、山花、格栅和屋脊。两校区的夜景共用昼夜开关及约两秒的渐亮过渡。碑廊东侧增补围墙，调整诚毅商业区和影剧院，校正游泳馆碰撞位置。第三人称相机在角色身后检测画面中心和四角的遮挡。

宣传片长 1 分 26 秒，采用 1080p、60 帧画面。00:36 起用同一段运镜展示四季、天气与昼夜，00:46 转入诚毅学院。人物演示使用六位角色的原声，牛来的台词从 01:06 左右开始。

走进景祺楼或尚大楼后，点小地图下方的「楼层直达」即可在各层之间切换。景祺楼按学院介绍设 20 层，尚大楼开放至[文学院报道提到的 23 层观景平台](https://chin.jmu.edu.cn/info/1671/45773.htm)。楼梯、房间、平台和家具按漫游需要推演，楼层直达是游戏功能。

最后一轮光影参考了[《6.3 Astra × Blender》东师净月](https://www.douyin.com/video/7721982897120398619)中雨后铺地、树荫与晚霞的表现方式。画面取自本项目，未使用该视频的画面或声音。
