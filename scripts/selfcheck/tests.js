/* THE NIGHTLY SELF-CHECK: EVERY TEST, ONCE A NIGHT.
 *
 *   SHARD=2/8 node scripts/selfcheck/tests.js [out.json]   runs the second eighth (JOBS=3 runs three at a time; names after
 *                                                          the file run only those)
 *   node scripts/selfcheck/tests.js --join <folder> <keep>  joins the machines' results into <keep>/tests.json, with the
 *                                                          changes to the app since each test last passed
 * A test fails when it says FAIL, stops with an error, or takes over ten minutes; it gets a second try first, on its own.
 * scripts/selfcheck/page.js puts the failures at the top of the morning page. */
const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const R = path.resolve(__dirname, '../..'), HELP = ['env', 'extract', 'mock', 'mock2', 'mock3'];
const git = (...a) => { try { return execFileSync('git', ['-C', R, ...a], { encoding: 'utf8' }).trim(); } catch (e) { return ''; } };
if (process.argv[2] === '--join') {
  const [, , , from, keep] = process.argv, f = path.join(keep, 'tests.json');
  let was = {}; try { was = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) {}
  const res = fs.readdirSync(from, { recursive: true }).filter(x => /\.json$/.test(x)).flatMap(x => JSON.parse(fs.readFileSync(path.join(from, x), 'utf8')));
  const sha = git('rev-parse', '--short', 'HEAD'), good = was.good || {};
  const bad = res.filter(r => !r.ok).map(r => ({ ...r, since: good[r.t] || '', after: good[r.t] ? git('log', '--format=%s', '-4', good[r.t] + '..HEAD', '--', 'www/index.html', 'tests/' + r.t + '.js').split('\n').filter(Boolean) : [] }));
  res.filter(r => r.ok).forEach(r => { good[r.t] = sha; });
  fs.writeFileSync(f, JSON.stringify({ at: Date.now(), sha, n: res.length, bad, good }));
  console.log('tests: ' + res.length + ' run, ' + bad.length + ' failing');
} else {
  const only = process.argv.slice(3), [i, n] = (process.env.SHARD || '1/1').split('/').map(Number);
  const list = only.length ? only : fs.readdirSync(R + '/tests').filter(f => /\.js$/.test(f)).map(f => f.slice(0, -3)).filter(t => !HELP.includes(t)).sort().filter((t, k) => k % n === i - 1);
  const one = t => new Promise(res => { const t0 = Date.now(); let out = '', late = 0; const c = spawn('node', ['tests/' + t + '.js'], { cwd: R, detached: true }), add = d => { out = (out + d).slice(-200000); };
    c.stdout.on('data', add); c.stderr.on('data', add); const stop = setTimeout(() => { late = 1; try { process.kill(-c.pid, 'SIGKILL'); } catch (e) {} }, 6e5);
    c.on('close', code => { clearTimeout(stop); const f = out.split('\n').filter(l => /^\s*(FAIL|✗)|[^0-9]fail [1-9]|\d FAILED/.test(l)); res({ t, ok: !code && !f.length && !late, s: Math.round((Date.now() - t0) / 1000), why: late ? 'still running after ten minutes' : f[0] || (code ? out.trim().split('\n').slice(-8).find(l => /rror/.test(l)) || 'stopped with code ' + code : '') }); }); });
  (async () => { await one('extract'); const done = [], q = list.slice();
    await Promise.all(Array.from({ length: +process.env.JOBS || 1 }, async () => { while (q.length) { const r = await one(q.shift()); done.push(r); console.log((r.ok ? 'ok   ' : 'AGAIN ') + r.t + ' ' + r.s + ' s ' + r.why.slice(0, 160)); } }));
    for (let k = 0; k < done.length; k++) if (!done[k].ok) { done[k] = await one(done[k].t); console.log((done[k].ok ? 'ok on the second try ' : 'BROKEN ') + done[k].t + ' ' + done[k].why.slice(0, 300)); }
    if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(done.map(r => ({ ...r, why: r.why.slice(0, 300) }))));
    console.log(done.length + ' tests, ' + done.filter(r => !r.ok).length + ' broken'); })();
}
