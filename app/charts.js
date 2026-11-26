/* BudgetNest charts — small hand-rolled SVG helpers.
   No chart library: each function takes plain data and returns an
   inline SVG string, so the first load stays tiny. */

function donutChart(segments, size, thickness) {
  // segments: [{ label, value, color }]. Returns an SVG donut with a
  // centre label showing the total.
  var total = segments.reduce(function (s, seg) { return s + seg.value; }, 0);
  var cx = size / 2, cy = size / 2, r = (size - thickness) / 2;
  var circumference = 2 * Math.PI * r;
  var offset = 0;
  var circles = segments.map(function (seg) {
    var frac = total > 0 ? seg.value / total : 0;
    var dash = frac * circumference;
    var gap = circumference - dash;
    var svg = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + seg.color +
      '" stroke-width="' + thickness + '" stroke-dasharray="' + dash.toFixed(2) + ' ' + gap.toFixed(2) +
      '" stroke-dashoffset="' + (-offset).toFixed(2) + '" />';
    offset += dash;
    return svg;
  }).join("");
  var centre = '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="donut-total">' +
    money(total) + '</text><text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="donut-label">spent in Nov</text>';
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" class="chart-svg" role="img" aria-label="Spending by category donut chart">' +
    '<g transform="rotate(-90 ' + cx + ' ' + cy + ')">' + circles + '</g>' + centre + '</svg>';
}

function groupedBarChart(rows, width, height) {
  // rows: [{ label, income, spending, partial }]. Two bars per month.
  var max = 0;
  rows.forEach(function (row) { max = Math.max(max, row.income, row.spending); });
  var padLeft = 8, padBottom = 26, padTop = 14;
  var plotW = width - padLeft, plotH = height - padTop - padBottom;
  var groupW = plotW / rows.length;
  var barW = Math.min(22, (groupW - 14) / 2);
  var bars = "";
  rows.forEach(function (row, i) {
    var gx = padLeft + i * groupW + (groupW - barW * 2 - 6) / 2;
    var ih = (row.income / max) * plotH;
    var sh = (row.spending / max) * plotH;
    bars += '<rect x="' + gx.toFixed(1) + '" y="' + (padTop + plotH - ih).toFixed(1) +
      '" width="' + barW + '" height="' + ih.toFixed(1) + '" rx="3" fill="#2f6f4f" />' +
      '<rect x="' + (gx + barW + 6).toFixed(1) + '" y="' + (padTop + plotH - sh).toFixed(1) +
      '" width="' + barW + '" height="' + sh.toFixed(1) + '" rx="3" fill="#c07a2a" />' +
      '<text x="' + (padLeft + i * groupW + groupW / 2).toFixed(1) + '" y="' + (height - 8) +
      '" text-anchor="middle" class="bar-label">' + row.label + (row.partial ? " *" : "") + '</text>';
  });
  var grid = [0.25, 0.5, 0.75, 1].map(function (f) {
    var y = padTop + plotH * (1 - f);
    return '<line x1="' + padLeft + '" y1="' + y.toFixed(1) + '" x2="' + width + '" y2="' + y.toFixed(1) +
      '" class="grid-line" /><text x="' + (width - 2) + '" y="' + (y - 4).toFixed(1) +
      '" text-anchor="end" class="grid-label">' + money(max * f, 0) + '</text>';
  }).join("");
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" width="' + width + '" height="' + height + '" class="chart-svg" role="img" aria-label="Monthly income versus spending bar chart">' +
    grid + bars + '</svg>';
}

function sparkline(values, width, height) {
  // Tiny line chart for a single series, used on the dashboard.
  var max = Math.max.apply(null, values);
  var min = Math.min.apply(null, values);
  var range = max - min || 1;
  var points = values.map(function (v, i) {
    var x = (i / (values.length - 1)) * (width - 4) + 2;
    var y = height - 4 - ((v - min) / range) * (height - 8);
    return x.toFixed(1) + "," + y.toFixed(1);
  }).join(" ");
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" width="' + width + '" height="' + height + '" class="chart-svg spark" role="img" aria-label="Spending trend sparkline">' +
    '<polyline points="' + points + '" fill="none" stroke="#2f6f4f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" /></svg>';
}
