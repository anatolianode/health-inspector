/* AnatoliaNode Health Inspector — independent offline report reader. */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HealthInspector = api;
})(globalThis, function() {
  'use strict';
  const statuses = ['FAIL','WARN','UNKNOWN','PASS','SKIPPED'];
  const groups = {
    host: 'clock.sync clock.vs-chain clock.symptoms disk.space disk.other disk.inodes disk.type disk.slow-writes host.resources host.memory host.open-files host.user',
    keys: 'keys.file keys.dir keys.stray config.load config.log-level config.run-dir',
    relay: 'process.roles process.core-role relay.start-errors sync.state sync.forks version.floor version.installed version.build version.peers onboarding.sync-proof',
    forger: 'slots.active slots.missed forger.hosts forger.link forger.link-history forger.one-key-one-forger forger.signing-record forger.start-errors quorum.forging-allowed quorum.attestation quorum.reach',
    network: 'peers.count peers.height peers.diversity net.p2p-listen net.api-exposure net.forger-no-listener net.remote-access net.firewall net.reachable'
  };
  const known = new Set(Object.values(groups).join(' ').split(' '));
  const idPattern = /^[a-z][a-z0-9_]*(?:\.[a-z0-9_-]+)+$/;
  const maxLength = 2 * 1024 * 1024;
  function count(rows) {
    const out = Object.fromEntries(statuses.map(s => [s,0]));
    for (const row of rows) out[row.status]++;
    return out;
  }
  function assertCounts(rows, declared) {
    const actual = count(rows);
    if (statuses.some(s => declared[s] !== actual[s])) throw new Error('COUNT_MISMATCH');
  }
  function parse(raw) {
    if (typeof raw !== 'string' || !raw.trim()) throw new Error('EMPTY');
    if (raw.length > maxLength) throw new Error('TOO_LARGE');
    const clean = raw.replace(/^\uFEFF/,'').replace(/\x1b\[[0-9;]*m/g,'').replace(/\r\n?/g,'\n').trim();
    if (clean.startsWith('{')) throw new Error('JSON_UNSUPPORTED');
    if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(clean)) throw new Error('CONTROL_CHAR');
    const lines = clean.split('\n');
    // Require documented header and complete summary, including all five statuses.
    if (!/^heartwood doctor:\s*\S/i.test(lines[0].trim())) throw new Error('BAD_HEADER');
    const header = lines[0].trim();
    const rows = [];
    let declared = null;
    for (let i=1; i<lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      if (declared) throw new Error('TRAILING_CONTENT');
      const sm = /^Summary:\s*(\d+)\s+fail,\s*(\d+)\s+warn,\s*(\d+)\s+pass,\s*(\d+)\s+unknown,\s*(\d+)\s+skipped\.?(?:\s+More:.*)?$/i.exec(line);
      if (sm) {
        declared = { FAIL:+sm[1], WARN:+sm[2], PASS:+sm[3], UNKNOWN:+sm[4], SKIPPED:+sm[5] };
        continue;
      }
      const m = /^(FAIL|WARN|UNKNOWN|PASS|SKIPPED)\s+(\S+)\s+(.+)$/i.exec(line);
      if (!m || !idPattern.test(m[2]) || m[2].length > 120) throw new Error('UNRECOGNIZED_LINE');
      const status = m[1].toUpperCase(), id = m[2];
      rows.push({id,status,detail:m[3]});
      if (rows.length>2000) throw new Error('TOO_MANY');
    }
    if (!rows.length) throw new Error('NO_FINDINGS');
    if (!declared) throw new Error('MISSING_SUMMARY');
    assertCounts(rows,declared);
    return {header,rows,counts:count(rows),kind:'text',demo:header.includes('DEMONSTRATION ONLY')};
  }
  function group(id) {
    if (id.startsWith('clock.')||id.startsWith('disk.')||id.startsWith('host.')) return 'host';
    if (id.startsWith('keys.')||id.startsWith('config.')) return 'keys';
    if (/^(process|relay|sync|version|onboarding)\./.test(id)) return 'relay';
    if (/^(slots|forger|quorum)\./.test(id)) return 'forger';
    if (/^(peers|net)\./.test(id)) return 'network';
    return 'other';
  }
  function overall(report) {
    if (!report) return 'EMPTY';
    if (report.counts.FAIL) return 'FAIL';
    if (report.counts.WARN) return 'WARN';
    if (report.counts.UNKNOWN) return 'UNKNOWN';
    if (!report.counts.PASS) return 'SKIPPED';
    return 'PASS';
  }
  function compare(current, previous) {
    const bucket = report => {
      const map = new Map();
      for (const row of report.rows) {
        if (!map.has(row.id)) map.set(row.id,[]);
        map.get(row.id).push(row);
      }
      return map;
    };
    const a=bucket(current), b=bucket(previous);
    const list=[];
    for (const id of new Set([...a.keys(),...b.keys()])) {
      const beforeRows=b.get(id)||[], afterRows=a.get(id)||[];
      const before=count(beforeRows), after=count(afterRows);
      const type=!beforeRows.length?'added':!afterRows.length?'removed':statuses.some(s=>before[s]!==after[s])?'changed':'same';
      list.push({id,type,before,after});
    }
    return list.sort((x,y)=>x.id.localeCompare(y.id));
  }
  // Safe-by-construction export: allowlisted IDs and enumerated statuses only.
  // No free text, report headers, unknown IDs, timestamps or host/validator identities.
  function safeSummary(report) {
    const checks = Object.create(null);
    let omitted=0;
    for (const row of report.rows) {
      if (!known.has(row.id)) { omitted++; continue; }
      if (!checks[row.id]) checks[row.id]=Object.fromEntries(statuses.map(s=>[s,0]));
      checks[row.id][row.status]++;
    }
    return {format:'anatolianode-inspector-summary/1',simulated:!!report.demo,counts:{...report.counts},checks,omittedUnknownIdentifiers:omitted};
  }
  const demo = 'heartwood doctor: DEMONSTRATION ONLY, synthetic report, last 60 minutes\n'+
    'PASS    process.roles             Simulated: relay and forger are running.\n'+
    'PASS    sync.state                Simulated: relay is synchronized.\n'+
    'PASS    clock.sync                Simulated: clock is synchronized.\n'+
    'PASS    disk.space                Simulated: sufficient free space.\n'+
    'PASS    quorum.attestation        Simulated: attestation observed.\n'+
    'WARN    net.firewall              Simulated: local firewall status requires review.\n'+
    'UNKNOWN peers.count               Simulated: peer data not disclosed.\n'+
    'SKIPPED onboarding.sync-proof     Simulated: not requested in this profile.\n'+
    'Summary: 0 fail, 1 warn, 5 pass, 1 unknown, 1 skipped.';
  return {statuses,parse,count,group,overall,compare,safeSummary,demo,maxLength};
});
