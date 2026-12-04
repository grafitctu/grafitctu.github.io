(() => {
  const atlas = document.getElementById('graf');
  const matrix = JSON.parse(document.getElementById('region-counts').textContent);
  const locale = document.documentElement.lang;
  const english = locale === 'en';
  const collator = new Intl.Collator(locale);
  const regions = Object.keys(matrix).sort(collator.compare);
  const types = Object.keys(matrix[regions[0]]).sort(collator.compare);
  const format = new Intl.NumberFormat(locale);
  const editions = count => format.format(count) + (english ? (count === 1 ? ' release' : ' releases') : ' vydání');
  const land = [...atlas.querySelectorAll('.land')];
  const colors = new Map(land.map(path => [path.dataset.region, path.style.getPropertyValue('--region-color')]));
  const readout = atlas.querySelector('.map-readout');
  const expanded = new Set();
  let previewRegion = '';

  function filters(selector, items) {
    const field = atlas.querySelector(selector);
    const boxes = items.map(item => {
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = true;
      box.value = item;
      if (colors.has(item)) label.style.setProperty('--swatch', colors.get(item));
      label.append(box, document.createTextNode(item));
      field.querySelector('.choices').append(label);
      return box;
    });
    for (const [title, checked] of [[english ? 'Select all' : 'Vybrat vše', true], [english ? 'Clear selection' : 'Zrušit výběr', false]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = title;
      button.addEventListener('click', () => {
        boxes.forEach(box => { box.checked = checked; });
        render();
      });
      field.querySelector('.actions').append(button);
    }
    return () => boxes.filter(box => box.checked).map(box => box.value);
  }
  const chosenRegions = filters('.areas', regions);
  const chosenTypes = filters('.types', types);
  const regionBoxes = new Map([...atlas.querySelectorAll('.areas input')].map(box => [box.value, box]));
  function preview(region) {
    previewRegion = region;
    if (region) {
      const count = chosenTypes().reduce((sum, type) => sum + matrix[region][type], 0);
      readout.textContent = region + ' · ' + editions(count);
    } else {
      const selected = chosenRegions();
      readout.textContent = selected.length === regions.length ? (english ? 'Worldwide' : 'Celý svět') :
        selected.length === 0 ? (english ? 'No regions selected' : 'Žádná vybraná oblast') :
        selected.length <= 2 ? selected.join(' + ') : (english ? 'Selected regions: ' : 'Oblasti ve výběru: ') + selected.length;
    }
  }
  function toggleRegion(region) {
    const solo = chosenRegions().length === regions.length;
    if (solo) regionBoxes.forEach(box => { box.checked = false; });
    const box = regionBoxes.get(region);
    box.checked = !box.checked;
    render();
  }
  for (const path of land) {
    const region = path.dataset.region;
    path.addEventListener('click', () => toggleRegion(region));
    path.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleRegion(region);
      }
    });
    path.addEventListener('pointerenter', () => preview(region));
    path.addEventListener('pointerleave', () => preview(''));
    path.addEventListener('focus', () => preview(region));
    path.addEventListener('blur', () => preview(''));
  }
  function render() {
    const areas = chosenRegions();
    const values = chosenTypes().map(type => ({
      type, count: areas.reduce((total, area) => total + matrix[area][type], 0)
    })).sort((a, b) => b.count - a.count || collator.compare(a.type, b.type));
    const summary = atlas.querySelector('.selection');
    const bars = atlas.querySelector('.bars');
    for (const details of bars.querySelectorAll('details')) {
      if (details.open) expanded.add(details.dataset.type);
      else expanded.delete(details.dataset.type);
    }
    bars.replaceChildren();
    const total = values.reduce((sum, item) => sum + item.count, 0);
    atlas.querySelector('.map-total strong').textContent = format.format(total);
    land.forEach(path => path.setAttribute('aria-pressed', String(regionBoxes.get(path.dataset.region).checked)));
    preview(previewRegion);
    if (!areas.length || !values.length) {
      summary.textContent = !areas.length
        ? (english ? 'Select at least one region.' : 'Vyberte alespoň jednu oblast.')
        : (english ? 'Select at least one archetype.' : 'Vyberte alespoň jeden archetyp.');
      return;
    }
    summary.textContent = english
      ? areas.length + ' of ' + regions.length + ' regions selected · ' + editions(total)
      : 'Vybrané oblasti: ' + areas.length + ' z ' + regions.length + ' · Celkem ' + editions(total);
    const max = values[0].count || 1;
    for (const { type, count } of values) {
      const row = document.createElement('li');
      const details = document.createElement('details');
      details.dataset.type = type;
      const heading = document.createElement('summary');
      const breakdown = document.createElement('dl');
      breakdown.className = 'breakdown';
      const title = document.createElement('span');
      title.textContent = type;
      title.lang = 'en';
      const number = document.createElement('strong');
      number.textContent = format.format(count);
      const track = document.createElement('div');
      track.className = 'track';
      track.setAttribute('aria-hidden', 'true');
      const bar = document.createElement('div');
      bar.className = 'stack';
      bar.style.width = (100 * count / max) + '%';
      for (const area of areas) {
        const n = matrix[area][type];
        if (n) {
          const part = document.createElement('i');
          part.style.flex = String(n);
          part.style.backgroundColor = colors.get(area);
          bar.append(part);
        }
        const name = document.createElement('dt');
        name.style.setProperty('--swatch', colors.get(area));
        name.textContent = area;
        const amount = document.createElement('dd');
        amount.textContent = format.format(n);
        breakdown.append(name, amount);
      }
      track.append(bar);
      heading.append(title, number, track);
      details.append(heading, breakdown);
      details.open = expanded.has(type);
      row.append(details);
      bars.append(row);
    }
  }
  atlas.addEventListener('change', render);
  render();
  atlas.hidden = false;
})();
