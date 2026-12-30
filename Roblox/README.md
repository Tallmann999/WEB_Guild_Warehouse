# The Lootkeeper в Roblox

**[Звёздная лавка · Workshop84](Guild3D/Workshop84/Lootkeeper-Workshop84.rbxlx)** запускается через [Open-Lootkeeper.cmd](Open-Lootkeeper.cmd) или File → Open from File в Roblox Studio. После клонирования нужен Git LFS. Нажмите **F5**. Откройте лавку, купите мешок, разберите горку и очистите неизвестную находку. Примите заказ повара и перенесите товары из открытых ящиков в посылку.

[Галерея прохождения](Guild3D/Workshop84/index.html) · [Инструкции по сборке и проверке Workshop84](Guild3D/Workshop84/README.md) · [Предыдущая игра Heritage84](Guild3D/Heritage84/Lootkeeper-84-Play.rbxlx).

## Где что лежит

| Материалы | Путь |
| --- | --- |
| Звёздная лавка, Luau, тесты и галерея | [Guild3D/Workshop84](Guild3D/Workshop84/) |
| Heritage84, исходники каталога моделей | [Guild3D/Heritage84](Guild3D/Heritage84/) |
| Автономная 3D-галерея с артами, UV и сетками | [Guild3D/Review/Library.html](Guild3D/Review/Library.html) в локальном браузере с WebGL |
| Исходные GLB, карты, развёртки, листы и задания | [Guild3D/Collection](Guild3D/Collection/) и [manifest.json](Guild3D/Heritage84/manifest.json) |
| Персонажи, Blender, FBX и иллюстрации | [GuildCast](GuildCast/), [Торн R6 V2](ThornR6/V2/), [шесть посетителей R6](VisitorsR6/index.html), [Visitors2D](Visitors2D/), [Cast](Guild3D/HeritageWeb84/Cast/) |
| Мокапы, ракурсы и планы | [Mockups.png](Mockups.png), [альбом](Roblox-реализм/index.html), [интерьеры](Guild3D/InteriorStudy/), [модули](Guild3D/ModularHouse/) |
| Скриншоты, видео и прогоны | [Heritage84/QA](Guild3D/Heritage84/QA/), [proof](Guild3D/proof/) |
| Более ранние сборки | [Heritage](Guild3D/Heritage/), [dist](Guild3D/dist/), [первый прототип](Prototype.md) |

Три этапа из локального Git Guild3D перенесены в историю этой папки. В сообщениях коммитов сохранены исходные идентификаторы. В текущем состоянии модели сгруппированы по категориям. Для поиска старого варианта используйте `git log -- Roblox/Guild3D/Collection`. Весь проект клонируется из одного репозитория.

### Персонажи R6

[Галерея R6](VisitorsR6/index.html) и [Торн V2](ThornR6/V2/) хранятся отдельно от действующих персонажей в Heritage84. Предыдущий [Thorn3D](https://github.com/Tallmann999/WEB_Guild_Warehouse/tree/1b9c57314535e603e4f9773b0fe28772a607d2ae/Roblox/Thorn3D) доступен в истории проекта.

## Продолжить разработку Heritage84

Для запуска из готового файла достаточно Studio. Для разработки нужны Node.js 24, pnpm и полностью загруженные файлы Git LFS. Запускайте команды **из корня репозитория**.

```powershell
node tools/setup-lootkeeper.cjs
pnpm --dir Roblox/Guild3D run verify
pnpm --dir Roblox/Guild3D test
```

Для Heritage84 проверка verify сверяет скрипты с XML, бинарные данные, карты и SHA-256 исходных GLB. Тесты прогоняют правила и имитируют вызовы сервера. Для сборки после изменений в моделях или Luau выполните `pnpm --dir Roblox/Guild3D run build`. Эта команда обновляет bundle.json, manifest.json и основной файл Studio. Сохраните сделанные только в Studio правки до пересборки. Соседний `Lootkeeper-84.rbxlx` остаётся предыдущей версией. Для правок только Luau можно выполнить `node assemble.mjs`, затем `node verify.cjs` в папке `Guild3D/Heritage84`.

## Модели по арт-мокапам

Для создания и доработки 3D-моделей игры обязателен [Art to 3D](../tools/art-to-3d/README.md). Готовая команда для предмета № 0

```powershell
node tools/art-to-3d/tool.cjs plan tools/art-to-3d/lootkeeper-claw.json
```

Пример берёт [рисунок когтя](Guild3D/Collection/Трофеи/Art/0.png) и общий мокап. Для сборки подготовьте лист из шести согласованных видов. Текущий четырёхракурсный рисунок служит референсом. Работайте в отдельном наборе, сверяйте результат с игрой и сохраняйте рецепты вместе с моделью. В [инструкции для Codex](../AGENTS.md) описано подключение к каталогу.

Чтобы установить навык на втором компьютере, выполните `node tools/art-to-3d/scripts/setup.cjs --codex`. Затем обратитесь к `$art-to-3d` в Codex. Сам инструмент остаётся доступен в репозитории и без глобальной установки.
