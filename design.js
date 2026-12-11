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
