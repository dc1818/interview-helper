// Runs SQL jobs with the site's own checking code, in Python on this computer.
import assert from 'node:assert/strict';import fs from 'node:fs';import {spawnSync} from 'node:child_process';
const frame=fs.readFileSync(new URL('../assets/runner-frame.html',import.meta.url),'utf8').replace(/\r/g,''),checker=frame.match(/runPythonAsync\(`([\s\S]*?)`\)/)[1].trimEnd(),exe=['python','python3'].find(p=>spawnSync(p,['--version']).status===0);
export const skip=!exe&&'Python is not installed';
export function run(jobs){const body=checker.split('\n');body[body.length-1]='print(json.dumps(_result))';const r=spawnSync(exe,['-X','utf8','-c','import json,sys\nsource='+JSON.stringify(body.join('\n'))+'\nfor job in json.load(sys.stdin):\n    exec(source,{"_payload":json.dumps(job)})\n'],{input:JSON.stringify(jobs),encoding:'utf8'});assert.equal(r.status,0,r.stderr);return r.stdout.trim().split('\n').map(x=>JSON.parse(x))}
