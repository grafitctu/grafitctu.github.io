(() => {
  const atlas = document.getElementById('graf');
  const matrix = JSON.parse(document.getElementById('region-counts').textContent);
  const collator = new Intl.Collator('cs');
  const regions = Object.keys(matrix).sort(collator.compare);
  const types = Object.keys(matrix[regions[0]]).sort(collator.compare);
  const format = new Intl.NumberFormat('cs');

  function filters(selector, items) {
    const field = atlas.querySelector(selector);
    const boxes = items.map(item => {
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = true;
      box.value = item;
      label.append(box, document.createTextNode(item));
      field.querySelector('.choices').append(label);
      return box;
    });
    for (const [title, checked] of [['Vybrat vše', true], ['Zrušit výběr', false]]) {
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
  function render() {
    const areas = chosenRegions();
    const values = chosenTypes().map(type => ({
      type, count: areas.reduce((total, area) => total + matrix[area][type], 0)
    })).sort((a, b) => b.count - a.count || collator.compare(a.type, b.type));
    const summary = atlas.querySelector('.selection');
    const bars = atlas.querySelector('.bars');
    bars.replaceChildren();
    if (!areas.length || !values.length) {
      summary.textContent = !areas.length ? 'Vyberte alespoň jednu oblast.' : 'Vyberte alespoň jeden archetyp.';
      return;
    }
    const total = values.reduce((sum, item) => sum + item.count, 0);
    summary.textContent = 'Vybrané oblasti: ' + areas.length + ' z ' + regions.length + ' · Celkem ' + format.format(total) + ' vydání';
    const max = values[0].count || 1;
    for (const { type, count } of values) {
      const row = document.createElement('li');
      const title = document.createElement('span');
      title.textContent = type;
      title.lang = 'en';
      const number = document.createElement('strong');
      number.textContent = format.format(count);
      const track = document.createElement('div');
      track.className = 'track';
      track.setAttribute('aria-hidden', 'true');
      const bar = document.createElement('div');
      bar.style.width = (100 * count / max) + '%';
      track.append(bar);
      row.append(title, number, track);
      bars.append(row);
    }
  }
  atlas.addEventListener('change', render);
  render();
  atlas.hidden = false;
})();
