import argo from './img/argo.webp';
import ci from './img/ci.webp';
import create from './img/create.webp';
import grafana from './img/grafana.webp';
import pr from './img/pr.webp';
import task from './img/task.webp';

export const REPO = 'https://github.com/anchor-lane/anchorlane';
export const ASK = `${REPO}/issues/new?template=permission-request.md`;

export type TemplateId = 'nestjs' | 'express' | 'fastapi' | 'react' | 'library';

export const templates: { id: TemplateId; label: string }[] = [
  { id: 'nestjs', label: 'NestJS' },
  { id: 'express', label: 'Express' },
  { id: 'fastapi', label: 'FastAPI' },
  { id: 'react', label: 'React app' },
  { id: 'library', label: 'TypeScript library' },
];

/** What a run creates, using the same naming rules as the scaffolder templates. */
export function outputs(name: string, template: TemplateId): { what: string; value: string; note: string }[] {
  const service = template !== 'react' && template !== 'library';
  const repo = {
    what: 'Repository',
    value: `anchor-lane/${name}`,
    note: template === 'library' ? 'typed code, tests and docs' : 'code, tests, Dockerfile, Helm chart and docs',
  };
  const catalog = { what: 'Catalog entry', value: name, note: 'owner, documentation and status in the portal' };
  if (template === 'library') {
    return [
      repo,
      { what: 'Pipeline', value: 'ci', note: 'lint, test, build and versioned releases' },
      { what: 'Package', value: `@anchor-lane/${name}`, note: 'published to GitHub Packages' },
      catalog,
    ];
  }
  return [
    { what: 'Address', value: `${name}.dev.anchor.localtest.me`, note: 'live over HTTPS on your machine' },
    repo,
    { what: 'Pipeline', value: 'ci', note: 'tests, scans and signs every image' },
    {
      what: 'Sign-in',
      value: name,
      note: service ? `Keycloak client with ${name}:read and ${name}:write roles` : 'Keycloak client for browser sign-in',
    },
    { what: 'Deployment', value: `add-${name}-dev`, note: 'a pull request that a person merges' },
    ...(service
      ? [
          { what: 'Database', value: `${name}-db`, note: 'its own PostgreSQL, migrated on deploy' },
          { what: 'Dashboard', value: name, note: 'request rate, errors and latency in Grafana' },
        ]
      : []),
    catalog,
  ];
}

export const stages = [
  { title: 'Pick a template', text: 'Five golden paths: three APIs, a React app and a library.', img: create, w: 1463, h: 968, alt: 'The portal’s Create page with Express, FastAPI, NestJS and React templates' },
  { title: 'The portal sets it up', text: 'It checks that the name is free first. This run took 33 seconds.', img: task, w: 1463, h: 968, alt: 'A finished run in the portal: seven steps, each with a green tick and its time in seconds' },
  { title: 'The pipeline signs it', text: 'Lint, test, build, scan, bill of materials, signature.', img: ci, w: 1500, h: 744, alt: 'A green GitHub Actions run with four jobs, finished in 2 minutes 58 seconds' },
  { title: 'A person merges it', text: 'Nothing is deployed until someone approves this pull request.', img: pr, w: 1500, h: 744, alt: 'The merged pull request “Add platform-api to dev”, opened by the Anchorlane bot' },
  { title: 'Argo CD deploys it', text: 'The cluster follows Git, so Git always says what is running.', img: argo, w: 1500, h: 960, alt: 'Argo CD showing platform-api-dev healthy and synced, with its service, rollout, certificate and database' },
  { title: 'Grafana watches it', text: 'Every service starts with the same dashboard.', img: grafana, w: 1500, h: 586, alt: 'The Grafana dashboard for platform-api with request rate, latency and requests by route' },
];

export const steps = [
  'Create the repository', 'Copy and rename the code', 'Check the Dockerfile', 'Write the first migration', 'Write the tests',
  'Build the Helm chart', 'Add the pipelines', 'Describe it for the catalog', 'Write the docs', 'Get the first build green',
  'Create the sign-in client', 'Add it to GitOps', 'Wait for the deployment', 'Build the dashboard', 'Register it in the portal',
];

export const guards = [
  { title: 'Only signed images reach production', on: 'Kyverno checks every image. An older build from before signing was refused.', off: 'Anyone who can push an image could run it in production.' },
  { title: 'A failing release rolls itself back', on: 'In a test run, 58 seconds passed between the first error and the automatic abort.', off: 'Errors last until someone notices and reacts.' },
  { title: 'A person approves production', on: 'Promotion is a pull request, fixed to one commit and one image.', off: 'Every merge to main would go straight to production.' },
  { title: 'A failed setup cleans up after itself', on: 'The portal removes what that run created, and nothing else.', off: 'You find half a service, and the name is taken when you retry.' },
];
