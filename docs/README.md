# Bilingual project page / 中英文项目展示页

This is a static site. Copy the contents of this directory to a path on any static host to add the project to a personal website. Keep the relative asset paths intact. Append `?lang=en` to link directly to English.

这是静态站点。可将本目录内容直接复制到个人网站的子目录，保留资源的相对路径。链接加上 `?lang=en` 可以直接打开英文版。

Preview locally / 本地预览

    python -m http.server 8765 --directory docs

The built-in WebGL viewer uses a GLB derived from the hardware STEP model. The original EasyEDA iBOM export is bundled separately. Three.js is redistributed under its license in [assets/THREE-LICENSE.txt](assets/THREE-LICENSE.txt).
