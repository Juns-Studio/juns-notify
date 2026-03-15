fx_version 'cerulean'
game 'gta5'

author 'Juns Studio'
description 'juns-notify — Notification system for FiveM'
version '1.0.0'
repository 'https://github.com/Juns-Studio/juns-notify'

node_version '22'

server_script 'dist/server.js'
client_script 'dist/client.js'

ui_page 'web/dist/index.html'

files {
    'config/*.json',
    'locales/*.json',
    'web/dist/**/*',
}

dependencies {
    '/server:10731',
}
