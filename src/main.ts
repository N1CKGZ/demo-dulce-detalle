import '@fontsource/libre-baskerville/400.css';
import '@fontsource/libre-baskerville/400-italic.css';
import '@fontsource/libre-baskerville/700.css';
import '@fontsource-variable/figtree';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';

import {
  ArrowRight,
  CalendarClock,
  Check,
  Download,
  MapPin,
  Menu,
  Plus,
  Printer,
  Send,
  ShoppingBag,
  Trash2,
  X,
  createIcons,
} from 'lucide';

import { initCakeBuilder } from './components/cakeBuilder';
import { initNavigation } from './components/navigation';
import { initOrderCalendar } from './components/orderCalendar';
import { initVitrina } from './components/vitrina';
import { initMotion } from './motion/choreography';

function bootstrap(): void {
  createIcons({
    icons: {
      ArrowRight,
      CalendarClock,
      Check,
      Download,
      MapPin,
      Menu,
      Plus,
      Printer,
      Send,
      ShoppingBag,
      Trash2,
      X,
    },
    attrs: {
      'stroke-width': '1.65',
      'aria-hidden': 'true',
    },
  });

  const motion = initMotion();
  initVitrina(motion);
  initCakeBuilder();
  const orderControllers = initOrderCalendar(motion);
  initNavigation(motion, orderControllers.openTrayDrawer);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
