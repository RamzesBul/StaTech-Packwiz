# StaTech Industry 2 — Packwiz

Unofficial server pack based on [StaTech Industry 2 2.0.9](https://github.com/TheStaticVoid/StaTech-Industry/releases/tag/2.0.9) by staitc, Purple Dino, and GronkDev. The original pack artwork is used for the launcher icon.

[История изменений сборки](CHANGELOG.md)

## Новая установка

1. Установите Prism Launcher 12 или новее. Используйте Java 21.
2. Скачайте ZIP для [Windows](https://raw.githubusercontent.com/RamzesBul/StaTech-Packwiz/main/prism/StaTech%20Industry%202%20-%20Packwiz.zip) или [Linux и macOS](https://raw.githubusercontent.com/RamzesBul/StaTech-Packwiz/main/prism/StaTech%20Industry%202%20-%20Packwiz%20-%20Linux-macOS.zip).
3. В Prism выберите **Добавить экземпляр → Импорт** и укажите ZIP без распаковки. Проверьте команды экземпляра при импорте. Они нужны для обновления NeoForge и файлов сборки.
4. Запустите игру. Если Prism предложит выбрать Java, выберите 21. Обновлятор уже встроен.

## Сборка уже установлена

**Windows.** Закройте игру и полностью выйдите из Prism, включая значок в трее. Один раз запустите [StaTech NeoLoad Setup](https://raw.githubusercontent.com/RamzesBul/StaTech-Packwiz/main/prism/StaTech-NeoLoad-Setup.exe). Проверьте путь к экземпляру и подтвердите. Если сборок несколько или Prism установлен в нестандартной папке, укажите папку с instance.cfg и mmc-pack.json. После этого запускайте игру как обычно. Установщик не подписан. Используйте только файлы из доверенного источника.

**Linux и macOS.** Из ZIP для своей системы извлеките только statech-neoload.jar и statech-neoload.sh рядом с mmc-pack.json действующего экземпляра. В настройках команд экземпляра в поле **Pre-Load Command** добавьте следующую строку. Существующую Pre-Launch Command оставьте без изменений.

~~~text
sh ../statech-neoload.sh "$INST_JAVA"
~~~

Повторно импортировать экземпляр, переносить карты и настройки не нужно. Если поле Pre-Load уже занято вашей командой, сохраните её и обратитесь к администратору сборки.

## Обновления

Перед запуском NeoLoad читает [манифест](https://raw.githubusercontent.com/RamzesBul/StaTech-Packwiz/main/pack.toml) и выбирает версию NeoForge для Minecraft 1.21.1. Когда Java ещё не выбрана, первый запуск использует версию из установочного ZIP. Следом Packwiz обновляет моды, скрипты и конфиги. Для проверки откройте neoload.log в папке экземпляра. При ошибке проверьте доступ к манифесту и настройку Java 21.

[Инструкция для администратора и исходники](prism/neoload/README.md)

The pack is distributed under GPL-3.0. Third-party mods, shader packs, assets, and tools retain their respective licenses.
