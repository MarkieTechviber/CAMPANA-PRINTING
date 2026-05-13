import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

function IconDocument() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3.75h6.25L19 8.5v10.25A1.75 1.75 0 0 1 17.25 20.5h-9.5A1.75 1.75 0 0 1 6 18.75v-13A1.75 1.75 0 0 1 7.75 4h.25Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 3.75V8.5h4.75" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 11.5h6M9 14.5h6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function IconCog() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9.25 3.75h5.5l.55 2.02c.38.14.75.32 1.09.54l1.97-.91 2.75 4.76-1.57 1.46c.04.25.06.51.06.78s-.02.53-.06.78l1.57 1.46-2.75 4.76-1.97-.91c-.34.22-.71.4-1.09.54l-.55 2.02h-5.5l-.55-2.02a6.73 6.73 0 0 1-1.09-.54l-1.97.91-2.75-4.76 1.57-1.46A6.72 6.72 0 0 1 4.2 12c0-.27.02-.53.06-.78L2.69 9.76 5.44 5l1.97.91c.34-.22.71-.4 1.09-.54l.75-1.62Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function IconBox() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 8.5 12 4l7.5 4.5M4.5 8.5V16L12 20l7.5-4V8.5M4.5 8.5 12 13l7.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 13v7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function IconBag() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 8.5h10l1 10.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19l1-10.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.5 9V7.75a2.5 2.5 0 1 1 5 0V9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function IconMessage() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 6.75A1.75 1.75 0 0 1 6.75 5h10.5A1.75 1.75 0 0 1 19 6.75v7.5A1.75 1.75 0 0 1 17.25 16H11l-3.8 3v-3H6.75A1.75 1.75 0 0 1 5 14.25v-7.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.75 9.5h6.5M8.75 12h4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function IconLogin() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M5.5 19a6.5 6.5 0 0 1 13 0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function IconUser() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M5.5 19a6.5 6.5 0 0 1 13 0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function IconBolt() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12.75 3.5 6.8 12h4l-.55 8.5 6.95-9h-4.2l-.25-8Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconSpark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 4 1.8 4.2L18 10l-4.2 1.8L12 16l-1.8-4.2L6 10l4.2-1.8L12 4Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 4.5v2M19.5 5.5h-2M5.5 16.5v2M6.5 17.5h-2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function IconPickup() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 8.5h10l1 10.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19l1-10.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 9V7.75a3 3 0 1 1 6 0V9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function PublicHomePage() {
  const { user } = useAuth();

  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  if (user?.role === "client") return <Navigate to="/client" replace />;

  return (
    <main className="public-page public-page--paperflow">
      <div className="public-ambient public-ambient--one" aria-hidden="true" />
      <div className="public-ambient public-ambient--two" aria-hidden="true" />
      <div className="public-ambient public-ambient--three" aria-hidden="true" />

      <section className="landing-shell">
        <div className="landing-main">
          <div className="public-glass-layer public-glass-layer--one" aria-hidden="true" />
          <div className="public-glass-layer public-glass-layer--two" aria-hidden="true" />
          <section className="public-hero public-hero--enhanced">
            <div className="public-brandline">
              <div className="public-brandmark" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <p className="eyebrow">Campanas Printing</p>
            </div>

            <h1>Order printing services, wait for staff updates, and pick up when ready.</h1>

            <p className="public-copy">
              Submit files and order details online. Staff can start work, request clarification,
              verify payment, and mark orders ready through one simple queue.
            </p>

            <div className="public-chip-row" aria-label="Service highlights">
              <div className="public-chip public-chip--green"><span className="chip-icon"><IconBolt /></span>Fast</div>
              <div className="public-chip public-chip--amber"><span className="chip-icon"><IconSpark /></span>Simple</div>
              <div className="public-chip public-chip--rose"><span className="chip-icon"><IconPickup /></span>Pickup Ready</div>
            </div>

            <div className="public-actions public-actions--hero">
              <Link className="primary-button hero-button" to="/login">
                <span className="button-icon"><IconLogin /></span>
                <span>Login</span>
              </Link>
              <Link className="secondary-button hero-button hero-button--light" to="/register">
                <span className="button-icon button-icon--plain"><IconUser /></span>
                <span>Create client account</span>
              </Link>
            </div>
          </section>
        </div>

        <aside className="public-hero-aside" aria-label="Order process preview">
          <article className="status-card status-card--green">
            <div className="status-card__icon"><IconDocument /></div>
            <div className="status-card__body">
              <strong>Order placed</strong>
              <p>We&apos;ve received your order. Thanks!</p>
            </div>
            <span className="status-card__dot status-card__dot--success" aria-hidden="true" />
          </article>

          <article className="status-card status-card--amber offset-card">
            <div className="status-card__icon"><IconCog /></div>
            <div className="status-card__body">
              <strong>In work</strong>
              <p>Our staff is preparing your order.</p>
            </div>
            <span className="status-card__dot" aria-hidden="true" />
          </article>

          <article className="status-card status-card--rose">
            <div className="status-card__icon"><IconBox /></div>
            <div className="status-card__body">
              <strong>Ready for pickup</strong>
              <p>Your order is complete and ready to collect.</p>
            </div>
            <span className="status-card__dot status-card__dot--ready" aria-hidden="true" />
          </article>

          <article className="flow-preview-card">
            <div className="flow-preview-card__steps">
              <div className="flow-step">
                <span className="flow-step__icon flow-step__icon--green"><IconBag /></span>
                <span>Online order</span>
              </div>
              <span className="flow-arrow" aria-hidden="true">······→</span>
              <div className="flow-step">
                <span className="flow-step__icon flow-step__icon--amber"><IconMessage /></span>
                <span>Staff update</span>
              </div>
              <span className="flow-arrow" aria-hidden="true">······→</span>
              <div className="flow-step">
                <span className="flow-step__icon flow-step__icon--rose"><IconPickup /></span>
                <span>Pickup</span>
              </div>
            </div>
            <div className="flow-preview-card__footer">
              <span className="flow-preview-card__badge">✓</span>
              <span>Track status from order to pickup</span>
            </div>
          </article>
        </aside>
      </section>
    </main>
  );
}
