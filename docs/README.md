# Bilingual project page / 中英文项目展示页

This is a static site. Copy the contents of this directory to a path on any static host to add the project to a personal website. Keep the relative asset paths intact. Append `?lang=en` to link directly to English.

这是静态站点。可将本目录内容直接复制到个人网站的子目录，保留资源的相对路径。链接加上 `?lang=en` 可以直接打开英文版。

Preview locally / 本地预览

    python -m http.server 8765 --directory docs

The page embeds the unchanged [EasyEDA iBOM export](assets/board-ibom.html), selects native 3D mode and expands its canvas to fill the frame. The full iBOM remains available separately. Keep both files on the same origin and serve them over HTTP or HTTPS so the embedded viewer can use its browser storage.
