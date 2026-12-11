// 宠医训练台 · 视觉层辅助脚本
// 手机端的模块条和步骤条可横向滑动：把当前项滚到可见区域中间。
(() => {
  const centerActive = (rowSelector, itemSelector, smooth) => {
    const row = document.querySelector(rowSelector);
    const active = row && row.querySelector(itemSelector);
    if (!row || !active || row.scrollWidth <= row.clientWidth) return;
    const target = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, target), behavior: smooth ? 'smooth' : 'auto' });
  };

  document.addEventListener('click', event => {
    if (event.target.closest('[data-tab], [data-jump], #nextSection')) {
      requestAnimationFrame(() => centerActive('.tabs', 'button.active', true));
    }
  });

  window.addEventListener('load', () => {
    centerActive('.module-switch', 'a.active', false);
    centerActive('.tabs', 'button.active', false);
  });
})();

// 桌面端模块列表：默认只显示当前模块，点“全部模块”展开或收起。
(() => {
  const list = document.querySelector('.rail .module-switch');
  const links = list ? list.querySelectorAll('a') : [];
  if (!list || links.length < 2 || !list.querySelector('a.active')) return;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'module-toggle';
  toggle.setAttribute('aria-expanded', 'false');

  const label = document.createElement('span');
  label.textContent = '课程模块';
  const action = document.createElement('span');
  action.className = 'module-toggle-action';
  toggle.append(label, action);

  const render = open => {
    list.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    action.textContent = open ? '收起' : '全部 ' + links.length + ' 个';
  };

  toggle.addEventListener('click', () => render(!list.classList.contains('open')));
  list.classList.add('is-collapsible');
  list.prepend(toggle);
  render(false);
})();

// 手机端底部环节条：上一步 / 当前环节（点开看全部）/ 下一步。
// 只负责点页面原有的环节按钮，切换逻辑仍由各页面自己处理。
(() => {
  const tabsRow = document.querySelector('.tabs');
  const tabs = tabsRow ? [...tabsRow.querySelectorAll('button[data-tab]')] : [];
  if (tabs.length < 2) return;

  const steps = tabs.map(button => ({ id: button.dataset.tab, name: button.textContent.trim(), button }));
  const total = steps.length;
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };

  const dock = make('nav', 'step-dock');
  dock.setAttribute('aria-label', '学习环节');

  const sheet = make('div', 'step-sheet');
  sheet.id = 'stepSheet';
  sheet.hidden = true;
  sheet.append(make('div', 'step-sheet-title', '全部 ' + total + ' 个环节'));
  const sheetItems = steps.map((step, index) => {
    const item = make('button', 'step-sheet-item');
    item.type = 'button';
    item.append(make('span', 'step-sheet-num', String(index + 1)), make('span', 'step-sheet-name', step.name));
    item.addEventListener('click', () => go(index));
    sheet.append(item);
    return item;
  });

  const bar = make('div', 'step-dock-bar');
  const prev = make('button', 'step-dock-prev');
  prev.type = 'button';
  prev.setAttribute('aria-label', '上一步');
  const current = make('button', 'step-dock-current');
  current.type = 'button';
  current.setAttribute('aria-controls', sheet.id);
  current.setAttribute('aria-expanded', 'false');
  const count = make('span', 'step-dock-count');
  const name = make('b', 'step-dock-name');
  current.append(count, name);
  const next = make('button', 'step-dock-next', '下一步');
  next.type = 'button';
  bar.append(prev, current, next);
  dock.append(sheet, bar);

  const backdrop = make('div', 'step-dock-backdrop');
  backdrop.hidden = true;

  const activeIndex = () => Math.max(0, steps.findIndex(step => step.button.classList.contains('active')));

  const setOpen = open => {
    if (open) setCompact(false);
    sheet.hidden = !open;
    backdrop.hidden = !open;
    current.setAttribute('aria-expanded', String(open));
    dock.classList.toggle('open', open);
  };

  const render = () => {
    const index = activeIndex();
    count.textContent = index + 1 + '/' + total;
    name.textContent = steps[index].name;
    prev.disabled = index === 0;
    next.disabled = index === total - 1;
    sheetItems.forEach((item, i) => {
      item.classList.toggle('current', i === index);
      if (i === index) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
  };

  function go(index) {
    setOpen(false);
    if (index < 0 || index >= total) return;
    steps[index].button.click();
    // 切换后从新环节的开头读起
    const panel = document.getElementById(steps[index].id);
    if (panel) window.scrollTo({ top: Math.max(0, panel.getBoundingClientRect().top + window.scrollY - 12) });
    ignoreScrollUntil = Date.now() + 400;
    setCompact(false);
  }

  // 像 Safari / X 一样：往下读时缩成小胶囊，往回滑、到顶部或到底部时恢复
  let compact = false;
  let ignoreScrollUntil = 0;
  let lastY = window.scrollY;
  let travel = 0;
  const setCompact = value => {
    if (value && !sheet.hidden) return;
    if (compact === value) return;
    compact = value;
    dock.classList.toggle('compact', value);
  };

  const phone = window.matchMedia('(max-width: 980px)');
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const delta = y - lastY;
    lastY = y;
    if (Date.now() < ignoreScrollUntil || !phone.matches) return;
    // iOS 回弹时 scrollY 会超出范围，不算方向
    if (y < 80 || y >= max - 40) return setCompact(false);
    if (y < 0 || y > max) return;
    // 同方向累计滑动一段距离才切换，避免手指轻微抖动导致闪烁
    travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
    if (travel > 24) setCompact(true);
    else if (travel < -16) setCompact(false);
  };

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      onScroll();
    });
  }, { passive: true });

  // 小胶囊状态下点一下只负责展开，不触发里面的按钮
  bar.addEventListener('click', event => {
    if (!compact) return;
    event.preventDefault();
    event.stopPropagation();
    setCompact(false);
  }, true);

  prev.addEventListener('click', () => go(activeIndex() - 1));
  next.addEventListener('click', () => go(activeIndex() + 1));
  current.addEventListener('click', () => setOpen(sheet.hidden));
  backdrop.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !sheet.hidden) setOpen(false);
  });
  window.matchMedia('(min-width: 981px)').addEventListener('change', () => setOpen(false));

  // 页面里其他按钮切换环节时，底部条跟着更新
  new MutationObserver(render).observe(tabsRow, { subtree: true, attributes: true, attributeFilter: ['class'] });

  document.body.append(backdrop, dock);
  document.body.classList.add('has-step-dock');
  render();
})();
