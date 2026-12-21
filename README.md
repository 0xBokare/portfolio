# 0xBokare · Balaji Bokare

A compact portfolio featuring my [SOC Threat Detection Lab](https://github.com/0xBokare/soc-threat-detection-lab) and [Bowl Browser](https://github.com/0xBokare/Bowl).

Open `index.html` with `style.css` and `projects.js` in the same folder. No build step is needed.

Tap the text of either project to advance, or drag left for the next page and right for the previous one. Each project has its own arrows and page counter. Use the left and right arrow keys while a project control or link has focus. Links open the evidence or documentation directly.

All pages share one grid cell per project so the longest page determines the panel height. Reduced motion disables the throw animation. With JavaScript disabled, all pages appear in reading order.

The header loads the GitHub avatar and links to the public TryHackMe profile. It requests the profile without credentials and displays a percentile only if the response contains a matching username and a valid topPercentage. If the service blocks cross-origin reads or the field is missing, the link remains without a ranking.
