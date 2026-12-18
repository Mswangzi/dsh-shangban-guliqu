const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

process.env.TZ = 'Asia/Shanghai';

const clientFile = path.join(__dirname, '..', 'client.js');
const clientSource = fs.readFileSync(clientFile, 'utf8');
let definition = null;
const context = vm.createContext({
  window: {
    __ModuleLoader__: {
      load(value) {
        definition = value;
      },
    },
  },
  console,
});
vm.runInContext(clientSource, context, { filename: clientFile });
assert.ok(definition, 'client module registers a module-loader definition');
assert.equal(definition.id, 'mswangzi-dsh-shangban-guliqu');

const plugin = definition.factory(function fakeRequire(name) {
  if (name === 'react') return {};
  throw new Error('unexpected module request: ' + name);
});
const api = plugin.__test;
const origin = (year, month, day, hour = 0, minute = 0, second = 0, ms = 0) =>
  new Date(year, month - 1, day, hour, minute, second, ms);
const plain = (value) => JSON.parse(JSON.stringify(value));
const base = api.defaultSettings(origin(2026, 12, 18, 12));

test('calendar data: official 2026–2027 holidays and make-up workdays', () => {
  assert.equal(Object.keys(api.CALENDAR).length, 2);
  assert.equal(api.CALENDAR[2026].holidays.length, 7);
  assert.equal(api.CALENDAR[2027].holidays.length, 7);
  assert.equal(api.CALENDAR[2026].makeup.length, 6);
  assert.equal(api.CALENDAR[2027].makeup.length, 5);

  for (const year of ['2026', '2027']) {
    const makeup = new Set(api.CALENDAR[year].makeup);
    for (const holiday of api.CALENDAR[year].holidays) {
      const start = api.parseKey(holiday.start);
      const end = api.parseKey(holiday.end);
      assert.ok(start !== null && end !== null);
      assert.ok(start <= end);
      let cursor = holiday.start;
      while (cursor <= holiday.end) {
        assert.equal(makeup.has(cursor), false, 'holiday and make-up day must not overlap: ' + cursor);
        const date = api.parseKey(cursor);
        date.setDate(date.getDate() + 1);
        cursor = api.dateKeyOf(date);
      }
    }
  }

  assert.deepEqual(api.nextHoliday(origin(2026, 1, 1)).holiday, api.CALENDAR[2026].holidays[0]);
  assert.equal(api.getDayInfo('2026-01-04', base).type, 'makeup');
  assert.equal(api.getDayInfo('2026-02-14', base).isWorkday, true);
  assert.equal(api.getDayInfo('2026-02-15', base).type, 'holiday');
  assert.equal(api.getDayInfo('2026-05-09', base).type, 'makeup');
  assert.equal(api.getDayInfo('2026-10-01', base).holiday.name.zh, '国庆节');
  assert.equal(api.getDayInfo('2027-01-31', base).type, 'makeup');
  assert.equal(api.getDayInfo('2027-02-05', base).holiday.name.zh, '春节');
  assert.equal(api.getDayInfo('2027-10-09', base).type, 'makeup');
});

test('date helpers handle local calendar days and Monday anchors', () => {
  assert.equal(api.dateKeyOf(origin(2026, 12, 18, 23, 59)), '2026-12-18');
  assert.equal(api.mondayKey(origin(2026, 12, 18)), '2026-12-14');
  assert.equal(api.mondayKey(origin(2026, 12, 14)), '2026-12-14');
  assert.equal(api.mondayKey(origin(2026, 12, 20)), '2026-12-14');
  assert.equal(api.mondayKey(origin(2026, 12, 21)), '2026-12-21');
  assert.equal(api.dayDiff('2026-12-18', '2027-01-01'), 14);
  assert.equal(api.dayDiff('2026-12-18', '2026-12-18'), 0);
  assert.equal(api.parseKey('2026-02-30'), null);
  assert.equal(api.parseKey('not-a-date'), null);
  assert.equal(api.parseTimeToSeconds('09:00'), 32400);
  assert.equal(api.parseTimeToSeconds('24:00'), null);
  assert.equal(api.parseTimeToSeconds('9:5'), null);
});

test('weekend modes classify Saturdays and Sundays correctly', () => {
  const saturday = '2026-12-19';
  const sunday = '2026-12-20';
  const double = Object.assign({}, base, { weekendMode: 'double' });
  const single = Object.assign({}, base, { weekendMode: 'single' });

  assert.equal(api.getDayInfo(saturday, double).isWorkday, false);
  assert.equal(api.getDayInfo(sunday, double).isWorkday, false);
  assert.equal(api.getDayInfo(saturday, single).isWorkday, true);
  assert.equal(api.getDayInfo(saturday, single).type, 'weekend-work');
  assert.equal(api.getDayInfo(sunday, single).isWorkday, false);

  const anchor = api.mondayKey(origin(2026, 12, 18));
  const alternatingSingle = Object.assign({}, base, {
    weekendMode: 'alternating',
    alternatingAnchorWeek: anchor,
    alternatingAnchorKind: 'single',
  });
  const alternatingDouble = Object.assign({}, base, {
    weekendMode: 'alternating',
    alternatingAnchorWeek: anchor,
    alternatingAnchorKind: 'double',
  });
  assert.equal(api.isDoubleWeekFor(saturday, alternatingSingle), false);
  assert.equal(api.isDoubleWeekFor('2026-12-26', alternatingSingle), true);
  assert.equal(api.getDayInfo(saturday, alternatingSingle).isWorkday, true);
  assert.equal(api.getDayInfo('2026-12-26', alternatingSingle).isWorkday, false);
  assert.equal(api.isDoubleWeekFor(saturday, alternatingDouble), true);
  assert.equal(api.isDoubleWeekFor('2026-12-26', alternatingDouble), false);
  assert.equal(api.getDayInfo(saturday, alternatingDouble).isWorkday, false);
  assert.equal(api.getDayInfo('2026-12-26', alternatingDouble).isWorkday, true);

  // A make-up workday overrides any weekend schedule.
  assert.equal(api.getDayInfo('2026-01-04', single).type, 'makeup');
  assert.equal(api.getDayInfo('2026-01-04', alternatingDouble).isWorkday, true);
  // A holiday overrides a single/alternating Saturday that would otherwise be a workday.
  assert.equal(api.getDayInfo('2026-05-02', single).type, 'holiday');
});

test('monthly workday counts include holidays and make-up days', () => {
  assert.equal(api.monthWorkdays(2026, 11, base), 23); // December 2026
  assert.equal(api.monthWorkdays(2027, 0, base), 21); // January 2027: New Year holiday + Jan 31 make-up
  assert.equal(api.monthWorkdays(2027, 1, base), 15); // February 2027: Spring Festival + Feb 14 make-up
  assert.equal(api.monthWorkdays(2027, 9, base), 17); // October 2027: National Day + Oct 9 make-up
  const single = Object.assign({}, base, { weekendMode: 'single' });
  assert.ok(api.monthWorkdays(2026, 11, single) > api.monthWorkdays(2026, 11, base));
});

test('daily income accrues only during work intervals and pauses for lunch', () => {
  const morning = api.computeDay(origin(2026, 12, 18, 8, 0), base);
  assert.equal(morning.phase, 'before');
  assert.equal(morning.monthWorkdays, 23);
  assert.equal(morning.amount, 0);
  assert.equal(api.formatAmount(morning.amount, 'zh'), '0.00');
  assert.equal(morning.dailyPay, 10000 / 23);
  assert.equal(morning.secondsToOff, 10 * 3600);

  const ten = api.computeDay(origin(2026, 12, 18, 10, 0), base);
  assert.equal(ten.phase, 'working');
  assert.equal(ten.totalWorkSeconds, 8 * 3600);
  assert.equal(ten.workedSeconds, 3600);
  assert.equal(ten.amount, (10000 / 23) * (3600 / 28800));
  assert.equal(api.formatAmount(ten.amount, 'zh'), '54.35');
  assert.equal(ten.secondsToOff, 8 * 3600);

  const lunch = api.computeDay(origin(2026, 12, 18, 12, 30), base);
  assert.equal(lunch.phase, 'lunch');
  assert.equal(lunch.workedSeconds, 3 * 3600);
  assert.equal(lunch.amount, (10000 / 23) * (10800 / 28800));

  const lunchEnd = api.computeDay(origin(2026, 12, 18, 13, 0), base);
  assert.equal(lunchEnd.phase, 'working');
  assert.equal(lunchEnd.workedSeconds, 3 * 3600);
  assert.equal(lunchEnd.amount, lunch.amount);

  const after = api.computeDay(origin(2026, 12, 18, 20, 42), base);
  assert.equal(after.phase, 'after');
  assert.equal(after.progress, 1);
  assert.equal(after.amount, after.dailyPay);
  assert.equal(api.formatAmount(after.amount, 'zh'), '434.78');
  assert.equal(after.secondsToOff, null);

  const weekend = api.computeDay(origin(2026, 12, 19, 10, 0), base);
  assert.equal(weekend.phase, 'rest');
  assert.equal(weekend.isWorkday, false);
  assert.equal(weekend.amount, 0);
  assert.equal(weekend.progress, 0);

  const holiday = api.computeDay(origin(2026, 10, 1, 10, 0), base);
  assert.equal(holiday.phase, 'holiday');
  assert.equal(holiday.isWorkday, false);
  assert.equal(holiday.amount, 0);
  assert.equal(holiday.holiday.name.zh, '国庆节');

  const lunchOff = Object.assign({}, base, { lunchEnabled: false });
  const lunchOffAtLunch = api.computeDay(origin(2026, 12, 18, 12, 30), lunchOff);
  assert.equal(lunchOffAtLunch.phase, 'working');
  assert.equal(lunchOffAtLunch.totalWorkSeconds, 9 * 3600);
  assert.equal(lunchOffAtLunch.workedSeconds, 3.5 * 3600);

  const zeroSalary = Object.assign({}, base, { salary: 0 });
  assert.equal(api.computeDay(origin(2026, 12, 18, 10, 0), zeroSalary).amount, 0);
});

test('income accrues with time precision and displays two decimals', () => {
  const settings = Object.assign({}, base, { salary: 10000 });
  const first = api.computeDay(origin(2026, 12, 18, 10, 0, 0, 0), settings);
  const second = api.computeDay(origin(2026, 12, 18, 10, 0, 1, 0), settings);
  assert.ok(second.amount > first.amount);
  assert.ok(Math.abs((second.amount - first.amount) - ((10000 / 23) / 28800)) < 1e-9);
  assert.notEqual(api.formatAmount(first.amount, 'zh'), api.formatAmount(second.amount, 'zh'));
});

test('next-holiday countdown handles upcoming, current, and exhausted calendar', () => {
  const before = api.nextHoliday(origin(2026, 12, 18));
  assert.equal(before.state, 'upcoming');
  assert.equal(before.holiday.start, '2027-01-01');
  assert.equal(before.holiday.name.zh, '元旦');
  assert.equal(before.days, 14);
  assert.equal(api.nextHoliday(origin(2026, 12, 31)).days, 1);

  const firstDay = api.nextHoliday(origin(2027, 1, 1));
  assert.equal(firstDay.state, 'current');
  assert.equal(firstDay.days, 3);
  assert.equal(api.nextHoliday(origin(2027, 1, 2)).days, 2);
  assert.equal(api.nextHoliday(origin(2027, 1, 3)).days, 1);

  const after = api.nextHoliday(origin(2027, 1, 4));
  assert.equal(after.state, 'upcoming');
  assert.equal(after.holiday.start, '2027-02-05');
  assert.equal(after.days, 32);

  assert.equal(api.nextHoliday(origin(2027, 10, 8)), null);
  assert.equal(api.nextHoliday(origin(2027, 12, 31)), null);
});

test('formatting: amounts, durations, dates and holiday ranges', () => {
  assert.equal(api.formatAmount(54.347826, 'zh'), '54.35');
  assert.equal(api.formatAmount(434.7826087, 'zh'), '434.78');
  assert.equal(api.formatAmount(1234.5678, 'en'), '1,234.57');
  assert.equal(api.formatAmount(0, 'zh'), '0.00');
  assert.equal(api.formatDuration(0, 'zh'), '不到 1 分钟');
  assert.equal(api.formatDuration(59, 'zh'), '不到 1 分钟');
  assert.equal(api.formatDuration(120, 'zh'), '2 分钟');
  assert.equal(api.formatDuration(3600, 'zh'), '1 小时 0 分');
  assert.equal(api.formatDuration(4 * 3600 + 32 * 60, 'zh'), '4 小时 32 分');
  assert.equal(api.formatDuration(4 * 3600 + 32 * 60, 'en'), '4h 32m');
  assert.equal(api.formatDate(origin(2026, 12, 18), 'zh'), '2026年12月18日 · 周五');
  assert.equal(api.formatDate(origin(2026, 12, 18), 'en'), 'Dec 18, 2026 · Fri');
  assert.equal(api.formatHolidayRange(api.CALENDAR[2027].holidays[0], 'zh'), '1月1日–3日');
  assert.equal(api.formatHolidayRange(api.CALENDAR[2027].holidays[0], 'en'), 'Jan 1–3');
  assert.equal(api.formatHolidayRange(api.CALENDAR[2027].holidays[1], 'zh'), '2月5日–13日');
  assert.equal(api.formatHolidayRange(api.CALENDAR[2027].holidays[4], 'zh'), '6月9日');
});

test('settings validation rejects bad salary, times, and lunch ranges', () => {
  assert.equal(api.validateSettings(base), null);
  assert.equal(api.validateSettings(Object.assign({}, base, { salary: 0 })), null);
  assert.equal(api.validateSettings(Object.assign({}, base, { salary: -1 })), 'settings.error.salary');
  assert.equal(api.validateSettings(Object.assign({}, base, { salary: 1000001 })), 'settings.error.salary');
  assert.equal(api.validateSettings(Object.assign({}, base, { salary: NaN })), 'settings.error.salary');
  assert.equal(api.validateSettings(Object.assign({}, base, { workStart: '18:00', workEnd: '09:00' })), 'settings.error.workOrder');
  assert.equal(api.validateSettings(Object.assign({}, base, { workStart: '09:00', workEnd: '09:00' })), 'settings.error.workOrder');
  assert.equal(api.validateSettings(Object.assign({}, base, { workStart: '25:00' })), 'settings.error.time');
  assert.equal(api.validateSettings(Object.assign({}, base, { lunchStart: '13:00', lunchEnd: '12:00' })), 'settings.error.lunchOrder');
  assert.equal(api.validateSettings(Object.assign({}, base, { lunchStart: '08:00', lunchEnd: '13:00' })), 'settings.error.lunchRange');
  assert.equal(api.validateSettings(Object.assign({}, base, { lunchStart: '18:00', lunchEnd: '19:00' })), 'settings.error.lunchRange');
  assert.equal(api.validateSettings(Object.assign({}, base, { lunchStart: '09:00', lunchEnd: '18:00' })), 'settings.error.lunchTooLong');
  assert.equal(api.validateSettings(Object.assign({}, base, { weekendMode: 'sometimes' })), 'settings.error.schedule');
  assert.equal(api.validateSettings(Object.assign({}, base, { weekendMode: 'alternating' })), null);
  assert.equal(api.validateSettings(Object.assign({}, base, { weekendMode: 'alternating', alternatingAnchorWeek: 'x' })), 'settings.error.schedule');
});

test('work intervals handle valid, disabled, and invalid lunch safely', () => {
  assert.deepEqual(plain(api.getWorkIntervals(base)), [[32400, 43200], [46800, 64800]]);
  const noLunch = Object.assign({}, base, { lunchEnabled: false });
  assert.deepEqual(plain(api.getWorkIntervals(noLunch)), [[32400, 64800]]);
  const openLunch = Object.assign({}, base, { lunchStart: '09:00', lunchEnd: '10:00' });
  assert.deepEqual(plain(api.getWorkIntervals(openLunch)), [[36000, 64800]]);
  const badLunch = Object.assign({}, base, { lunchStart: '18:00', lunchEnd: '19:00' });
  assert.deepEqual(plain(api.getWorkIntervals(badLunch)), [[32400, 64800]]);
  assert.equal(api.workedSecondsAt(36000, api.getWorkIntervals(base)), 3600);
  assert.equal(api.workedSecondsAt(43200, api.getWorkIntervals(base)), 10800);
  assert.equal(api.workedSecondsAt(46800, api.getWorkIntervals(base)), 10800);
  assert.equal(api.workedSecondsAt(64800, api.getWorkIntervals(base)), 28800);
});

test('locale dictionaries have the same keys and matching placeholders', () => {
  const zhKeys = Object.keys(api.ZH).sort();
  const enKeys = Object.keys(api.EN).sort();
  assert.deepEqual(zhKeys, enKeys);
  const placeholders = (text) => Array.from(text.matchAll(/\{(\w+)\}/g), (match) => match[1]).sort();
  for (const key of zhKeys) {
    assert.equal(typeof api.ZH[key], 'string');
    assert.equal(typeof api.EN[key], 'string');
    assert.deepEqual(placeholders(api.ZH[key]), placeholders(api.EN[key]), key);
  }
});

test('apply registers locale dictionaries and the top Windows caption overlay slot', () => {
  const dictionaryCalls = [];
  const slotCalls = [];
  let effectCleanup = null;
  let slotCleanup = null;
  const fakeContext = {
    effect(callback) {
      effectCleanup = callback();
    },
    locale: {
      register(ns, locale, dictionary) {
        dictionaryCalls.push([ns, locale, dictionary]);
        return () => {};
      },
      bind(ns) {
        return (key) => ns + '::' + key;
      },
    },
    slots: {
      inject(key, callback) {
        slotCalls.push(['inject', key]);
        slotCleanup = callback();
        return () => {};
      },
      register(options, component) {
        slotCalls.push(['register', options, component]);
        return () => {};
      },
    },
  };
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale']);
  assert.equal(typeof plugin.apply, 'function');
  plugin.apply(fakeContext);
  assert.deepEqual(dictionaryCalls.map((entry) => [entry[0], entry[1]]), [
    ['shangban-guliqu', 'zh'],
    ['shangban-guliqu', 'en'],
  ]);
  assert.equal(dictionaryCalls[0][2], api.ZH);
  assert.equal(dictionaryCalls[1][2], api.EN);
  assert.equal(slotCalls[0][0], 'inject');
  assert.equal(slotCalls[0][1], 'shell.overlay');
  assert.equal(slotCalls[1][0], 'register');
  assert.equal(slotCalls[1][1].name, 'shell.overlay');
  assert.equal(slotCalls[1][1].id, 'shangban-guliqu');
  assert.equal(slotCalls[1][1].order, 5);
  assert.equal(typeof slotCalls[1][2], 'function');
  assert.equal(typeof effectCleanup, 'function');
  assert.equal(typeof slotCleanup, 'function');
  effectCleanup();
  slotCleanup();
});

test('manifest exports, bundle patch and display metadata are complete', () => {
  const root = path.join(__dirname, '..');
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(manifest.name, 'mswangzi-dsh-shangban-guliqu');
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(manifest.dsh.client.platform, 'web');
  assert.equal(manifest.dsh.client.immediately, true);
  assert.equal(manifest.engines.dsh, '^0.3.0-rc.3');
  assert.ok(manifest.files.includes('client.js'));
  assert.ok(manifest.files.includes('icon.svg'));
  assert.ok(manifest.files.includes('locale/*.json'));
  for (const relative of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'locale/zh.json', 'locale/en.json']) {
    assert.ok(fs.existsSync(path.join(root, relative)), relative);
  }
  const zhMeta = JSON.parse(fs.readFileSync(path.join(root, 'locale', 'zh.json'), 'utf8'));
  const enMeta = JSON.parse(fs.readFileSync(path.join(root, 'locale', 'en.json'), 'utf8'));
  assert.equal(zhMeta.meta.title, '上班鼓励器');
  assert.equal(enMeta.meta.title, 'Workday Cheer');
  assert.ok(zhMeta.meta.description.includes('每秒'));
  assert.ok(enMeta.meta.description.includes('once per second'));
  const icon = fs.readFileSync(path.join(root, 'icon.svg'), 'utf8');
  assert.ok(icon.trim().startsWith('<svg'));
  assert.ok(icon.includes('viewBox="0 0 36 36"'));
  assert.ok(!/script|onload|foreignObject|<image/i.test(icon));
});
