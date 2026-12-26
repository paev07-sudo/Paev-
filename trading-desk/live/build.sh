#!/bin/sh
# Builds the two public pages into docs/: index.html (video-style desk) and tendance.html (slow desk).
cd "$(dirname "$0")" && mkdir -p ../../docs && python3 -c "
r=lambda n: open(n).read()
open('../../docs/index.html','w').write(r('desk2.html').replace('/*ANCHOR*/',r('anchor.js')).replace('/*SCALP*/',r('scalp.js')))
open('../../docs/tendance.html','w').write(r('page.html').replace('/*START*/',r('start.js')).replace('/*ENGINE*/',r('engine.js')))"
touch ../../docs/.nojekyll
