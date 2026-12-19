---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
date: {{ .Date }}          # used only for ordering (newest first)
period: ""                 # shown on the page, e.g. "May 2025 – Oct 2025"
group: ""                  # one of projectGroups in hugo.toml
tags: []
summary: ""                # optional one-liner on the project card
# highlighted: true        # optional: shown first on the home page
# github: https://github.com/Kev1n8088/REPO   # optional: GitHub logo on the card links here
# cover:                  # framing of cover.jpg on the project card
#   x: 50                  # % from left of the point to keep in view (default 50)
#   y: 50                  # % from top (default 50)
#   zoom: 1                # >1 crops in on (x, y); <1 zooms out
# specs:                   # optional key-numbers box at the top of the page
#   - label: Board size
#     value: 17 × 35 mm
# links:                   # optional links at the bottom
#   - label: Source on GitHub
#     url: https://github.com/...
---
