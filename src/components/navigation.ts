import type { MotionController } from '../motion/choreography';
import { orderStore } from '../state/orderStore';
import { getFocusableElements, trapFocusInContainer } from './focusTrap';

export function initNavigation(
  motion: MotionController,
  onOpenTray: (trigger: HTMLElement) => void
): void {
  const menuBtn = document.getElementById('mobile-menu-btn') as HTMLButtonElement | null;
  const mobileDialog = document.getElementById('mobile-nav-dialog') as HTMLDialogElement | null;
  const mobileCloseBtn = document.getElementById('mobile-nav-close') as HTMLButtonElement | null;
  const trayBtn = document.getElementById('header-tray-btn') as HTMLButtonElement | null;
  const trayBadge = document.getElementById('header-tray-count');
  const mobileTrayBtn = document.getElementById('mobile-tray-btn') as HTMLButtonElement | null;
  const mobileTrayCount = document.getElementById('mobile-tray-count');

  let releaseFocusTrap: (() => void) | null = null;
  let lastTrigger: HTMLElement | null = null;

  const closeMobileMenu = () => {
    if (!mobileDialog || !mobileDialog.open) return;
    mobileDialog.close();
    menuBtn?.setAttribute('aria-expanded', 'false');
    releaseFocusTrap?.();
    releaseFocusTrap = null;
    motion.resumeScroll();
    lastTrigger?.focus();
    lastTrigger = null;
  };

  const openMobileMenu = () => {
    if (!mobileDialog || mobileDialog.open) return;
    lastTrigger = menuBtn;
    menuBtn?.setAttribute('aria-expanded', 'true');
    motion.pauseScroll();
    mobileDialog.showModal();
    releaseFocusTrap = trapFocusInContainer(mobileDialog, closeMobileMenu);
    const focusables = getFocusableElements(mobileDialog);
    focusables[0]?.focus();
  };

  menuBtn?.addEventListener('click', openMobileMenu);
  mobileCloseBtn?.addEventListener('click', closeMobileMenu);

  mobileDialog?.addEventListener('click', (event) => {
    if (event.target === mobileDialog) {
      closeMobileMenu();
    }
  });

  mobileDialog?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeMobileMenu();
  });

  // Smooth anchor scrolling across header, mobile drawer, and CTA links
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;

      event.preventDefault();
      if (mobileDialog?.open) {
        closeMobileMenu();
      }
      motion.scrollToElement(target);
      history.replaceState(null, '', href);
    });
  });

  trayBtn?.addEventListener('click', () => {
    onOpenTray(trayBtn);
  });

  mobileTrayBtn?.addEventListener('click', () => {
    closeMobileMenu();
    onOpenTray(menuBtn ?? mobileTrayBtn);
  });

  orderStore.subscribe(() => {
    const count = orderStore.getTotalCount();
    const isEmpty = count === 0;
    if (trayBadge) {
      trayBadge.textContent = String(count);
      trayBadge.dataset.empty = String(isEmpty);
    }
    if (mobileTrayCount) {
      mobileTrayCount.textContent = String(count);
    }
    if (trayBtn) {
      trayBtn.setAttribute(
        'aria-label',
        count === 1
          ? 'Abrir charola de pedido, 1 artículo'
          : `Abrir charola de pedido, ${count} artículos`
      );
    }
  });
}
