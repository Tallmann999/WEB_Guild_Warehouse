# The Lootkeeper в Roblox

**Актуальная сборка — [Lootkeeper-84-Play.rbxlx](Guild3D/Heritage84/Lootkeeper-84-Play.rbxlx)**. После клонирования с Git LFS откройте её в Roblox Studio через File → Open from File и нажмите **F5**. На Windows также есть [Open-Lootkeeper.cmd](Open-Lootkeeper.cmd). В редакторе видна долина. Лавка появится в Play. Для игры уже встроены геометрия, текстуры и скрипты. Подключение к сайту 2D-версии и сборка через Node.js не требуются. Звуковые эффекты зависят от загрузки из Roblox.

Откройте лавку, купите мешок Финна за 10 монет и изучите предмет с печатью. Разложите восемь находок, позовите покупателя и примите заказ. Выберите товары в сундуках и нажмите «Выдать». [Подробности игры и проверки](Guild3D/Heritage84/README.md).

## Где что лежит

| Материалы | Путь |
| --- | --- |
| Основная игра, Luau, тесты, состав моделей | [Guild3D/Heritage84](Guild3D/Heritage84/) |
| Автономная 3D-галерея с артами, UV и сетками | [Guild3D/Review/Library.html](Guild3D/Review/Library.html) в локальном браузере с WebGL |
| Исходные GLB, карты, развёртки, листы и задания | [Guild3D/Collection](Guild3D/Collection/) и [manifest.json](Guild3D/Heritage84/manifest.json) |
| Персонажи, Blender, FBX и иллюстрации | [GuildCast](GuildCast/), [Торн R6 V2](ThornR6/V2/), [шесть посетителей R6](VisitorsR6/index.html), [Visitors2D](Visitors2D/), [Cast](Guild3D/HeritageWeb84/Cast/) |
| Мокапы, ракурсы и планы | [Mockups.png](Mockups.png), [альбом](Roblox-реализм/index.html), [интерьеры](Guild3D/InteriorStudy/), [модули](Guild3D/ModularHouse/) |
| Скриншоты, видео и прогоны | [Heritage84/QA](Guild3D/Heritage84/QA/), [proof](Guild3D/proof/) |
| Более ранние сборки | [Heritage](Guild3D/Heritage/), [dist](Guild3D/dist/), [первый прототип](Prototype.md) |

Три этапа из локального Git Guild3D перенесены в историю этой папки. В сообщениях коммитов сохранены исходные идентификаторы. В текущем состоянии модели сгруппированы по категориям. Для поиска старого варианта используйте `git log -- Roblox/Guild3D/Collection`. Весь проект клонируется из одного репозитория.

### Персонажи R6

[Галерея R6](VisitorsR6/index.html) и [Торн V2](ThornR6/V2/) хранятся отдельно от действующих персонажей в Heritage84. Предыдущий [Thorn3D](https://github.com/Tallmann999/WEB_Guild_Warehouse/tree/1b9c57314535e603e4f9773b0fe28772a607d2ae/Roblox/Thorn3D) доступен в истории проекта.

## Продолжить разработку

Для запуска из готового файла достаточно Studio. Для разработки нужны Node.js 24, pnpm и полностью загруженные файлы Git LFS. Запускайте команды **из корня репозитория**.

```powershell
node tools/setup-lootkeeper.cjs
pnpm --dir Roblox/Guild3D run verify
pnpm --dir Roblox/Guild3D test
```

Проверка verify сверяет скрипты с XML, бинарные данные, карты и SHA-256 исходных GLB. Тесты прогоняют правила и имитируют вызовы сервера. Для сборки после изменений в моделях или Luau выполните `pnpm --dir Roblox/Guild3D run build`. Эта команда обновляет bundle.json, manifest.json и основной файл Studio. Сохраните сделанные только в Studio правки до пересборки. Соседний `Lootkeeper-84.rbxlx` остаётся предыдущей версией. Для правок только Luau можно выполнить `node assemble.mjs`, затем `node verify.cjs` в папке `Guild3D/Heritage84`.

## Модели по арт-мокапам

Для создания и доработки 3D-моделей игры обязателен [Art to 3D](../tools/art-to-3d/README.md). Готовая команда для предмета № 0

```powershell
node tools/art-to-3d/tool.cjs plan tools/art-to-3d/lootkeeper-claw.json
```

Пример берёт [рисунок когтя](Guild3D/Collection/Трофеи/Art/0.png) и общий мокап. Для сборки подготовьте лист из шести согласованных видов. Текущий четырёхракурсный рисунок служит референсом. Работайте в отдельном наборе, сверяйте результат с игрой и сохраняйте рецепты вместе с моделью. В [инструкции для Codex](../AGENTS.md) описано подключение к каталогу.

Чтобы установить навык на втором компьютере, выполните `node tools/art-to-3d/scripts/setup.cjs --codex`. Затем обратитесь к `$art-to-3d` в Codex. Сам инструмент остаётся доступен в репозитории и без глобальной установки.
