#!/bin/sh
# Puts the page, the engine and the opening prices into one file: live/desk.html
cd "$(dirname "$0")" && python3 -c "
p=open('page.html').read().replace('/*START*/',open('start.js').read()).replace('/*ENGINE*/',open('engine.js').read())
open('desk.html','w').write(p)"
