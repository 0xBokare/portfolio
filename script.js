// Decorative fingerprint. Each ridge follows a slightly different elliptical arc.
const ridges = document.getElementById('ridges');
for (let i = 0; i < 21; i++) {
  const radius = 9 + i * 6.5;
  const height = radius * 1.18;
  const start = 200 - radius;
  const end = 200 + radius;
  const bottom = 200 + Math.sqrt(1 - (radius / 143) ** 2) * 155;
  const path = document.createElementNS(ridges.namespaceURI, 'path');
  path.setAttribute('d', [
    `M ${start - 12} ${bottom}`,
    `C ${start + 5} ${bottom - 30} ${start} 245 ${start} 195`,
    `A ${radius} ${height} 0 0 1 ${end} 195`,
    `C ${end} 245 ${end + 5} ${bottom - 30} ${end - 12} ${bottom}`
  ].join(' '));
  path.setAttribute('pathLength', '100');
  path.setAttribute('stroke-dasharray', `${8 + (i * 17) % 38} 2 34 1.6 100`);
  ridges.append(path);
}
