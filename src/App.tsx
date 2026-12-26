import { useEffect, useId, useRef, useState } from 'react';
import { ASK, REPO, guards, outputs, stages, steps, templates, type TemplateId } from './content';
import logo from './img/logo.svg';

const DASHES = ['M128 100v14', 'M128 149v17', 'M128 202v20'];

/** The logo's anchor. Its shank is a dashed road lane, the one shape this page is built from. */
function Anchor() {
  return (
    <svg className="anchor" viewBox="0 0 256 256" aria-hidden="true" fill="none" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="128" cy="48" r="24" stroke="var(--ink)" />
      <path d="M36 136a92 92 0 0 0 184 0" stroke="var(--ink)" />
      <path d="M14 160L36 132L62 156M194 156L220 132L242 160" stroke="var(--rose)" />
      {DASHES.map(d => (
        <path key={d} d={d} stroke="var(--blue)" className="shank" />
      ))}
    </svg>
  );
}

/** Adds `in` to each [data-in] element once, as it enters the screen. */
function useEntrances() {
  useEffect(() => {
    const items = document.querySelectorAll('[data-in]');
    const seen = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (!e.isIntersecting) return;
        // An attribute, not a class: React rewrites className when a step becomes active.
        e.target.setAttribute('data-seen', '');
        seen.unobserve(e.target);
      }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    items.forEach(i => seen.observe(i));
    return () => seen.disconnect();
  }, []);
}

function Road() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const move = () => {
      frame = 0;
      const el = ref.current;
      if (el) el.style.transform = `translateX(${(el.getBoundingClientRect().top - innerHeight) * 0.6}px)`;
    };
    const onScroll = () => { frame ||= requestAnimationFrame(move); };
    move();
    addEventListener('scroll', onScroll, { passive: true });
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, []);
  return (
    <div className="road" aria-hidden="true">
      <svg className="road-lane" viewBox="0 0 6160 36" ref={ref}>
        {Array.from({ length: 24 }, (_, i) => <rect key={i} x={i * 260} width="180" height="36" rx="18" />)}
      </svg>
    </div>
  );
}

/** One dash per minute, in rows of `cols`. Both charts share a scale, so their dashes are the same size. */
function Minutes({ count, cols, small, label }: { count: number; cols: number; small?: boolean; label: string }) {
  const [w, gap, h, rowGap] = small ? [12, 6, 74, 8] : [14, 10, 220, 10];
  const width = Math.min(count, cols) * (w + gap) - gap;
  const height = Math.ceil(count / cols) * (h + rowGap) - rowGap;
  const full = cols * (w + gap) - gap;
  return (
    <svg className={`minutes ${small ? 'small' : 'large'}`} viewBox={`0 0 ${width} ${height}`} style={{ width: `${(width / full) * 100}%` }} role="img" aria-label={label} data-in>
      {Array.from({ length: count }, (_, i) => (
        <rect key={i} x={(i % cols) * (w + gap)} y={Math.floor(i / cols) * (h + rowGap)} width={w} height={h} rx={w / 2} style={{ transitionDelay: `${i * 8}ms` }} />
      ))}
    </svg>
  );
}

const BY_HAND = '59 dashes, one for each minute of manual work';
const AUTOMATED = '5 dashes, one for each minute of automated work';

function TryIt() {
  const [raw, setRaw] = useState('orders-api');
  const [template, setTemplate] = useState<TemplateId>('nestjs');
  const id = useId();
  const name = raw.replace(/-+$/, '') || 'my-service';
  // Accept anything and turn it into a valid service name while typing.
  const clean = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^[-0-9]+/, '').slice(0, 24);
  return (
    <section className="try" id="try" aria-labelledby={`${id}-h`}>
      <div className="wrap">
        <h2 id={`${id}-h`} data-in>Name it. Get all of this.</h2>
        <div className="try-form" data-in>
          <label htmlFor={`${id}-n`}>Service name</label>
          <input id={`${id}-n`} value={raw} onChange={e => setRaw(clean(e.target.value))} autoComplete="off" autoCapitalize="none" spellCheck={false} />
          <fieldset>
            <legend>Template</legend>
            {templates.map(t => (
              <label key={t.id} className="pick">
                <input type="radio" name="template" checked={template === t.id} onChange={() => setTemplate(t.id)} />
                <span>{t.label}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <ul className="made" data-in aria-label="What this form creates">
          {outputs(name, template).map(o => (
            <li key={o.what} className={['Address', 'Repository', 'Package'].includes(o.what) ? 'wide-row' : ''}>
              <strong>{o.value}</strong>
              <span>{o.what}: {o.note}</span>
            </li>
          ))}
        </ul>
        <p className="aside" data-in>This is a preview, so nothing is created here. In the portal, the same form does it for real.</p>
      </div>
    </section>
  );
}

function Time() {
  return (
    <section className="time" id="results" aria-labelledby="time-h">
      <div className="wrap">
        <h2 id="time-h" data-in>59 minutes by hand, <br className="wide" />5 with Anchorlane</h2>
        <Minutes count={59} cols={59} label={BY_HAND} />
        <Minutes count={59} cols={20} small label={BY_HAND} />
        <div className="five">
          <Minutes count={5} cols={59} label={AUTOMATED} />
          <Minutes count={5} cols={20} small label={AUTOMATED} />
          <p data-in>
            Each dash is a minute. I set up one service by hand, to the same standard, and timed it: 59 min 2 s. The portal’s run
            took 5 min 12 s of automated work, plus the time a person needs to review and merge.{' '}
            <a href={`${REPO}/blob/main/docs/metrics.md`}>See how it was measured</a>
          </p>
        </div>
        <div className="tiles">
          <div className="tile tall" data-in>
            <b>15 steps</b>
            <div>
              <p>no longer done by hand for each service:</p>
              <ul>{steps.map(s => <li key={s}>{s}</li>)}</ul>
            </div>
          </div>
          <div className="tile ink" data-in><b>58 s</b><p>from the first error to an automatic rollback</p></div>
          <div className="tile rose" data-in><b>38 min</b><p>from an empty AWS account to the full platform</p></div>
        </div>
      </div>
    </section>
  );
}

function Path() {
  const [active, setActive] = useState(1);
  return (
    <section className="path" id="how" aria-labelledby="path-h">
      <div className="wrap">
        <h2 id="path-h" data-in>Every service takes one road</h2>
        <div className="path-grid">
          <ol>
            {stages.map((s, i) => (
              <li key={s.title} data-in className={i === active ? 'on' : ''}>
                <button type="button" aria-pressed={i === active} onClick={() => setActive(i)} onPointerEnter={e => e.pointerType === 'mouse' && setActive(i)} onFocus={() => setActive(i)}>
                  <strong>{s.title}</strong>
                  <span>{s.text}</span>
                </button>
                <img className="inline" src={s.img} width={s.w} height={s.h} alt={s.alt} loading="lazy" />
              </li>
            ))}
          </ol>
          <div className="frame" data-in>
            {stages.map((s, i) => (
              <img key={s.title} className={i === active ? 'on' : ''} src={s.img} width={s.w} height={s.h} alt={i === active ? s.alt : ''} aria-hidden={i !== active} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Guards() {
  const [on, setOn] = useState(guards.map(() => true));
  return (
    <section className="guards" id="safety" aria-labelledby="guards-h">
      <div className="wrap"><h2 id="guards-h" data-in>What stops a bad release</h2></div>
      {guards.map((g, i) => (
        <div key={g.title} className={`guard g${i} ${on[i] ? 'on' : ''}`}>
          <div className="wrap" data-in>
            <div>
              <h3 id={`g${i}`}>{g.title}</h3>
              <p aria-live="polite">{on[i] ? g.on : g.off}</p>
            </div>
            <button type="button" role="switch" aria-checked={on[i]} aria-labelledby={`g${i}`} onClick={() => setOn(on.map((v, j) => (j === i ? !v : v)))}><i /></button>
          </div>
        </div>
      ))}
    </section>
  );
}

export function App() {
  useEntrances();
  return (
    <>
      <header className="bar wrap">
        <a href="#top" className="brand"><img src={logo} width="1204" height="380" alt="Anchorlane" /></a>
        <nav aria-label="Main">
          <a href="#try">Try it</a>
          <a href="#results">Results</a>
          <a href="#how">How it works</a>
          <a href="#safety">Safety</a>
          <a href={REPO} className="always">GitHub</a>
        </nav>
      </header>
      <main id="top">
        <section className="hero">
          <div className="wrap">
            <h1>A steady path to production</h1>
            <p>Anchorlane is a developer portal you host yourself. Fill in one form and get a running service, with its pipeline, sign-in, database and dashboard.</p>
            <a className="button" href="#demo">Watch the 3-minute demo</a>
          </div>
          <Anchor />
        </section>
        <TryIt />
        <Time />
        <Road />
        <Path />
        <Guards />
        <section className="demo" id="demo" aria-labelledby="demo-h">
          <div className="wrap">
            <h2 id="demo-h" data-in>See it in three minutes</h2>
            <video data-in controls preload="none" poster="/media/poster.webp" width="1920" height="1080">
              <source src="/media/demo.mp4" type="video/mp4" />
              <track kind="captions" src="/media/demo.en.vtt" srcLang="en" label="English" default />
            </video>
            <p data-in>Recorded in December 2026, when the project was still called Forge. The long waits are sped up.</p>
          </div>
        </section>
        <section className="run" id="run" aria-labelledby="run-h">
          <div className="wrap">
            <div>
              <h2 id="run-h" data-in>Run it on your laptop</h2>
              <p data-in>You need Docker or Podman, and about 16 GB of memory. One command creates the cluster and installs everything from Git. The same platform also runs on AWS.</p>
              <p data-in>The code is public to read, but it is not open source. Please ask me before you run it on your own system.</p>
              <a data-in className="button" href={ASK}>Ask for permission</a>
            </div>
            <pre data-in tabIndex={0} aria-label="Commands to install Anchorlane"><code>{`git clone ${REPO}.git
cd anchorlane

make tools     # install the command-line tools
make doctor    # check your machine
make up        # build and start everything
make down      # remove it again`}</code></pre>
            <p className="stack" data-in>
              Built with Backstage, Kubernetes, Argo CD, Argo Rollouts, Keycloak, Kyverno, Traefik, Prometheus, Grafana, Loki, GitHub Actions, Trivy, Cosign and Terraform.
            </p>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <img src={logo} width="1204" height="380" alt="" loading="lazy" />
          <nav aria-label="Project links">
            <a href={REPO}>Code</a>
            <a href={`${REPO}/blob/main/docs/architecture/overview.md`}>Architecture</a>
            <a href={`${REPO}/tree/main/docs/adr`}>Design decisions</a>
            <a href={`${REPO}/blob/main/docs/metrics.md`}>Measurements</a>
            <a href={`${REPO}/blob/main/docs/roadmap.md`}>Roadmap</a>
            <a href={`${REPO}#license`}>License</a>
          </nav>
          <p>Made by <a href="https://github.com/MohitSG96">Mohit</a></p>
        </div>
      </footer>
    </>
  );
}
