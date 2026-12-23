// Starts the GitHub deploy workflow on time. GitHub's own schedule runs hours
// late, but a run started through the API begins at once. The workflow itself
// reads the Airbnb calendar and deploys the site.
const URL =
  'https://api.github.com/repos/mardesnic/villa-dvori/actions/workflows/deploy.yml/dispatches';

const worker = {
  async scheduled(event, env) {
    if (!env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is not set');
    const res = await fetch(URL, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: 'application/vnd.github+json',
        'content-type': 'application/json',
        'user-agent': 'villa-dvori-availability', // GitHub rejects requests without one
      },
      body: JSON.stringify({ ref: 'main' }),
      signal: AbortSignal.timeout(10000),
    });
    // 401: token expired or wrong. 403/404: token lacks Actions: write on this repo.
    if (!res.ok) throw new Error(`GitHub returned HTTP ${res.status}`);
    console.log('deploy workflow started');
  },
};

export default worker;
