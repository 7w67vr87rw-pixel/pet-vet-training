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
