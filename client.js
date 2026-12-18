window.__ModuleLoader__.load({
  id: 'mswangzi-dsh-shangban-guliqu',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NS = 'shangban-guliqu';
    const STORAGE_KEY = 'dsh.shangban-guliqu.settings.v1';
    const AMOUNT_VISIBLE_KEY = 'dsh.shangban-guliqu.amount-visible.v1';
    const DAY_MS = 86400000;

    // 国务院办公厅《关于 2026 年部分节假日安排的通知》
    // https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm
    // 国务院办公厅《关于 2027 年部分节假日安排的通知》
    // https://www.gov.cn/zhengce/content/202611/content_7085101.htm
    const CALENDAR = {
      2026: {
        holidays: [
          { name: { zh: '元旦', en: "New Year's Day" }, start: '2026-01-01', end: '2026-01-03' },
          { name: { zh: '春节', en: 'Spring Festival' }, start: '2026-02-15', end: '2026-02-23' },
          { name: { zh: '清明节', en: 'Qingming Festival' }, start: '2026-04-04', end: '2026-04-06' },
          { name: { zh: '劳动节', en: 'Labour Day' }, start: '2026-05-01', end: '2026-05-05' },
          { name: { zh: '端午节', en: 'Dragon Boat Festival' }, start: '2026-06-19', end: '2026-06-21' },
          { name: { zh: '中秋节', en: 'Mid-Autumn Festival' }, start: '2026-09-25', end: '2026-09-27' },
          { name: { zh: '国庆节', en: 'National Day' }, start: '2026-10-01', end: '2026-10-07' },
        ],
        makeup: ['2026-01-04', '2026-02-14', '2026-02-28', '2026-05-09', '2026-09-20', '2026-10-10'],
      },
      2027: {
        holidays: [
          { name: { zh: '元旦', en: "New Year's Day" }, start: '2027-01-01', end: '2027-01-03' },
          { name: { zh: '春节', en: 'Spring Festival' }, start: '2027-02-05', end: '2027-02-13' },
          { name: { zh: '清明节', en: 'Qingming Festival' }, start: '2027-04-03', end: '2027-04-05' },
          { name: { zh: '劳动节', en: 'Labour Day' }, start: '2027-05-01', end: '2027-05-05' },
          { name: { zh: '端午节', en: 'Dragon Boat Festival' }, start: '2027-06-09', end: '2027-06-09' },
          { name: { zh: '中秋节', en: 'Mid-Autumn Festival' }, start: '2027-09-15', end: '2027-09-15' },
          { name: { zh: '国庆节', en: 'National Day' }, start: '2027-10-01', end: '2027-10-07' },
        ],
        makeup: ['2027-01-31', '2027-02-14', '2027-05-08', '2027-09-26', '2027-10-09'],
      },
    };

    const HOLIDAYS = Object.keys(CALENDAR)
      .flatMap(function (year) {
        return CALENDAR[year].holidays.map(function (holiday) {
          return {
            name: holiday.name,
            start: holiday.start,
            end: holiday.end,
          };
        });
      })
      .sort(function (a, b) { return a.start.localeCompare(b.start); });
    const MAKEUP_DAYS = new Set(Object.keys(CALENDAR).flatMap(function (year) { return CALENDAR[year].makeup; }));

    const BASE_SETTINGS = Object.freeze({
      salary: 10000,
      weekendMode: 'double',
      workStart: '09:00',
      workEnd: '18:00',
      lunchEnabled: true,
      lunchStart: '12:00',
      lunchEnd: '13:00',
    });
    const MODES = ['double', 'single', 'alternating'];
    const ZH_WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const EN_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const ZH = {
      "app.title": "上班鼓励器",
      "action.settings": "设置",
      "action.openSettings": "打开设置",
      "action.closeSettings": "关闭设置",
      "action.collapse": "收起卡片",
      "action.expand": "展开卡片",
      "action.save": "保存并生效",
      "action.cancel": "取消",
      "today.earned": "今日已赚",
      "status.before": "待开工",
      "status.working": "上班中",
      "status.lunch": "午休中",
      "status.after": "今日收工",
      "status.rest": "休息日",
      "status.holiday": "假期中",
      "stat.offLabel": "距下班",
      "stat.offSub": "{time} 下班",
      "stat.offDone": "已下班",
      "stat.offRest": "休息中",
      "stat.offHoliday": "假期中",
      "stat.offSubRest": "今天不用上班",
      "stat.offSubHoliday": "假期不用上班",
      "stat.holidayLabel": "下一个节日",
      "stat.holidayCurrentLabel": "正在放假",
      "stat.holidayUpcoming": "还有 {days} 天",
      "stat.holidayCurrent": "还剩 {days} 天",
      "stat.holidayNone": "暂无数据",
      "stat.holidayNoneSub": "请更新日历",
      "fact.offCountdown": "距下班 {duration}",
      "fact.offDone": "已下班",
      "fact.offRest": "今天休息",
      "fact.offHoliday": "假期中",
      "fact.holidayUpcoming": "距{name} 还有 {days} 天",
      "fact.holidayCurrent": "{name}假期还剩 {days} 天",
      "fact.holidayNone": "假期日历待更新",
      "calendar.stale": "内置假期日历只到 2027 年，当前收入按周末规则估算。",
      "progress.label": "今日进度 {pct}%",
      "progress.a11y": "今日收入进度",
      "basis.daily": "日薪 {amount}",
      "basis.tooltip": "日薪 = 月薪 ¥{salary} ÷ 本月 {workdays} 个工作日。金额随已工作时长累计，午休暂停，下班后显示今日全额。",
      "footer.live": "实时",
      "settings.title": "鼓励器设置",
      "settings.salary": "月薪（元）",
      "settings.salaryPlaceholder": "例如 10000",
      "settings.hideSalary": "隐藏金额",
      "settings.showSalary": "显示金额",
      "settings.schedule": "休息制度",
      "settings.mode.double": "双休",
      "settings.mode.single": "单休",
      "settings.mode.alternating": "大小周",
      "settings.thisWeek": "本周",
      "settings.weekDouble": "双休",
      "settings.weekSingle": "单休",
      "settings.altHint": "下周自动切换",
      "settings.hours": "工作时间",
      "settings.workStart": "上班",
      "settings.workEnd": "下班",
      "settings.lunchEnabled": "扣除午休",
      "settings.lunchStart": "午休开始",
      "settings.lunchEnd": "午休结束",
      "settings.note": "金额只在工作时段累计，午休暂停，下班后显示今日全额。节假日采用 2026–2027 年国务院办公厅放假与调休安排；之后年份需更新日历。",
      "settings.error.salary": "请输入 0–1,000,000 之间的月薪。",
      "settings.error.schedule": "休息制度设置有误，请重新选择。",
      "settings.error.time": "请填写有效的时间（HH:MM）。",
      "settings.error.workOrder": "下班时间需要晚于上班时间。",
      "settings.error.lunchOrder": "午休结束时间需要晚于开始时间。",
      "settings.error.lunchRange": "午休需要安排在工作时间之内。",
      "settings.error.lunchTooLong": "午休时间不能占满整个工作时段。",
      "settings.error.storage": "设置已生效，但无法写入浏览器本地存储，刷新后会丢失。",
      "settings.storageWarning": "浏览器本地存储不可用，这次修改在刷新后会恢复。",
    };

    const EN = {
      "app.title": "Workday Cheer",
      "action.settings": "Settings",
      "action.openSettings": "Open settings",
      "action.closeSettings": "Close settings",
      "action.collapse": "Collapse card",
      "action.expand": "Expand card",
      "action.save": "Save changes",
      "action.cancel": "Cancel",
      "today.earned": "Earned today",
      "status.before": "Not started",
      "status.working": "On the clock",
      "status.lunch": "On lunch",
      "status.after": "Done for today",
      "status.rest": "Day off",
      "status.holiday": "Holiday mode",
      "stat.offLabel": "Until off work",
      "stat.offSub": "Off at {time}",
      "stat.offDone": "Off work",
      "stat.offRest": "Resting",
      "stat.offHoliday": "Holiday",
      "stat.offSubRest": "No work today",
      "stat.offSubHoliday": "Enjoy the break",
      "stat.holidayLabel": "Next holiday",
      "stat.holidayCurrentLabel": "On holiday",
      "stat.holidayUpcoming": "Days to go: {days}",
      "stat.holidayCurrent": "Days left: {days}",
      "stat.holidayNone": "No data",
      "stat.holidayNoneSub": "Update the calendar",
      "fact.offCountdown": "Off work in {duration}",
      "fact.offDone": "Off work",
      "fact.offRest": "Day off today",
      "fact.offHoliday": "On holiday",
      "fact.holidayUpcoming": "{days} days to {name}",
      "fact.holidayCurrent": "{name}: {days} days left",
      "fact.holidayNone": "Holiday calendar needs an update",
      "calendar.stale": "The built-in holiday calendar ends in 2027; earnings now use weekends only.",
      "progress.label": "Today {pct}%",
      "progress.a11y": "Today's earnings progress",
      "basis.daily": "Daily {amount}",
      "basis.tooltip": "Daily pay = monthly salary ¥{salary} ÷ {workdays} workdays this month. Earnings accrue during work hours, pause during lunch, and stop at the full daily amount.",
      "footer.live": "LIVE",
      "settings.title": "Cheer settings",
      "settings.salary": "Monthly salary (CNY)",
      "settings.salaryPlaceholder": "e.g. 10000",
      "settings.hideSalary": "Hide amounts",
      "settings.showSalary": "Show amounts",
      "settings.schedule": "Days off",
      "settings.mode.double": "Two days off",
      "settings.mode.single": "One day off",
      "settings.mode.alternating": "Alternating",
      "settings.thisWeek": "This week",
      "settings.weekDouble": "2 days",
      "settings.weekSingle": "1 day",
      "settings.altHint": "Flips next week",
      "settings.hours": "Work hours",
      "settings.workStart": "Start",
      "settings.workEnd": "End",
      "settings.lunchEnabled": "Deduct lunch break",
      "settings.lunchStart": "Break starts",
      "settings.lunchEnd": "Break ends",
      "settings.note": "Earnings accrue only during work hours, pause during lunch, and stop at the full daily amount. Holidays use China's State Council 2026–2027 schedules; later years need a calendar update.",
      "settings.error.salary": "Enter a monthly salary from 0 to 1,000,000.",
      "settings.error.schedule": "Choose a valid days-off schedule.",
      "settings.error.time": "Enter a valid time (HH:MM).",
      "settings.error.workOrder": "The end of work must be after the start.",
      "settings.error.lunchOrder": "The lunch break must end after it starts.",
      "settings.error.lunchRange": "The lunch break must sit inside work hours.",
      "settings.error.lunchTooLong": "The lunch break cannot cover all work hours.",
      "settings.error.storage": "Settings applied, but local storage is unavailable. They will be lost when the page reloads.",
      "settings.storageWarning": "Local storage is unavailable. These settings only last until the page reloads.",
    };

    function pad2(value) {
      return String(value).padStart(2, '0');
    }

    function dateKeyOf(date) {
      return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
    }

    function parseKey(key) {
      if (typeof key !== 'string') return null;
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
      if (match === null) return null;
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const value = new Date(year, month - 1, day);
      if (value.getFullYear() !== year || value.getMonth() !== month - 1 || value.getDate() !== day) return null;
      return value;
    }

    function mondayKey(date) {
      const value = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      value.setDate(value.getDate() - ((value.getDay() + 6) % 7));
      return dateKeyOf(value);
    }

    function dayDiff(fromKey, toKey) {
      const from = parseKey(fromKey);
      const to = parseKey(toKey);
      if (from === null || to === null) return 0;
      return Math.round((
        Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())
        - Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
      ) / DAY_MS);
    }

    function parseTimeToSeconds(value) {
      if (typeof value !== 'string') return null;
      const match = /^(\d{1,2}):(\d{2})$/.exec(value);
      if (match === null) return null;
      const hours = Number(match[1]);
      const minutes = Number(match[2]);
      if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
      return hours * 3600 + minutes * 60;
    }

    function secondsOfDay(date) {
      return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds() + date.getMilliseconds() / 1000;
    }

    function defaultSettings(now) {
      const value = now || new Date();
      return Object.assign({}, BASE_SETTINGS, {
        alternatingAnchorWeek: mondayKey(value),
        alternatingAnchorKind: 'double',
      });
    }

    function validateSettings(settings) {
      if (typeof settings.salary !== 'number' || !Number.isFinite(settings.salary)
        || settings.salary < 0 || settings.salary > 1000000) return 'settings.error.salary';
      if (!MODES.includes(settings.weekendMode)) return 'settings.error.schedule';
      if (settings.weekendMode === 'alternating') {
        if (parseKey(settings.alternatingAnchorWeek) === null
          || (settings.alternatingAnchorKind !== 'double' && settings.alternatingAnchorKind !== 'single')) {
          return 'settings.error.schedule';
        }
      }
      const workStart = parseTimeToSeconds(settings.workStart);
      const workEnd = parseTimeToSeconds(settings.workEnd);
      if (workStart === null || workEnd === null) return 'settings.error.time';
      if (workEnd <= workStart) return 'settings.error.workOrder';
      if (settings.lunchEnabled) {
        const lunchStart = parseTimeToSeconds(settings.lunchStart);
        const lunchEnd = parseTimeToSeconds(settings.lunchEnd);
        if (lunchStart === null || lunchEnd === null) return 'settings.error.time';
        if (lunchEnd <= lunchStart) return 'settings.error.lunchOrder';
        if (lunchStart < workStart || lunchEnd > workEnd) return 'settings.error.lunchRange';
        if (workEnd - workStart - (lunchEnd - lunchStart) <= 0) return 'settings.error.lunchTooLong';
      }
      return null;
    }

    function readStorage(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (error) {
        return null;
      }
    }

    function writeStorage(key, value) {
      try {
        window.localStorage.setItem(key, value);
        return true;
      } catch (error) {
        return false;
      }
    }

    function loadSettings(now) {
      const base = defaultSettings(now);
      let raw = null;
      try {
        raw = JSON.parse(readStorage(STORAGE_KEY));
      } catch (error) {
        raw = null;
      }
      if (raw === null || typeof raw !== 'object') return base;
      const candidate = Object.assign({}, base);
      if (typeof raw.salary === 'number' && Number.isFinite(raw.salary)) candidate.salary = raw.salary;
      if (MODES.includes(raw.weekendMode)) candidate.weekendMode = raw.weekendMode;
      if (typeof raw.alternatingAnchorWeek === 'string' && parseKey(raw.alternatingAnchorWeek) !== null) {
        candidate.alternatingAnchorWeek = raw.alternatingAnchorWeek;
      }
      if (raw.alternatingAnchorKind === 'double' || raw.alternatingAnchorKind === 'single') {
        candidate.alternatingAnchorKind = raw.alternatingAnchorKind;
      }
      ['workStart', 'workEnd', 'lunchStart', 'lunchEnd'].forEach(function (field) {
        if (parseTimeToSeconds(raw[field]) !== null) candidate[field] = raw[field];
      });
      if (typeof raw.lunchEnabled === 'boolean') candidate.lunchEnabled = raw.lunchEnabled;
      return validateSettings(candidate) === null ? candidate : base;
    }

    function isDoubleWeekFor(dateKey, settings) {
      const monday = parseKey(mondayKeyOfKey(dateKey));
      const anchor = parseKey(settings.alternatingAnchorWeek);
      if (monday === null || anchor === null) return true;
      const weeks = Math.round((
        Date.UTC(monday.getFullYear(), monday.getMonth(), monday.getDate())
        - Date.UTC(anchor.getFullYear(), anchor.getMonth(), anchor.getDate())
      ) / (7 * DAY_MS));
      const anchorIsDouble = settings.alternatingAnchorKind !== 'single';
      return Math.abs(weeks) % 2 === 0 ? anchorIsDouble : !anchorIsDouble;
    }

    function mondayKeyOfKey(dateKey) {
      const value = parseKey(dateKey);
      return value === null ? dateKey : mondayKey(value);
    }

    function getDayInfo(dateKey, settings) {
      const holiday = HOLIDAYS.find(function (item) {
        return dateKey >= item.start && dateKey <= item.end;
      });
      if (holiday !== undefined) {
        return { isWorkday: false, type: 'holiday', holiday: holiday };
      }
      if (MAKEUP_DAYS.has(dateKey)) {
        return { isWorkday: true, type: 'makeup', holiday: null };
      }
      const date = parseKey(dateKey);
      if (date === null) return { isWorkday: false, type: 'weekend-off', holiday: null };
      const weekday = date.getDay();
      if (weekday === 0) return { isWorkday: false, type: 'weekend-off', holiday: null };
      if (weekday === 6) {
        let worksSaturday = false;
        if (settings.weekendMode === 'single') worksSaturday = true;
        else if (settings.weekendMode === 'alternating') worksSaturday = !isDoubleWeekFor(dateKey, settings);
        return worksSaturday
          ? { isWorkday: true, type: 'weekend-work', holiday: null }
          : { isWorkday: false, type: 'weekend-off', holiday: null };
      }
      return { isWorkday: true, type: 'workday', holiday: null };
    }

    function monthWorkdays(year, month, settings) {
      const total = new Date(year, month + 1, 0).getDate();
      let count = 0;
      for (let day = 1; day <= total; day += 1) {
        const key = year + '-' + pad2(month + 1) + '-' + pad2(day);
        if (getDayInfo(key, settings).isWorkday) count += 1;
      }
      return count;
    }

    function getWorkIntervals(settings) {
      const workStart = parseTimeToSeconds(settings.workStart);
      const workEnd = parseTimeToSeconds(settings.workEnd);
      if (workStart === null || workEnd === null || workEnd <= workStart) return [];
      if (!settings.lunchEnabled) return [[workStart, workEnd]];
      const lunchStart = parseTimeToSeconds(settings.lunchStart);
      const lunchEnd = parseTimeToSeconds(settings.lunchEnd);
      if (lunchStart === null || lunchEnd === null || lunchEnd <= lunchStart
        || lunchStart < workStart || lunchEnd > workEnd) return [[workStart, workEnd]];
      const intervals = [];
      if (lunchStart > workStart) intervals.push([workStart, lunchStart]);
      if (workEnd > lunchEnd) intervals.push([lunchEnd, workEnd]);
      return intervals;
    }

    function workedSecondsAt(seconds, intervals) {
      let worked = 0;
      for (const interval of intervals) {
        if (seconds >= interval[1]) worked += interval[1] - interval[0];
        else if (seconds > interval[0]) worked += seconds - interval[0];
      }
      return worked;
    }

    function computeDay(now, settings) {
      const dateKey = dateKeyOf(now);
      const info = getDayInfo(dateKey, settings);
      const totalWorkdays = monthWorkdays(now.getFullYear(), now.getMonth(), settings);
      const dailyPay = totalWorkdays > 0 ? settings.salary / totalWorkdays : 0;
      const intervals = getWorkIntervals(settings);
      const totalWorkSeconds = intervals.reduce(function (sum, interval) {
        return sum + interval[1] - interval[0];
      }, 0);
      const seconds = secondsOfDay(now);
      const workedSeconds = info.isWorkday ? workedSecondsAt(seconds, intervals) : 0;
      const progress = info.isWorkday && totalWorkSeconds > 0
        ? Math.max(0, Math.min(1, workedSeconds / totalWorkSeconds))
        : 0;
      const amount = info.isWorkday ? dailyPay * progress : 0;
      const workStart = parseTimeToSeconds(settings.workStart);
      const workEnd = parseTimeToSeconds(settings.workEnd);
      const lunchStart = settings.lunchEnabled ? parseTimeToSeconds(settings.lunchStart) : null;
      const lunchEnd = settings.lunchEnabled ? parseTimeToSeconds(settings.lunchEnd) : null;
      let phase = 'rest';
      if (!info.isWorkday) {
        phase = info.type === 'holiday' ? 'holiday' : 'rest';
      } else if (workStart !== null && seconds < workStart) {
        phase = 'before';
      } else if (lunchStart !== null && lunchEnd !== null && seconds >= lunchStart && seconds < lunchEnd) {
        phase = 'lunch';
      } else if (workEnd !== null && seconds >= workEnd) {
        phase = 'after';
      } else {
        phase = 'working';
      }
      const secondsToOff = info.isWorkday && workEnd !== null && seconds < workEnd
        ? workEnd - seconds
        : null;
      return {
        dateKey: dateKey,
        isWorkday: info.isWorkday,
        type: info.type,
        holiday: info.holiday,
        monthWorkdays: totalWorkdays,
        dailyPay: dailyPay,
        totalWorkSeconds: totalWorkSeconds,
        workedSeconds: workedSeconds,
        progress: progress,
        amount: amount,
        phase: phase,
        secondsToOff: secondsToOff,
      };
    }

    function nextHoliday(now) {
      const today = dateKeyOf(now);
      const current = HOLIDAYS.find(function (holiday) {
        return today >= holiday.start && today <= holiday.end;
      });
      if (current !== undefined) {
        return {
          state: 'current',
          holiday: current,
          days: dayDiff(today, current.end) + 1,
        };
      }
      const upcoming = HOLIDAYS.find(function (holiday) { return holiday.start > today; });
      if (upcoming === undefined) return null;
      return {
        state: 'upcoming',
        holiday: upcoming,
        days: dayDiff(today, upcoming.start),
      };
    }

    function formatHolidayRange(holiday, lang) {
      const start = parseKey(holiday.start);
      const end = parseKey(holiday.end);
      if (start === null || end === null) return '';
      if (lang === 'zh') {
        if (start.getFullYear() !== end.getFullYear()) {
          return start.getFullYear() + '年' + (start.getMonth() + 1) + '月' + start.getDate() + '日–'
            + end.getFullYear() + '年' + (end.getMonth() + 1) + '月' + end.getDate() + '日';
        }
        if (start.getMonth() === end.getMonth()) {
          if (start.getDate() === end.getDate()) return (start.getMonth() + 1) + '月' + start.getDate() + '日';
          return (start.getMonth() + 1) + '月' + start.getDate() + '日–' + end.getDate() + '日';
        }
        return (start.getMonth() + 1) + '月' + start.getDate() + '日–'
          + (end.getMonth() + 1) + '月' + end.getDate() + '日';
      }
      if (start.getFullYear() !== end.getFullYear()) {
        return EN_MONTHS[start.getMonth()] + ' ' + start.getDate() + ', ' + start.getFullYear() + '–'
          + EN_MONTHS[end.getMonth()] + ' ' + end.getDate() + ', ' + end.getFullYear();
      }
      if (start.getMonth() === end.getMonth()) {
        if (start.getDate() === end.getDate()) return EN_MONTHS[start.getMonth()] + ' ' + start.getDate();
        return EN_MONTHS[start.getMonth()] + ' ' + start.getDate() + '–' + end.getDate();
      }
      return EN_MONTHS[start.getMonth()] + ' ' + start.getDate() + '–' + EN_MONTHS[end.getMonth()] + ' ' + end.getDate();
    }

    function formatDate(date, lang) {
      if (lang === 'zh') {
        return date.getFullYear() + '年' + (date.getMonth() + 1) + '月' + date.getDate() + '日 · '
          + ZH_WEEKDAYS[date.getDay()];
      }
      return EN_MONTHS[date.getMonth()] + ' ' + date.getDate() + ', ' + date.getFullYear() + ' · '
        + EN_WEEKDAYS[date.getDay()];
    }

    function formatClock(date) {
      return pad2(date.getHours()) + ':' + pad2(date.getMinutes()) + ':' + pad2(date.getSeconds());
    }

    function formatAmount(value, lang) {
      const formatter = new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return formatter.format(value);
    }

    function formatNumber(value) {
      return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value);
    }

    function formatDuration(seconds, lang) {
      const whole = Math.max(0, Math.floor(seconds));
      const hours = Math.floor(whole / 3600);
      const minutes = Math.floor((whole % 3600) / 60);
      if (lang === 'zh') {
        if (whole < 60) return '不到 1 分钟';
        if (hours > 0) return hours + ' 小时 ' + minutes + ' 分';
        return minutes + ' 分钟';
      }
      if (whole < 60) return '< 1 min';
      if (hours > 0) return hours + 'h ' + minutes + 'm';
      return minutes + ' min';
    }

    function holidayName(holiday, lang) {
      return holiday.name[lang] || holiday.name.zh;
    }

    const CSS = `
      .ssgl-root {
        position: absolute;
        top: calc(var(--dsh-frame-top-clearance, 0px) + 88px);
        right: 16px;
        z-index: 2;
        width: 348px;
        max-width: calc(100vw - 24px);
        color: var(--dsw-alias-label-primary);
        font-family: inherit;
        font-size: 13px;
        line-height: 1.4;
        text-align: left;
        pointer-events: auto;
      }
      .ssgl-root *, .ssgl-root *::before, .ssgl-root *::after { box-sizing: border-box; }
      .ssgl-root--pill { width: auto; }
      .ssgl-card, .ssgl-settings {
        background: var(--dsw-alias-bg-layer-1);
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 18px;
        box-shadow: 0 14px 38px var(--dsw-alias-bg-mask-2);
      }
      .ssgl-card { padding: 14px 15px 12px; animation: ssgl-rise .18s ease-out; }
      .ssgl-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; min-width: 0; }
      .ssgl-title { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 13.5px; font-weight: 650; letter-spacing: .01em; }
      .ssgl-title-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ssgl-head-spacer { flex: 1; }
      .ssgl-coin { display: block; flex: none; }
      .ssgl-iconbtn {
        appearance: none; border: 0; background: transparent; color: var(--dsw-alias-label-secondary);
        width: 28px; height: 28px; padding: 0; border-radius: 8px; display: grid; place-items: center;
        cursor: pointer; flex: none; font: inherit; transition: background .15s ease, color .15s ease;
      }
      .ssgl-iconbtn:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); color: var(--dsw-alias-label-primary); }
      .ssgl-iconbtn:focus-visible, .ssgl-pill:focus-visible, .ssgl-seg-btn:focus-visible, .ssgl-btn:focus-visible {
        outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px;
      }
      .ssgl-hero {
        position: relative; overflow: hidden; border-radius: 16px; padding: 12px 13px 10px;
        border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 22%, var(--dsw-alias-border-l1));
        background:
          radial-gradient(130% 160% at 100% 0%, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 25%, transparent) 0%, transparent 58%),
          linear-gradient(135deg, color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--dsw-alias-state-done-primary) 7%, var(--dsw-alias-bg-layer-1)));
      }
      .ssgl-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 20px; }
      .ssgl-eyebrow { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; letter-spacing: .01em; }
      .ssgl-chip {
        display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 999px;
        background: color-mix(in srgb, var(--ssgl-accent) 15%, transparent);
        color: var(--dsw-alias-label-primary); font-size: 11px; font-weight: 600; line-height: 1.25; white-space: nowrap;
      }
      .ssgl-chip-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--ssgl-accent); flex: none; }
      .ssgl-root[data-phase="before"] .ssgl-chip { --ssgl-accent: var(--dsw-alias-state-business-primary); }
      .ssgl-root[data-phase="working"] .ssgl-chip { --ssgl-accent: var(--dsw-alias-state-success-primary); }
      .ssgl-root[data-phase="lunch"] .ssgl-chip { --ssgl-accent: var(--dsw-alias-state-warn-primary); }
      .ssgl-root[data-phase="after"] .ssgl-chip { --ssgl-accent: var(--dsw-alias-state-done-primary); }
      .ssgl-root[data-phase="rest"] .ssgl-chip { --ssgl-accent: var(--dsw-alias-state-success-primary); }
      .ssgl-root[data-phase="holiday"] .ssgl-chip { --ssgl-accent: var(--dsw-alias-state-done-primary); }
      .ssgl-amount {
        display: flex; align-items: baseline; gap: 5px; margin-top: 2px; white-space: nowrap;
        font-variant-numeric: tabular-nums; line-height: 1.12; letter-spacing: -.03em;
      }
      .ssgl-currency { color: var(--dsw-alias-state-business-primary); font-size: 20px; font-weight: 700; align-self: flex-start; margin-top: 7px; }
      .ssgl-number {
        display: inline-block; font-size: 40px; font-weight: 800;
        color: var(--dsw-alias-state-business-primary);
        background: linear-gradient(100deg, var(--dsw-alias-state-business-primary) 5%, var(--dsw-alias-state-done-primary) 94%);
        -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
      }
      .ssgl-progress {
        height: 6px; margin-top: 8px; border-radius: 999px; overflow: hidden;
        background: color-mix(in srgb, var(--dsw-alias-label-primary) 11%, transparent);
      }
      .ssgl-progress-fill {
        height: 100%; border-radius: inherit; min-width: 0;
        background: linear-gradient(90deg, var(--dsw-alias-state-warn-primary), var(--dsw-alias-state-success-primary));
        transition: width .1s linear;
      }
      .ssgl-meta-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        margin-top: 7px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.35;
        font-variant-numeric: tabular-nums; white-space: nowrap;
      }
      .ssgl-daily { color: var(--dsw-alias-label-primary); font-weight: 650; overflow: hidden; text-overflow: ellipsis; }
      .ssgl-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; margin-top: 10px; }
      .ssgl-stat {
        min-width: 0; border-radius: 13px; padding: 9px 10px 8px;
        border: 1px solid color-mix(in srgb, var(--ssgl-accent) 21%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, var(--ssgl-accent) 7%, var(--dsw-alias-bg-layer-1));
      }
      .ssgl-stat--time { --ssgl-accent: var(--dsw-alias-state-success-primary); }
      .ssgl-stat--holiday { --ssgl-accent: var(--dsw-alias-state-done-primary); }
      .ssgl-stat-label {
        display: flex; align-items: center; gap: 4px; min-width: 0;
        color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 600; line-height: 1.3; white-space: nowrap;
      }
      .ssgl-stat-label svg { flex: none; color: var(--ssgl-accent); }
      .ssgl-stat-value {
        margin-top: 3px; color: var(--dsw-alias-label-primary); font-size: 18px; font-weight: 700;
        line-height: 1.22; letter-spacing: -.01em; font-variant-numeric: tabular-nums;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .ssgl-stat-sub {
        margin-top: 2px; color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.35;
        min-height: 15px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
      }
      .ssgl-footer {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        margin-top: 9px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.35; white-space: nowrap;
      }
      .ssgl-date { display: inline-flex; align-items: center; gap: 5px; min-width: 0; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
      .ssgl-date svg { flex: none; color: var(--dsw-alias-state-business-primary); }
      .ssgl-live { display: inline-flex; align-items: center; gap: 5px; flex: none; font-variant-numeric: tabular-nums; }
      .ssgl-livedot {
        width: 6px; height: 6px; border-radius: 50%; flex: none;
        background: var(--dsw-alias-state-success-primary);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary) 18%, transparent);
        animation: ssgl-pulse 1.6s ease-in-out infinite;
      }
      .ssgl-clock { color: var(--dsw-alias-label-primary); font-weight: 600; }
      .ssgl-warning {
        margin-top: 8px; padding: 6px 8px; border-radius: 9px;
        border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, var(--dsw-alias-bg-layer-1));
        color: var(--dsw-alias-label-primary); font-size: 11px; line-height: 1.45;
      }
      .ssgl-pill {
        display: flex; align-items: center; gap: 7px; width: fit-content; max-width: 100%;
        appearance: none; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px;
        padding: 7px 12px 7px 9px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
        box-shadow: 0 8px 24px var(--dsw-alias-bg-mask-2); cursor: pointer; font: inherit;
        font-size: 12px; font-weight: 600; white-space: nowrap; transition: transform .15s ease, box-shadow .15s ease;
      }
      .ssgl-pill:hover { transform: translateY(-1px); box-shadow: 0 11px 28px var(--dsw-alias-bg-mask-2); }
      .ssgl-pill-label { color: var(--dsw-alias-label-secondary); }
      .ssgl-pill-value {
        font-size: 19px; font-weight: 800; letter-spacing: -.02em; font-variant-numeric: tabular-nums;
        color: var(--dsw-alias-state-business-primary);
      }
      .ssgl-settings {
        padding: 14px 15px 14px; max-height: calc(100vh - var(--dsh-frame-top-clearance, 0px) - 108px);
        overflow-y: auto; overscroll-behavior: contain; animation: ssgl-rise .18s ease-out;
      }
      .ssgl-settings-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
      .ssgl-settings-title { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 700; }
      .ssgl-form { display: grid; gap: 12px; }
      .ssgl-field { display: grid; gap: 5px; min-width: 0; }
      .ssgl-field-label { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; line-height: 1.35; }
      .ssgl-sub-label { color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-weight: 500; line-height: 1.3; }
      .ssgl-subfield { display: grid; gap: 4px; min-width: 0; }
      .ssgl-input-wrap {
        display: flex; align-items: center; gap: 6px; min-width: 0; padding: 0 10px;
        border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px;
        background: var(--dsw-alias-bg-base); transition: border-color .15s ease, box-shadow .15s ease;
      }
      .ssgl-input-wrap:focus-within {
        border-color: var(--dsw-alias-state-business-primary);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent);
      }
      .ssgl-time-wrap { padding: 0 8px; }
      .ssgl-input-prefix { color: var(--dsw-alias-label-tertiary); font-size: 12px; flex: none; }
      .ssgl-salary-wrap { padding-right: 4px; }
      .ssgl-eye-btn {
        appearance: none; border: 0; background: transparent; flex: none;
        width: 26px; height: 26px; padding: 0; border-radius: 7px;
        display: grid; place-items: center; cursor: pointer;
        color: var(--dsw-alias-label-secondary);
        transition: background .15s ease, color .15s ease;
      }
      .ssgl-eye-btn:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); color: var(--dsw-alias-label-primary); }
      .ssgl-eye-btn:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 1px; }
      .ssgl-input {
        width: 100%; min-width: 0; border: 0; outline: 0; padding: 8px 0; background: transparent;
        color: var(--dsw-alias-label-primary); font: inherit; font-size: 14px; font-weight: 600;
        line-height: 1.35; font-variant-numeric: tabular-nums; appearance: textfield; -webkit-appearance: none;
      }
      .ssgl-input::placeholder { color: var(--dsw-alias-label-secondary); font-weight: 400; opacity: 1; }
      .ssgl-input[type="number"]::-webkit-inner-spin-button,
      .ssgl-input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
      .ssgl-input[type="time"] { padding: 7px 0; font-size: 13px; }
      .ssgl-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; }
      .ssgl-seg {
        display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 3px;
        padding: 3px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 11px;
        background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--dsw-alias-bg-layer-1));
      }
      .ssgl-seg-btn {
        appearance: none; border: 0; border-radius: 8px; padding: 6px 4px; background: transparent;
        color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; font-weight: 600;
        line-height: 1.3; white-space: nowrap; cursor: pointer; transition: background .15s ease, color .15s ease;
      }
      .ssgl-seg-btn:hover { color: var(--dsw-alias-label-primary); }
      .ssgl-seg-btn[aria-pressed="true"] {
        background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground);
        box-shadow: 0 1px 3px var(--dsw-alias-bg-mask-2);
      }
      .ssgl-seg-btn[aria-pressed="true"]:hover { color: var(--dsw-alias-label-primary-foreground); }
      .ssgl-week-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 2px; }
      .ssgl-inline-label { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 500; }
      .ssgl-week-row .ssgl-seg { width: 132px; }
      .ssgl-hint { color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .ssgl-check {
        display: flex; align-items: center; gap: 8px; padding: 1px 0;
        color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; cursor: pointer;
      }
      .ssgl-check input { width: 16px; height: 16px; margin: 0; accent-color: var(--dsw-alias-state-business-primary); }
      .ssgl-alert { color: var(--dsw-alias-state-error-primary); font-size: 11.5px; line-height: 1.45; }
      .ssgl-note { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.55; }
      .ssgl-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 2px; }
      .ssgl-btn {
        appearance: none; border: 1px solid transparent; border-radius: 10px; padding: 7px 12px;
        font: inherit; font-size: 12px; font-weight: 600; line-height: 1.35; cursor: pointer;
        transition: background .15s ease, border-color .15s ease, transform .1s ease;
      }
      .ssgl-btn:active { transform: translateY(1px); }
      .ssgl-btn--ghost { background: transparent; border-color: var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
      .ssgl-btn--ghost:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent); color: var(--dsw-alias-label-primary); }
      .ssgl-btn--primary { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
      .ssgl-btn--primary:hover { background: var(--dsw-alias-button-primary-hover); }
      @keyframes ssgl-rise { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes ssgl-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
      @media (max-width: 480px) {
        .ssgl-root { right: 12px; top: calc(var(--dsh-frame-top-clearance, 0px) + 82px); width: calc(100vw - 24px); }
        .ssgl-root--pill { width: auto; }
        .ssgl-settings { max-height: calc(100vh - var(--dsh-frame-top-clearance, 0px) - 98px); }
      }
      @media (prefers-reduced-motion: reduce) {
        .ssgl-root *, .ssgl-root *::before, .ssgl-root *::after,
        .ssgl-popover, .ssgl-popover *, .ssgl-popover *::before, .ssgl-popover *::after {
          animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important;
        }
      }
      @media (forced-colors: active) {
        .ssgl-number { background: none; -webkit-text-fill-color: currentColor; }
        .ssgl-livedot { box-shadow: none; }
      }

      /* Composer-dock bar and settings dropdown card. The bar lives in the flow below the
         composer and shrinks/wraps with the available dock width instead of covering it. */
      .ssgl-root {
        position: static;
        top: auto;
        right: auto;
        z-index: auto;
        flex: 0 1 424px;
        width: 424px;
        max-width: 100%;
        min-width: 0;
      }
      .ssgl-bar {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
        padding: 7px 9px 10px 10px;
        overflow: hidden;
        border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 20%, var(--dsw-alias-border-l2));
        border-radius: 16px;
        background:
          radial-gradient(130% 170% at 100% 0%, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 14%, transparent) 0%, transparent 62%),
          linear-gradient(135deg, color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, var(--dsw-alias-bg-layer-1)), color-mix(in srgb, var(--dsw-alias-state-business-primary) 6%, var(--dsw-alias-bg-layer-1)) 55%, color-mix(in srgb, var(--dsw-alias-state-done-primary) 7%, var(--dsw-alias-bg-layer-1)));
        box-shadow: 0 7px 22px var(--dsw-alias-bg-mask-2);
      }
      .ssgl-bar-top { display: flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap; }
      .ssgl-money-block { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
      .ssgl-money-label {
        display: flex; align-items: center; gap: 4px; min-width: 0; white-space: nowrap;
        color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 600; line-height: 1.3;
      }
      .ssgl-status-dot {
        width: 5px; height: 5px; border-radius: 50%; flex: none;
        background: var(--ssgl-status-color, var(--dsw-alias-state-success-primary));
      }
      .ssgl-root[data-phase="before"] .ssgl-status-dot { --ssgl-status-color: var(--dsw-alias-state-business-primary); }
      .ssgl-root[data-phase="working"] .ssgl-status-dot { --ssgl-status-color: var(--dsw-alias-state-success-primary); animation: ssgl-pulse 1.6s ease-in-out infinite; }
      .ssgl-root[data-phase="lunch"] .ssgl-status-dot { --ssgl-status-color: var(--dsw-alias-state-warn-primary); }
      .ssgl-root[data-phase="after"] .ssgl-status-dot { --ssgl-status-color: var(--dsw-alias-state-done-primary); }
      .ssgl-root[data-phase="rest"] .ssgl-status-dot { --ssgl-status-color: var(--dsw-alias-state-success-primary); }
      .ssgl-root[data-phase="holiday"] .ssgl-status-dot { --ssgl-status-color: var(--dsw-alias-state-done-primary); }
      .ssgl-money-value { display: flex; align-items: baseline; gap: 2px; font-variant-numeric: tabular-nums; line-height: 1.08; white-space: nowrap; }
      .ssgl-money-currency { color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 700; line-height: 1; }
      .ssgl-bar .ssgl-number { font-size: 25px; line-height: 1.08; letter-spacing: -.03em; }
      .ssgl-bar-spacer { flex: 1; min-width: 4px; }
      .ssgl-bar .ssgl-iconbtn { width: 26px; height: 26px; }
      .ssgl-facts {
        display: flex; align-items: center; flex-wrap: wrap; gap: 3px 12px; min-width: 0;
        color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45;
        font-variant-numeric: tabular-nums;
      }
      .ssgl-fact { display: inline-flex; align-items: center; gap: 4px; min-width: 0; white-space: nowrap; }
      .ssgl-fact svg { flex: none; }
      .ssgl-fact--time svg { color: var(--dsw-alias-state-success-primary); }
      .ssgl-fact--holiday svg { color: var(--dsw-alias-state-done-primary); }
      .ssgl-fact--date svg { color: var(--dsw-alias-state-business-primary); }
      .ssgl-progress-line {
        position: absolute; left: 10px; right: 10px; bottom: 0; height: 3px; border-radius: 3px 3px 0 0;
        overflow: hidden; background: color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
      }
      .ssgl-progress-line-fill {
        height: 100%; border-radius: inherit;
        background: linear-gradient(90deg, var(--dsw-alias-state-warn-primary), var(--dsw-alias-state-success-primary));
        transition: width .1s linear;
      }
      .ssgl-bar-notice {
        margin-top: 4px; padding: 0 4px; color: var(--dsw-alias-label-secondary);
        font-size: 10.5px; line-height: 1.45; text-align: center;
      }
      /* Settings opens as a dropdown card anchored below its tune button. */
      @keyframes ssgl-drop {
        from { opacity: 0; transform: translateY(-6px) scale(.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .ssgl-popover {
        position: fixed; z-index: 60; box-sizing: border-box;
        width: min(384px, calc(100vw - 24px)); max-width: calc(100vw - 24px);
        color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1);
        border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px;
        box-shadow: 0 16px 44px var(--dsw-alias-bg-mask-1), 0 2px 10px var(--dsw-alias-bg-mask-2);
        font-family: inherit; font-size: 13px; line-height: 1.4; text-align: left;
        overflow: visible; pointer-events: auto;
        transform-origin: top right; animation: ssgl-drop .16s ease-out;
      }
      .ssgl-popover::before {
        content: ''; position: absolute; z-index: 2; top: -6px;
        left: calc(var(--ssgl-arrow-left, 24px) - 6px);
        width: 11px; height: 11px; box-sizing: border-box;
        background: var(--dsw-alias-bg-layer-1);
        border-left: 1px solid var(--dsw-alias-border-l2);
        border-top: 1px solid var(--dsw-alias-border-l2);
        border-top-left-radius: 2px; transform: rotate(45deg);
      }
      .ssgl-popover-inner {
        max-height: inherit; overflow-y: auto; overscroll-behavior: contain; padding: 16px; border-radius: inherit;
      }
      .ssgl-popover *, .ssgl-popover *::before, .ssgl-popover *::after { box-sizing: border-box; }
      .ssgl-popover .ssgl-form { gap: 12px; }
      .ssgl-popover .ssgl-btn--primary { padding: 8px 14px; }
      .ssgl-popover .ssgl-warning { margin-bottom: 10px; }

      /* Windows desktop: stay entirely inside the 40px caption strip, between the
         built-in 应用/编辑 menu and the native window controls. Never below it. */
      .ssgl-top { display: none; }
      html[data-windows-titlebar] .ssgl-dock { display: none; }
      html[data-windows-titlebar] .ssgl-top {
        display: flex;
        position: absolute;
        top: 4px;
        left: calc(var(--dsh-windows-menu-start, 48px) + 228px);
        right: 150px;
        width: auto;
        max-width: none;
        height: 32px;
        flex: none;
        align-items: flex-start;
        justify-content: flex-start;
        /* This box spans the whole gap between the menu and the window
           controls, so it must NOT claim a no-drag region: that would make
           the blank titlebar area to the right of the content undraggable.
           Stay pointer-events:none and let the blank area fall through to
           DSH's titlebar drag layer. Only the content row below opts out
           with no-drag to keep its buttons and tooltips clickable. */
        pointer-events: none;
        container-type: inline-size;
      }
      .ssgl-topbar {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        gap: 3px;
        width: auto;
        max-width: 100%;
        height: 32px;
        min-width: 0;
        margin: 0;
        padding: 0 4px;
        overflow: hidden;
        appearance: none;
        -webkit-appearance: none;
        border: 0;
        border-radius: 9px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font-family: inherit;
        font-size: 13px;
        line-height: 1.2;
        text-align: left;
        cursor: pointer;
        pointer-events: auto;
        -webkit-app-region: no-drag;
        transition: background .15s ease;
      }
      .ssgl-topbar:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent); }
      .ssgl-topbar:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: -1px; }
      .ssgl-sr-only {
        position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
        overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
      }
      .ssgl-top-moneygroup { display: inline-flex; align-items: center; gap: 5px; min-width: 0; white-space: nowrap; flex: none; }
      .ssgl-top-label { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 600; white-space: nowrap; }
      /* 金额紧贴左侧标签；数字本身固定占位，位数变化时后面的信息不会被推动。 */
      .ssgl-top-money {
        display: inline-flex;
        align-items: baseline;
        gap: 2px;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        white-space: nowrap;
      }
      .ssgl-top-money .ssgl-money-currency { font-size: 11px; }
      .ssgl-top-number {
        display: inline-block;
        font-size: 21px;
        line-height: 1;
        letter-spacing: -.03em;
        /* 等宽数字 + 固定占位：紧贴标签，且数值变化时后面的内容不跳动 */
        font-variant-numeric: tabular-nums;
        min-width: 6ch;
        text-align: left;
      }
      .ssgl-top-facts {
        display: flex; align-items: center; gap: 10px; min-width: 0; flex: 0 1 auto;
        white-space: nowrap; overflow: hidden; color: var(--dsw-alias-label-secondary);
        font-size: 11.5px; line-height: 1.4; font-variant-numeric: tabular-nums;
      }
      .ssgl-top-fact { display: inline-flex; align-items: center; gap: 4px; flex: none; white-space: nowrap; }
      .ssgl-top-fact svg { flex: none; }
      /* 倒计时文字宽度会随分钟变化，预留少量占位避免推动假期/日期 */
      .ssgl-top-fact.ssgl-fact--time { min-width: 72px; }
      .ssgl-top-fact.ssgl-fact--time svg { color: var(--dsw-alias-state-success-primary); }
      .ssgl-top-fact.ssgl-fact--holiday svg { color: var(--dsw-alias-state-done-primary); }
      .ssgl-top-fact.ssgl-fact--date svg { color: var(--dsw-alias-state-business-primary); }
      .ssgl-top .ssgl-progress-line { display: none; }
      @container (max-width: 600px) { .ssgl-top-label { display: none; } }
      @container (max-width: 520px) { .ssgl-top-date { display: none; } }
      @container (max-width: 410px) { .ssgl-top-fact.ssgl-fact--time { display: none; } }
      @container (max-width: 300px) { .ssgl-top-fact.ssgl-fact--holiday { display: none; } }
      @container (max-width: 220px) { .ssgl-topbar .ssgl-coin { display: none; } }
      @container (max-width: 170px) { .ssgl-topbar { display: none; } }
    `;

    function Glyph(props) {
      const size = props.size || 16;
      const sw = props.sw || 1.8;
      const common = {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: sw,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      };
      if (props.name === 'tune') {
        return h('svg', common,
          h('path', { d: 'M4 6h3.8M11.2 6H20M4 12h9.8M17.2 12H20M4 18h1.8M9.2 18H20' }),
          h('circle', { cx: 9.5, cy: 6, r: 1.7 }),
          h('circle', { cx: 15.5, cy: 12, r: 1.7 }),
          h('circle', { cx: 7.5, cy: 18, r: 1.7 })
        );
      }
      if (props.name === 'clock') {
        return h('svg', common,
          h('circle', { cx: 12, cy: 12, r: 8.5 }),
          h('path', { d: 'M12 7.2v5.1l3.3 1.9' })
        );
      }
      if (props.name === 'gift') {
        return h('svg', common,
          h('rect', { x: 4.5, y: 10.5, width: 15, height: 9, rx: 1.8 }),
          h('path', { d: 'M4 7.2h16v3.3H4zM12 7.2v12.3M12 7.1C10.7 4.5 6.9 4.1 6.9 6.1c0 1.1 1.4 1 5.1 1ZM12 7.1c1.3-2.6 5.1-3 5.1-1 0 1.1-1.4 1-5.1 1Z' })
        );
      }
      if (props.name === 'calendar') {
        return h('svg', common,
          h('rect', { x: 3.5, y: 5.5, width: 17, height: 14.5, rx: 2.5 }),
          h('path', { d: 'M8 3.5v4M16 3.5v4M3.5 10h17' })
        );
      }
      if (props.name === 'chevron-up') {
        return h('svg', common, h('path', { d: 'M6 15l6-6 6 6' }));
      }
      if (props.name === 'chevron-down') {
        return h('svg', common, h('path', { d: 'M6 9l6 6 6-6' }));
      }
      if (props.name === 'x') {
        return h('svg', common, h('path', { d: 'M6 6l12 12M18 6 6 18' }));
      }
      if (props.name === 'eye') {
        return h('svg', common,
          h('path', { d: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z' }),
          h('circle', { cx: 12, cy: 12, r: 3 })
        );
      }
      if (props.name === 'eye-off') {
        return h('svg', common,
          h('path', { d: 'M4 4l16 16M9.9 5.8A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.4 17.4 0 0 1-3.2 4M6.6 7.2A17 17 0 0 0 2.5 12S6 18.5 12 18.5a9.7 9.7 0 0 0 3.1-.5' }),
          h('path', { d: 'M9.9 9.9a3 3 0 0 0 4.2 4.2' })
        );
      }
      return null;
    }

    function Coin(props) {
      const size = props.size || 26;
      return h('svg', {
        className: 'ssgl-coin',
        width: size,
        height: size,
        viewBox: '0 0 36 36',
        'aria-hidden': 'true',
        focusable: 'false',
      },
        h('circle', { cx: 17, cy: 19, r: 11.2, fill: '#F5A623', stroke: '#D88412', strokeWidth: 1.3 }),
        h('path', {
          d: 'M12.9 12.4 17 17.7l4.1-5.3M17 17.7v8M13.4 19.8h7.2M13.4 22.6h7.2',
          fill: 'none', stroke: '#FFF9E8', strokeWidth: 2.25, strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
        h('path', { d: 'm28.6 4.8 1 3.1 3.1 1-3.1 1-1 3.1-1-3.1-3.1-1 3.1-1Z', fill: '#3FBF88' }),
        h('circle', { cx: 30.1, cy: 17.3, r: 1.45, fill: '#7C5CFA' })
      );
    }

    const PHASE_STATUS = {
      before: 'status.before',
      working: 'status.working',
      lunch: 'status.lunch',
      after: 'status.after',
      rest: 'status.rest',
      holiday: 'status.holiday',
    };
    const MODE_LABELS = {
      double: 'settings.mode.double',
      single: 'settings.mode.single',
      alternating: 'settings.mode.alternating',
    };

    function formatDateShort(date, lang) {
      if (lang === 'zh') {
        return (date.getMonth() + 1) + '月' + date.getDate() + '日 · ' + ZH_WEEKDAYS[date.getDay()];
      }
      return EN_MONTHS[date.getMonth()] + ' ' + date.getDate() + ' · ' + EN_WEEKDAYS[date.getDay()];
    }

    function CheerWidget(props) {
      const locale = props.locale;
      const t = props.t;
      const placement = props.placement === 'dock' ? 'dock' : 'top';
      const [now, setNow] = React.useState(function () { return new Date(); });
      const [settings, setSettings] = React.useState(function () { return loadSettings(new Date()); });
      const [view, setView] = React.useState('card');
      const [draft, setDraft] = React.useState(null);
      const [errorKey, setErrorKey] = React.useState(null);
      const [persistWarning, setPersistWarning] = React.useState(false);
      const [amountsHidden, setAmountsHidden] = React.useState(function () { return readStorage(AMOUNT_VISIBLE_KEY) === '0'; });
      const [popoverPos, setPopoverPos] = React.useState(null);
      const [, bumpLocale] = React.useState(0);
      const salaryRef = React.useRef(null);
      const workStartRef = React.useRef(null);
      const workEndRef = React.useRef(null);
      const lunchStartRef = React.useRef(null);
      const lunchEndRef = React.useRef(null);
      const settingsBtnRef = React.useRef(null);
      const panelRef = React.useRef(null);
      const restoreFocus = React.useRef(false);

      const snapshot = locale.getSnapshot ? locale.getSnapshot() : locale.getLocale();
      const activeLocale = snapshot && typeof snapshot.active === 'string' ? snapshot.active : 'zh';
      const lang = activeLocale.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
      const day = computeDay(now, settings);
      const next = nextHoliday(now);

      React.useEffect(function () {
        return locale.subscribe(function () {
          bumpLocale(function (value) { return value + 1; });
        });
      }, [locale]);

      React.useEffect(function () {
        if (view === 'settings') return undefined;
        const tick = function () { setNow(new Date()); };
        tick();
        const id = window.setInterval(tick, 1000);
        return function () { window.clearInterval(id); };
      }, [view]);

      React.useEffect(function () {
        if (view !== 'settings') return undefined;
        const position = function () {
          const trigger = settingsBtnRef.current;
          if (trigger === null) return;
          const rect = trigger.getBoundingClientRect();
          const viewportWidth = window.innerWidth;
          const viewportHeight = window.innerHeight;
          const width = Math.max(0, Math.min(384, viewportWidth - 24));
          let left = Math.round(rect.right - width);
          left = Math.max(12, Math.min(left, viewportWidth - width - 12));
          const top = Math.round(rect.bottom + 8);
          const maxHeight = Math.max(120, viewportHeight - top - 12);
          const arrowLeft = Math.max(18, Math.min(width - 18, Math.round(rect.left + rect.width / 2 - left)));
          setPopoverPos({ left: left, top: top, width: width, maxHeight: maxHeight, arrowLeft: arrowLeft });
        };
        position();
        window.addEventListener('resize', position);
        return function () { window.removeEventListener('resize', position); };
      }, [view]);

      React.useEffect(function () {
        if (view !== 'settings') return undefined;
        const id = window.setTimeout(function () {
          if (salaryRef.current !== null) salaryRef.current.focus();
        }, 30);
        return function () { window.clearTimeout(id); };
      }, [view]);

      React.useEffect(function () {
        if (view !== 'settings') return undefined;
        function onPointerDown(event) {
          const panel = panelRef.current;
          const trigger = settingsBtnRef.current;
          if (panel !== null && panel.contains(event.target)) return;
          if (trigger !== null && trigger.contains(event.target)) return;
          closeSettings(false);
        }
        function onKeyDown(event) {
          if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) return;
          event.preventDefault();
          event.stopPropagation();
          closeSettings();
        }
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        return function () {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
        };
      }, [view]);

      React.useEffect(function () {
        if (view === 'card' && restoreFocus.current) {
          restoreFocus.current = false;
          if (settingsBtnRef.current !== null) settingsBtnRef.current.focus();
        }
      }, [view]);

      function updateDraft(field, value) {
        setDraft(function (current) {
          if (current === null) return current;
          const changed = Object.assign({}, current);
          changed[field] = value;
          return changed;
        });
        if (errorKey !== null) setErrorKey(null);
      }

      function openSettings() {
        setDraft({
          salaryText: String(settings.salary),
          weekendMode: settings.weekendMode,
          alternatingAnchorWeek: settings.alternatingAnchorWeek,
          alternatingAnchorKind: settings.alternatingAnchorKind,
          workStart: settings.workStart,
          workEnd: settings.workEnd,
          lunchEnabled: settings.lunchEnabled,
          lunchStart: settings.lunchStart,
          lunchEnd: settings.lunchEnd,
        });
        setErrorKey(null);
        setNow(new Date());
        setView('settings');
      }

      function closeSettings(shouldRestoreFocus) {
        restoreFocus.current = shouldRestoreFocus !== false;
        setDraft(null);
        setErrorKey(null);
        setPopoverPos(null);
        setView('card');
        setNow(new Date());
      }

      function toggleSettings() {
        if (view === 'settings') closeSettings();
        else openSettings();
      }

      function chooseMode(mode) {
        setDraft(function (current) {
          if (current === null) return current;
          const changed = Object.assign({}, current, { weekendMode: mode });
          if (mode === 'alternating' && current.weekendMode !== 'alternating') {
            changed.alternatingAnchorWeek = mondayKey(new Date());
            changed.alternatingAnchorKind = 'double';
          }
          return changed;
        });
        if (errorKey !== null) setErrorKey(null);
      }

      function chooseAlternatingWeek(kind) {
        setDraft(function (current) {
          if (current === null) return current;
          return Object.assign({}, current, {
            alternatingAnchorWeek: mondayKey(new Date()),
            alternatingAnchorKind: kind,
          });
        });
        if (errorKey !== null) setErrorKey(null);
      }

      function saveSettings() {
        if (draft === null) return;
        const salaryText = String(draft.salaryText).trim();
        const candidate = {
          salary: salaryText === '' ? NaN : Number(salaryText),
          weekendMode: draft.weekendMode,
          alternatingAnchorWeek: draft.alternatingAnchorWeek || mondayKey(new Date()),
          alternatingAnchorKind: draft.alternatingAnchorKind,
          workStart: draft.workStart,
          workEnd: draft.workEnd,
          lunchEnabled: Boolean(draft.lunchEnabled),
          lunchStart: draft.lunchStart,
          lunchEnd: draft.lunchEnd,
        };
        const error = validateSettings(candidate);
        if (error !== null) {
          setErrorKey(error);
          let target = null;
          if (error === 'settings.error.salary') target = salaryRef.current;
          else if (error === 'settings.error.time') {
            if (parseTimeToSeconds(draft.workStart) === null) target = workStartRef.current;
            else if (parseTimeToSeconds(draft.workEnd) === null) target = workEndRef.current;
            else if (draft.lunchEnabled && parseTimeToSeconds(draft.lunchStart) === null) target = lunchStartRef.current;
            else if (draft.lunchEnabled && parseTimeToSeconds(draft.lunchEnd) === null) target = lunchEndRef.current;
          } else if (error === 'settings.error.workOrder') target = workEndRef.current;
          else if (error === 'settings.error.lunchOrder') target = lunchEndRef.current;
          else if (error === 'settings.error.lunchRange' || error === 'settings.error.lunchTooLong') target = lunchStartRef.current;
          if (target !== null) target.focus();
          return;
        }
        const stored = writeStorage(STORAGE_KEY, JSON.stringify(candidate));
        setSettings(candidate);
        setPersistWarning(!stored);
        setNow(new Date());
        if (!stored) {
          setErrorKey('settings.error.storage');
          return;
        }
        setErrorKey(null);
        setDraft(null);
        setPopoverPos(null);
        restoreFocus.current = true;
        setView('card');
      }

      const money = formatAmount(day.amount, lang);
      const percent = Math.max(0, Math.min(100, day.progress * 100));
      const percentText = percent.toFixed(1);
      const statusKey = PHASE_STATUS[day.phase] || 'status.rest';
      const calendarStale = now.getFullYear() > 2027;
      const displayDate = formatDateShort(now, lang);
      const fullDate = formatDate(now, lang);
      const clock = formatClock(now);

      let offFact = t('fact.offRest');
      if (day.isWorkday) {
        offFact = day.phase === 'after' || day.secondsToOff === null
          ? t('fact.offDone')
          : t('fact.offCountdown', { duration: formatDuration(day.secondsToOff, lang) });
      } else if (day.phase === 'holiday') {
        offFact = t('fact.offHoliday');
      }

      let holidayFact = t('fact.holidayNone');
      let holidayTitle = t('stat.holidayLabel') + ' · ' + t('fact.holidayNone');
      if (next !== null) {
        const name = holidayName(next.holiday, lang);
        holidayFact = next.state === 'current'
          ? t('fact.holidayCurrent', { name: name, days: next.days })
          : t('fact.holidayUpcoming', { name: name, days: next.days });
        holidayTitle = t('stat.holidayLabel') + ' · ' + name + ' · ' + formatHolidayRange(next.holiday, lang);
      }

      const dailyTooltip = t('basis.tooltip', {
        salary: formatNumber(settings.salary),
        workdays: day.monthWorkdays,
      });
      const progressTooltip = t('progress.label', { pct: percentText });
      const moneyTitle = t(statusKey) + ' · ' + progressTooltip + ' · ' + dailyTooltip;

      function toggleAmountsHidden() {
        const nextHidden = !amountsHidden;
        setAmountsHidden(nextHidden);
        writeStorage(AMOUNT_VISIBLE_KEY, nextHidden ? '0' : '1');
      }
      const settingsTitle = persistWarning
        ? t('action.settings') + ' · ' + t('settings.storageWarning')
        : t('action.settings');
      const calendarNote = calendarStale ? t('calendar.stale') : null;

      let popover = null;
      if (view === 'settings' && draft !== null) {
        const weekIsDouble = isDoubleWeekFor(dateKeyOf(now), draft);
        const invalidFields = [];
        if (errorKey === 'settings.error.salary') invalidFields.push('salary');
        else if (errorKey === 'settings.error.schedule') invalidFields.push('schedule');
        else if (errorKey === 'settings.error.workOrder') invalidFields.push('workStart', 'workEnd');
        else if (errorKey === 'settings.error.lunchOrder' || errorKey === 'settings.error.lunchRange' || errorKey === 'settings.error.lunchTooLong') {
          invalidFields.push('lunchStart', 'lunchEnd');
        } else if (errorKey === 'settings.error.time') {
          if (parseTimeToSeconds(draft.workStart) === null) invalidFields.push('workStart');
          if (parseTimeToSeconds(draft.workEnd) === null) invalidFields.push('workEnd');
          if (draft.lunchEnabled && parseTimeToSeconds(draft.lunchStart) === null) invalidFields.push('lunchStart');
          if (draft.lunchEnabled && parseTimeToSeconds(draft.lunchEnd) === null) invalidFields.push('lunchEnd');
        }
        const fieldInvalid = function (field) { return invalidFields.indexOf(field) !== -1; };
        const invalidAttr = function (field) { return fieldInvalid(field) ? 'true' : undefined; };
        const describedBy = function (field) { return fieldInvalid(field) ? 'ssgl-settings-error' : undefined; };
        const modeButtons = MODES.map(function (mode) {
          return h('button', {
            key: mode,
            type: 'button',
            className: 'ssgl-seg-btn',
            'aria-pressed': draft.weekendMode === mode,
            onClick: function () { chooseMode(mode); },
          }, t(MODE_LABELS[mode]));
        });

        const popoverStyle = popoverPos === null
          ? { visibility: 'hidden' }
          : {
              left: popoverPos.left + 'px',
              top: popoverPos.top + 'px',
              width: popoverPos.width + 'px',
              maxHeight: popoverPos.maxHeight + 'px',
              '--ssgl-arrow-left': popoverPos.arrowLeft + 'px',
            };

        popover = h('div', {
          ref: panelRef,
          className: 'ssgl-popover',
          id: 'ssgl-settings-dialog',
          role: 'dialog',
          'aria-modal': 'false',
          'aria-labelledby': 'ssgl-settings-title',
          style: popoverStyle,
        },
          h('div', { className: 'ssgl-popover-inner' },
            h('div', { className: 'ssgl-settings-head' },
              h('div', { className: 'ssgl-settings-title' },
                h(Coin, { size: 25 }),
                h('span', { id: 'ssgl-settings-title' }, t('settings.title'))
              ),
              h('button', {
                type: 'button',
                className: 'ssgl-iconbtn',
                title: t('action.closeSettings'),
                'aria-label': t('action.closeSettings'),
                onClick: closeSettings,
              }, h(Glyph, { name: 'x', size: 18 }))
            ),
            persistWarning
              ? h('div', { className: 'ssgl-warning', role: 'status' }, t('settings.storageWarning'))
              : null,
            h('form', {
              className: 'ssgl-form',
              noValidate: true,
              onSubmit: function (event) {
                event.preventDefault();
                saveSettings();
              },
            },
              h('label', { className: 'ssgl-field' },
                h('span', { className: 'ssgl-field-label' }, t('settings.salary')),
                h('span', { className: 'ssgl-input-wrap ssgl-salary-wrap' },
                  h('span', { className: 'ssgl-input-prefix', 'aria-hidden': 'true' }, '¥'),
                  h('input', {
                    ref: salaryRef,
                    className: 'ssgl-input',
                    type: amountsHidden ? 'password' : 'text',
                    inputMode: 'decimal',
                    autoComplete: 'off',
                    min: 0,
                    max: 1000000,
                    step: 'any',
                    value: draft.salaryText,
                    placeholder: t('settings.salaryPlaceholder'),
                    'aria-label': t('settings.salary'),
                    'aria-invalid': invalidAttr('salary'),
                    'aria-describedby': describedBy('salary'),
                    onChange: function (event) { updateDraft('salaryText', event.target.value); },
                  }),
                  h('button', {
                    type: 'button',
                    className: 'ssgl-eye-btn',
                    title: amountsHidden ? t('settings.showSalary') : t('settings.hideSalary'),
                    'aria-label': amountsHidden ? t('settings.showSalary') : t('settings.hideSalary'),
                    'aria-pressed': amountsHidden,
                    onClick: toggleAmountsHidden,
                  }, h(Glyph, { name: amountsHidden ? 'eye-off' : 'eye', size: 16 }))
                )
              ),
              h('div', { className: 'ssgl-field' },
                h('span', { className: 'ssgl-field-label' }, t('settings.schedule')),
                h('div', {
                  className: 'ssgl-seg',
                  role: 'group',
                  'aria-label': t('settings.schedule'),
                  'aria-invalid': invalidAttr('schedule'),
                  'aria-describedby': describedBy('schedule'),
                }, modeButtons),
                draft.weekendMode === 'alternating'
                  ? h('div', { className: 'ssgl-week-row' },
                      h('span', { className: 'ssgl-inline-label' }, t('settings.thisWeek')),
                      h('div', { className: 'ssgl-seg', role: 'group', 'aria-label': t('settings.thisWeek') },
                        h('button', {
                          type: 'button',
                          className: 'ssgl-seg-btn',
                          'aria-pressed': weekIsDouble,
                          onClick: function () { chooseAlternatingWeek('double'); },
                        }, t('settings.weekDouble')),
                        h('button', {
                          type: 'button',
                          className: 'ssgl-seg-btn',
                          'aria-pressed': !weekIsDouble,
                          onClick: function () { chooseAlternatingWeek('single'); },
                        }, t('settings.weekSingle'))
                      ),
                      h('span', { className: 'ssgl-hint' }, t('settings.altHint'))
                    )
                  : null
              ),
              h('div', { className: 'ssgl-field' },
                h('span', { className: 'ssgl-field-label' }, t('settings.hours')),
                h('div', { className: 'ssgl-two' },
                  h('label', { className: 'ssgl-subfield' },
                    h('span', { className: 'ssgl-sub-label' }, t('settings.workStart')),
                    h('span', { className: 'ssgl-input-wrap ssgl-time-wrap' },
                      h('input', {
                        ref: workStartRef,
                        className: 'ssgl-input',
                        type: 'time',
                        value: draft.workStart,
                        'aria-label': t('settings.workStart'),
                        'aria-invalid': invalidAttr('workStart'),
                        'aria-describedby': describedBy('workStart'),
                        onChange: function (event) { updateDraft('workStart', event.target.value); },
                      })
                    )
                  ),
                  h('label', { className: 'ssgl-subfield' },
                    h('span', { className: 'ssgl-sub-label' }, t('settings.workEnd')),
                    h('span', { className: 'ssgl-input-wrap ssgl-time-wrap' },
                      h('input', {
                        ref: workEndRef,
                        className: 'ssgl-input',
                        type: 'time',
                        value: draft.workEnd,
                        'aria-label': t('settings.workEnd'),
                        'aria-invalid': invalidAttr('workEnd'),
                        'aria-describedby': describedBy('workEnd'),
                        onChange: function (event) { updateDraft('workEnd', event.target.value); },
                      })
                    )
                  )
                )
              ),
              h('label', { className: 'ssgl-check' },
                h('input', {
                  type: 'checkbox',
                  checked: draft.lunchEnabled,
                  onChange: function (event) { updateDraft('lunchEnabled', event.target.checked); },
                }),
                h('span', null, t('settings.lunchEnabled'))
              ),
              draft.lunchEnabled
                ? h('div', { className: 'ssgl-two' },
                    h('label', { className: 'ssgl-subfield' },
                      h('span', { className: 'ssgl-sub-label' }, t('settings.lunchStart')),
                      h('span', { className: 'ssgl-input-wrap ssgl-time-wrap' },
                        h('input', {
                          ref: lunchStartRef,
                          className: 'ssgl-input',
                          type: 'time',
                          value: draft.lunchStart,
                          'aria-label': t('settings.lunchStart'),
                          'aria-invalid': invalidAttr('lunchStart'),
                          'aria-describedby': describedBy('lunchStart'),
                          onChange: function (event) { updateDraft('lunchStart', event.target.value); },
                        })
                      )
                    ),
                    h('label', { className: 'ssgl-subfield' },
                      h('span', { className: 'ssgl-sub-label' }, t('settings.lunchEnd')),
                      h('span', { className: 'ssgl-input-wrap ssgl-time-wrap' },
                        h('input', {
                          ref: lunchEndRef,
                          className: 'ssgl-input',
                          type: 'time',
                          value: draft.lunchEnd,
                          'aria-label': t('settings.lunchEnd'),
                          'aria-invalid': invalidAttr('lunchEnd'),
                          'aria-describedby': describedBy('lunchEnd'),
                          onChange: function (event) { updateDraft('lunchEnd', event.target.value); },
                        })
                      )
                    )
                  )
                : null,
              errorKey !== null
                ? h('div', { id: 'ssgl-settings-error', className: 'ssgl-alert', role: 'alert' }, t(errorKey))
                : null,
              h('p', { className: 'ssgl-note' }, t('settings.note')),
              h('div', { className: 'ssgl-actions' },
                h('button', {
                  type: 'button',
                  className: 'ssgl-btn ssgl-btn--ghost',
                  onClick: closeSettings,
                }, t('action.cancel')),
                h('button', {
                  type: 'submit',
                  className: 'ssgl-btn ssgl-btn--primary',
                }, t('action.save'))
              )
            )
          )
        );
      }

      const dockSettingsButton = h('button', {
        ref: settingsBtnRef,
        type: 'button',
        className: 'ssgl-iconbtn',
        'aria-haspopup': 'dialog',
        'aria-expanded': view === 'settings',
        'aria-controls': 'ssgl-settings-dialog',
        title: view === 'settings' ? t('action.closeSettings') : settingsTitle,
        'aria-label': view === 'settings' ? t('action.closeSettings') : t('action.openSettings'),
        onClick: toggleSettings,
      }, h(Glyph, { name: 'tune', size: 18 }));
      const progressBar = h('div', {
        className: 'ssgl-progress-line',
        role: 'progressbar',
        'aria-label': t('progress.a11y'),
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': Number(percentText),
      },
        h('div', { className: 'ssgl-progress-line-fill', style: { width: percent + '%' } })
      );

      if (placement === 'top') {
        return h(React.Fragment, null,
          h('div', {
            className: 'ssgl-root ssgl-top',
            role: 'region',
            'aria-label': t('app.title'),
            'data-phase': day.phase,
          },
            h('style', null, CSS),
            h('button', {
              ref: settingsBtnRef,
              type: 'button',
              className: 'ssgl-topbar',
              title: view === 'settings' ? t('action.closeSettings') : settingsTitle,
              'aria-haspopup': 'dialog',
              'aria-expanded': view === 'settings',
              'aria-controls': 'ssgl-settings-dialog',
              onClick: toggleSettings,
            },
              amountsHidden ? null : h(Coin, { size: 20 }),
              amountsHidden ? null : h('span', { className: 'ssgl-top-moneygroup', title: moneyTitle },
                h('span', { className: 'ssgl-top-label' },
                  h('span', { className: 'ssgl-status-dot', 'aria-hidden': 'true' }),
                  h('span', null, t('today.earned'))
                ),
                h('span', { className: 'ssgl-top-money' },
                  h('span', { className: 'ssgl-money-currency' }, '¥'),
                  h('span', { className: 'ssgl-number ssgl-top-number' }, money)
                )
              ),
              h('span', { className: 'ssgl-top-facts' },
                h('span', { className: 'ssgl-top-fact ssgl-fact--time' },
                  h(Glyph, { name: 'clock', size: 14 }),
                  h('span', null, offFact)
                ),
                h('span', { className: 'ssgl-top-fact ssgl-fact--holiday', title: holidayTitle },
                  h(Glyph, { name: 'gift', size: 14 }),
                  h('span', null, holidayFact)
                ),
                h('span', { className: 'ssgl-top-fact ssgl-top-date ssgl-fact--date', title: fullDate },
                  h(Glyph, { name: 'calendar', size: 14 }),
                  h('span', null, displayDate)
                )
              ),
              progressBar,
              h('span', { className: 'ssgl-sr-only' }, ' · ' + (view === 'settings' ? t('action.closeSettings') : t('action.openSettings')))
            )
          ),
          popover
        );
      }

      return h(React.Fragment, null,
        h('div', {
          className: 'ssgl-root ssgl-dock',
          role: 'region',
          'aria-label': t('app.title'),
          'data-phase': day.phase,
        },
          h('style', null, CSS),
          h('div', { className: 'ssgl-bar' },
            h('div', { className: 'ssgl-bar-top' },
              amountsHidden ? null : h(Coin, { size: 26 }),
              amountsHidden ? null : h('div', { className: 'ssgl-money-block', title: moneyTitle },
                h('span', { className: 'ssgl-money-label' },
                  h('span', null, t('today.earned')),
                  h('span', { className: 'ssgl-status-dot', 'aria-hidden': 'true' }),
                  h('span', null, t(statusKey))
                ),
                h('div', { className: 'ssgl-money-value' },
                  h('span', { className: 'ssgl-money-currency' }, '¥'),
                  h('span', { className: 'ssgl-number' }, money)
                )
              ),
              h('div', { className: 'ssgl-bar-spacer' }),
              dockSettingsButton
            ),
            h('div', { className: 'ssgl-facts' },
              h('span', { className: 'ssgl-fact ssgl-fact--time' },
                h(Glyph, { name: 'clock', size: 14 }),
                h('span', null, offFact)
              ),
              h('span', { className: 'ssgl-fact ssgl-fact--holiday', title: holidayTitle },
                h(Glyph, { name: 'gift', size: 14 }),
                h('span', null, holidayFact)
              ),
              h('span', { className: 'ssgl-fact ssgl-fact--date', title: fullDate },
                h(Glyph, { name: 'calendar', size: 14 }),
                h('span', null, displayDate)
              )
            ),
            progressBar
          ),
          persistWarning
            ? h('div', { className: 'ssgl-bar-notice', role: 'status' }, t('settings.storageWarning'))
            : null,
          calendarNote !== null
            ? h('div', { className: 'ssgl-bar-notice', role: 'status' }, calendarNote)
            : null
        ),
        popover
      );
    }

    function apply(ctx) {
      const locale = ctx.locale;
      ctx.effect(function () {
        const removeZh = locale.register(NS, 'zh', ZH);
        const removeEn = locale.register(NS, 'en', EN);
        return function () {
          removeZh();
          removeEn();
        };
      });

      const t = locale.bind(NS);
      ctx.slots.inject('shell.overlay', function () {
        return ctx.slots.register({
          name: 'shell.overlay',
          id: 'shangban-guliqu',
          order: 5,
          label: function () { return t('app.title'); },
        }, function (slotProps) {
          return h(CheerWidget, Object.assign({}, slotProps, { locale: locale, t: t, placement: 'top' }));
        });
      });
    }

    return {
      inject: ['slots', 'locale'],
      apply: apply,
      __test: {
        CALENDAR: CALENDAR,
        HOLIDAYS: HOLIDAYS,
        BASE_SETTINGS: BASE_SETTINGS,
        ZH: ZH,
        EN: EN,
        CSS: CSS,
        defaultSettings: defaultSettings,
        validateSettings: validateSettings,
        dateKeyOf: dateKeyOf,
        parseKey: parseKey,
        mondayKey: mondayKey,
        dayDiff: dayDiff,
        parseTimeToSeconds: parseTimeToSeconds,
        isDoubleWeekFor: isDoubleWeekFor,
        getDayInfo: getDayInfo,
        monthWorkdays: monthWorkdays,
        getWorkIntervals: getWorkIntervals,
        workedSecondsAt: workedSecondsAt,
        computeDay: computeDay,
        nextHoliday: nextHoliday,
        formatHolidayRange: formatHolidayRange,
        formatAmount: formatAmount,
        formatDuration: formatDuration,
        formatDate: formatDate,
        formatDateShort: formatDateShort,
      },
    };
  },
});
