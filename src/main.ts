import { mount } from 'svelte';
import Demo from './components/lab/blackjack/Blackjack.svelte';
import './style.css';
import { labels } from './i18n';

const locale = new URLSearchParams(location.search).get('lang') === 'tr' ? 'tr' : 'en';
document.documentElement.lang = locale;
mount(Demo, {
  target: document.getElementById('app')!,
  props: { labels: labels[locale] }
});
