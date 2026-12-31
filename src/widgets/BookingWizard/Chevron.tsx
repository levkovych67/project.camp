// src/widgets/BookingWizard/Chevron.tsx
// Стрілка «назад / вперед» тією самою круглою нерівною лінією, що й вепр та іконки сайту.
import styles from './BookingWizard.module.scss';

export const Chevron = ({ to }: { to: 'back' | 'forward' }) => (
  <svg
    className={styles.chevron}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true">
    <path d={to === 'back' ? 'M14.8 4.8 7.6 12.1 15 19.3' : 'M9.2 4.8 16.4 12.1 9 19.3'} />
  </svg>
);
