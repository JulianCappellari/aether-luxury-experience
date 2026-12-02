import type { Metadata } from 'next';
import Link from 'next/link';
import s from './privacy.module.css';

export const metadata: Metadata = {
  title: 'Privacy notice · AETHER — Beyond Living',
  description: 'How the AETHER demonstration handles data: nothing is sent, stored or tracked.',
};

export default function PrivacyPage() {
  return (
    <main id="main" className={`theme-dark ${s.page}`}>
      <div className={`wrap ${s.inner}`}>
        <p className="label chapter-mark">Privacy notice</p>
        <h1 className={`display ${s.title}`}>Nothing leaves this page.</h1>
        <p className="lead">
          AETHER — Beyond Living is a portfolio demonstration for a fictional property. It has no backend, account system or
          contact channel.
        </p>

        <section aria-labelledby="p-form">
          <h2 id="p-form">The private viewing form</h2>
          <p>
            The form checks what you type in your browser and shows a confirmation. It does not transmit your details to any
            server, does not write them to cookies, local storage or any other storage, and does not place them in the page
            address. They are kept only in the page&rsquo;s memory and are discarded when you reload, leave or press
            &ldquo;Start over&rdquo;.
          </p>
        </section>

        <section aria-labelledby="p-tracking">
          <h2 id="p-tracking">Cookies, analytics and third parties</h2>
          <p>
            The site sets no cookies and runs no analytics, advertising or session-recording scripts. Fonts (Instrument Serif
            and Instrument Sans, SIL Open Font License) and all images are served from the same origin as the page, so no
            third-party service receives your visit. Your hosting provider may keep standard server access logs.
          </p>
        </section>

        <section aria-labelledby="p-fiction">
          <h2 id="p-fiction">About the property</h2>
          <p>
            Vesper Lake Residence, its location, plans, dimensions and sale are fictional. Imagery is synthetic and was produced
            for this concept. Nothing on this site is an offer.
          </p>
        </section>

        <p className={s.back}>
          <Link className="btn btn--ghost" href="/">← Back to the residence</Link>
        </p>
        <p className="fine-print">Last updated 1 December 2026.</p>
      </div>
    </main>
  );
}
