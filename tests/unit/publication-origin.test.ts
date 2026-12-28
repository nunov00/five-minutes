import {describe,it,expect} from 'vitest';
import {readFileSync,readdirSync,existsSync,copyFileSync,mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {delimiter,dirname,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {configuredOrigin} from '../../src/lib/site-origin.mjs';
import {deploymentConfig} from '../../deploy/cloudflare/prepare-origin.mjs';
const template={vars:{},previews:{},assets:{directory:'../../dist'}};
describe('portable publication origin',()=>{
 it('preserves an explicitly absent origin and normalises a configured HTTPS origin',()=>{
  expect(configuredOrigin(undefined)).toBeUndefined();expect(configuredOrigin('')).toBeUndefined();
  expect(configuredOrigin('https://example.test/')).toBe('https://example.test');
 });
 it.each(['http://example.test','https://example.test/path','https://user@example.test','https://example.test?x=1','https://example.test/#x'])('rejects ambiguous or unsafe deployment identities: %s',value=>expect(()=>configuredOrigin(value)).toThrow());
 it('derives both runtime hostname guards and keeps previews isolated',()=>{
  const config=deploymentConfig(template,'https://new.example.test');
  expect(config.vars).toMatchObject({ANALYTICS_ALLOWED_HOSTNAME:'new.example.test',FEEDBACK_ALLOWED_HOSTNAME:'new.example.test'});
  expect(config.previews).toEqual({});expect(template.vars).not.toHaveProperty('ANALYTICS_ALLOWED_HOSTNAME');
  expect(deploymentConfig(template,'').vars).not.toHaveProperty('FEEDBACK_ALLOWED_HOSTNAME');
  expect(()=>deploymentConfig(template,'',{requireOrigin:true})).toThrow(/requires SITE_URL/);
  expect(()=>deploymentConfig({...template,previews:{vars:{unsafe:true}}},'https://example.test')).toThrow(/Preview/);
 });
 it('requires a production origin before invoking Wrangler', () => {
  const root = mkdtempSync(join(tmpdir(), 'five-minutes-origin-'));
  try {
   for (const file of [
    'deploy/cloudflare/compile-redirects.mjs',
    'deploy/cloudflare/prepare-origin.mjs',
    'deploy/cloudflare/verify-capacity.mjs',
    'deploy/cloudflare/wrangler.jsonc',
    'src/lib/site-origin.mjs',
   ]) {
    const destination = join(root, file);
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(file, destination);
   }
   const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
   writeFileSync(join(root, 'package.json'), JSON.stringify({ scripts }));
   mkdirSync(join(root, 'dist'));
   writeFileSync(join(root, 'dist/redirects.json'), JSON.stringify({ version: 1, redirects: [] }));
   const generatedConfig = join(root, 'deploy/cloudflare/.wrangler.generated.json');
   writeFileSync(generatedConfig, '{}');
   mkdirSync(join(root, 'node_modules/.bin'), { recursive: true });
   writeFileSync(join(root, 'node_modules/.bin/wrangler'), '#!/bin/sh\nprintf "%s\\n" "$@" > wrangler-called\n', { mode: 0o755 });

   const deploy = (origin: string) => spawnSync('npm', ['run', 'cf:deploy'], {
    cwd: root,
    encoding: 'utf8',
    env: { PATH: [dirname(process.execPath), process.env.PATH].join(delimiter), SITE_URL: origin },
    timeout: 5_000,
   });
   const stubLog = join(root, 'wrangler-called');
   const missing = deploy('');
   expect(missing.status).toBe(1);
   expect(missing.stderr).toContain('Production deployment requires SITE_URL');
   expect(existsSync(stubLog)).toBe(false);

   const configured = deploy('https://example.test');
   expect(configured.status, configured.stderr).toBe(0);
   expect(configured.stdout.match(/Prepared deployment hostname guards/g)).toHaveLength(1);
   expect(readFileSync(stubLog, 'utf8')).toBe('deploy\n--config\ndeploy/cloudflare/.wrangler.generated.json\n');
   expect(JSON.parse(readFileSync(generatedConfig, 'utf8')).vars).toMatchObject({
    ANALYTICS_ALLOWED_HOSTNAME: 'example.test',
    FEEDBACK_ALLOWED_HOSTNAME: 'example.test',
   });
  } finally {
   rmSync(root, { recursive: true, force: true });
  }
 }, 12_000);
 it('keeps the deployed hostname out of application/configuration/deployment sources',()=>{
  const forbidden='five-minutes-v2.vitoria-nuno.workers.dev';
  const walk=(dir:string):string[]=>!existsSync(dir)?[]:readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.name==='.wrangler.generated.json'?[]:e.isDirectory()?walk(join(dir,e.name)):e.isFile()?[join(dir,e.name)]:[]);
  const offenders=['src','config','deploy'].flatMap(walk).filter(file=>readFileSync(file).includes(Buffer.from(forbidden)));
  expect(offenders).toEqual([]);
 });
});
