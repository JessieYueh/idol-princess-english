import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {release} from './release.mjs';

const env = process.env;
const git = (...args) => execFileSync('git', args, {encoding:'utf8'}).trim();

let stage = "revision check";
async function request(label, url, options = {}) {
  stage = label;
  try {
    const response = await fetch(url, {...options, redirect:'error', signal:AbortSignal.timeout(20000)});
    if (response.ok) return await response.json();
    stage += ' HTTP ' + response.status;
  } catch {
    // Never print raw request URLs, responses, error objects or credentials.
  }
  throw Error(label + ' failed');
}

async function checkHead() {
  const head = await request('Main branch check',
    'https://api.github.com/repos/' + env.GITHUB_REPOSITORY + '/git/ref/heads/main',
    {headers:{Authorization:'Bearer ' + env.GH_TOKEN}});
  if (head.object.sha !== env.GITHUB_SHA) throw Error('Stale deployment');
}

async function main() {
  if (env.GITHUB_REF !== 'refs/heads/main' || git('rev-parse','HEAD') !== env.GITHUB_SHA) {
    throw Error('Invalid deployment ref');
  }
  await checkHead();
  const previousCommit = env.BEFORE || git('log','-2','--format=%H','--','firestore.rules').split('\n')[1];
  if (!/^[0-9a-f]{40}$/.test(previousCommit)) throw Error('Missing previous revision');
  const previous = git('show',previousCommit + ':firestore.rules');
  const desired = readFileSync('firestore.rules','utf8');

  // Resolve only public routing metadata from the site's existing configuration.
  const config = readFileSync('scripts/homework-web-config.js','utf8');
  const endpoint = config.match(/const configURL='(https:\/\/[a-z0-9-]+\.web\.app\/config\.json)'/);
  if (!endpoint) throw Error('Missing hosting configuration');
  const {projectId:project,messagingSenderId:number} = await request('Project lookup',endpoint[1]);
  if (!/^[a-z][a-z0-9-]+$/.test(project) || !/^\d+$/.test(number)) throw Error('Invalid routing metadata');
  const audience = '//iam.googleapis.com/projects/' + number +
    '/locations/global/workloadIdentityPools/homework-rules/providers/github';
  const oidc = new URL(env.ACTIONS_ID_TOKEN_REQUEST_URL);
  oidc.searchParams.set('audience','https:' + audience);
  const assertion = await request('GitHub OIDC',oidc,{
    headers:{Authorization:'Bearer ' + env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}
  });
  const grant = await request('Google federation','https://sts.googleapis.com/v1/token',{
    method:'POST',body:new URLSearchParams({
      grant_type:'urn:ietf:params:oauth:grant-type:token-exchange',
      requested_token_type:'urn:ietf:params:oauth:token-type:access_token',
      subject_token_type:'urn:ietf:params:oauth:token-type:jwt',
      subject_token:assertion.value,audience,scope:'https://www.googleapis.com/auth/cloud-platform'
    })
  });
  if (!grant.access_token) throw Error('No federated token');
  // Firebase Rules rejects direct workload credentials. Never export either token.
  const account = 'homework-rules-ci@' + project + '.iam.gserviceaccount.com';
  const publisher = await request('Short-lived publisher identity',
    'https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/' + account + ':generateAccessToken',{
      method:'POST',headers:{Authorization:'Bearer '+grant.access_token,'Content-Type':'application/json'},
      body:JSON.stringify({scope:['https://www.googleapis.com/auth/cloud-platform'],lifetime:'300s'})
    });
  if (!publisher.accessToken) throw Error('No publisher token');
  const api = (path,method='GET',body) => {
    if (!path.startsWith('projects/'+project+'/')) throw Error('Unexpected project');
    return request('Firebase Rules ' + (path.includes('/rulesets/') ? 'ruleset ' : 'release ') + method,'https://firebaserules.googleapis.com/v1/'+path,{
      method,headers:{Authorization:'Bearer '+publisher.accessToken,'Content-Type':'application/json'},
      body:JSON.stringify(body)
    });
  };
  const result = await release({api,project,previous,desired,publish:env.PUBLISH==='true',checkHead});
  console.log('::notice::' + result);
}
main().catch(error => {
  if (error.message === 'Unexpected live rules revision. Reconcile before publishing.') {
    stage = 'unrecognized live revision, reconcile before publishing';
  }
  console.error('::error::Deployment stopped at ' + stage);
  process.exitCode = 1;
});
