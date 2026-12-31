import { fakerZH_CN as faker } from '@faker-js/faker';

export const INDICATORS = [
  { code: 'COD', name: '化学需氧量', unit: 'mg/L', limit: 50, base: [18, 38], spread: 6, decimals: 2 },
  { code: 'NH3_N', name: '氨氮', unit: 'mg/L', limit: 5, base: [1.2, 3.2], spread: 0.6, decimals: 3 },
  { code: 'TP', name: '总磷', unit: 'mg/L', limit: 0.5, base: [0.12, 0.32], spread: 0.08, decimals: 3 },
  { code: 'TN', name: '总氮', unit: 'mg/L', limit: 15, base: [5, 10], spread: 1.8, decimals: 2 },
  { code: 'SS', name: '悬浮物', unit: 'mg/L', limit: 30, base: [9, 21], spread: 4, decimals: 1 },
];

export const OUTLET_NAMES = ['废水总排口', '生产废水排口', '车间预处理排口'];

export const INTERVAL_OPTIONS = [
  { label: '30 分钟', value: 30 },
  { label: '1 小时', value: 60 },
  { label: '2 小时', value: 120 },
];

export const DEFAULT_CONFIG = {
  enterpriseCount: 3,
  outletsPerEnterprise: 2,
  indicators: ['COD', 'NH3_N', 'TP'],
  hours: 24,
  intervalMinutes: 60,
  eventsPerOutlet: 2,
  minDuration: 2,
  maxDuration: 5,
  seed: 20261231,
  startTime: '2026-12-29 00:00:00',
};

const pad = (value, length) => String(value).padStart(length, '0');

const round = (value, decimals) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

export function formatDateTime(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)} `
    + `${pad(date.getHours(), 2)}:${pad(date.getMinutes(), 2)}:${pad(date.getSeconds(), 2)}`;
}

function parseDateTime(text) {
  const [datePart, timePart = '00:00:00'] = String(text).trim().split(/[ T]/);
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute, second = 0] = timePart.split(':').map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1, hour || 0, minute || 0, second);
  return Number.isNaN(date.getTime()) ? new Date(2026, 11, 29, 0, 0, 0) : date;
}

function buildTimeline(startTime, steps, intervalMinutes) {
  const start = parseDateTime(startTime).getTime();
  return Array.from({ length: steps }, (_, index) => {
    const date = new Date(start + index * intervalMinutes * 60 * 1000);
    return formatDateTime(date);
  });
}

function escapeSqlString(value) {
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
}

function sqlLiteral(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  return escapeSqlString(value);
}

/**
 * 方向二 · 子方向：连续超标模拟
 * 先用 faker 生成每个采样步长的浓度值，再用业务规则 value > limit 判断是否超标，
 * 最后按时间顺序把同一排口、同一指标连续超标的记录合并成一个事件。
 */
export function generateMonitorData(rawConfig = {}) {
  const config = { ...DEFAULT_CONFIG, ...rawConfig };
  const indicatorMap = new Map(INDICATORS.map((item) => [item.code, item]));
  const selectedIndicators = (config.indicators || [])
    .map((code) => indicatorMap.get(code))
    .filter(Boolean);

  const safeIndicators = selectedIndicators.length > 0 ? selectedIndicators : INDICATORS.slice(0, 1);
  const enterpriseCount = Math.max(1, Number(config.enterpriseCount) || 1);
  const outletsPerEnterprise = Math.max(1, Number(config.outletsPerEnterprise) || 1);
  const intervalMinutes = Math.max(5, Number(config.intervalMinutes) || 60);
  const hours = Math.max(1, Number(config.hours) || 24);
  const steps = Math.max(1, Math.round((hours * 60) / intervalMinutes));
  const eventsPerOutlet = Math.max(0, Number(config.eventsPerOutlet) || 0);

  faker.seed(Number(config.seed) || 1);

  const timeline = buildTimeline(config.startTime, steps, intervalMinutes);
  const enterprises = Array.from({ length: enterpriseCount }, (_, index) => ({
    enterpriseId: `ENT-${pad(index + 1, 3)}`,
    enterpriseName: faker.company.name(),
  }));

  const events = [];
  const records = [];
  let eventSerial = 0;

  const maxDuration = Math.min(
    Math.max(1, Number(config.maxDuration) || 3),
    Math.max(1, steps),
  );
  const minDuration = Math.min(Math.max(1, Number(config.minDuration) || 2), maxDuration);

  enterprises.forEach((enterprise) => {
    for (let outletIndex = 0; outletIndex < outletsPerEnterprise; outletIndex += 1) {
      const outlet = {
        outletId: `OUT-${pad(outletIndex + 1, 2)}`,
        outletName: OUTLET_NAMES[outletIndex % OUTLET_NAMES.length],
      };

      // 1. 先按状态机思路放置连续超标窗口：每个排口共 eventsPerOutlet 个事件，
      //    随机落到某个指标上，同一指标的窗口之间预留 1 个达标步长，避免被误合并
      const scheduledByIndicator = new Map();
      const occupiedByIndicator = new Map();
      safeIndicators.forEach((indicator) => {
        scheduledByIndicator.set(indicator.code, new Map());
        occupiedByIndicator.set(indicator.code, new Set());
      });

      let placed = 0;
      let attempts = 0;
      while (placed < eventsPerOutlet && attempts < 400 && steps >= 2 && steps >= minDuration) {
        attempts += 1;
        const indicator = faker.helpers.arrayElement(safeIndicators);
        const duration = faker.number.int({ min: minDuration, max: maxDuration });
        const startStep = faker.number.int({ min: 0, max: steps - duration });
        const occupied = occupiedByIndicator.get(indicator.code);
        const guardSteps = Array.from(
          { length: duration + 2 },
          (_, offset) => startStep - 1 + offset,
        );
        if (guardSteps.some((step) => step >= 0 && occupied.has(step))) continue;

        for (let offset = 0; offset < duration; offset += 1) {
          occupied.add(startStep + offset);
          scheduledByIndicator.get(indicator.code).set(startStep + offset, { offset, duration });
        }
        placed += 1;
      }

      safeIndicators.forEach((indicator) => {
        const scheduled = scheduledByIndicator.get(indicator.code);

        // 2. 每个采样步长都先用 faker 生成浓度值，再按限值判定是否超标
        const streamRecords = timeline.map((time, stepIndex) => {
          const schedule = scheduled.get(stepIndex);
          let value;
          if (schedule) {
            const factor = faker.number.float({ min: 1.08, max: 1.82, fractionDigits: 3 });
            value = round(indicator.limit * factor, indicator.decimals);
            if (value <= indicator.limit) {
              value = round(indicator.limit + 10 ** -indicator.decimals, indicator.decimals);
            }
          } else {
            const base = faker.number.float({
              min: indicator.base[0],
              max: indicator.base[1],
              fractionDigits: indicator.decimals,
            });
            const noise = faker.number.float({
              min: -indicator.spread,
              max: indicator.spread,
              fractionDigits: indicator.decimals,
            });
            value = round(
              Math.max(0.001, Math.min(base + noise, indicator.limit * 0.96)),
              indicator.decimals,
            );
          }
          const isExceeded = value > indicator.limit;
          return {
            enterprise_id: enterprise.enterpriseId,
            enterprise_name: enterprise.enterpriseName,
            outlet_id: outlet.outletId,
            outlet_name: outlet.outletName,
            indicator_code: indicator.code,
            indicator_name: indicator.name,
            monitor_time: time,
            monitor_value: value,
            limit_value: indicator.limit,
            unit: indicator.unit,
            is_exceeded: isExceeded ? 1 : 0,
            exceed_event_id: null,
            continuous_seq: null,
          };
        });

        // 3. 按时间顺序扫描：连续超标记录归入同一个事件，并标记连续序号
        let activeEvent = null;
        let streak = 0;
        streamRecords.forEach((record) => {
          if (record.is_exceeded) {
            streak += 1;
            if (!activeEvent) {
              eventSerial += 1;
              activeEvent = {
                eventId: `EVT-${pad(eventSerial, 4)}`,
                enterpriseId: record.enterprise_id,
                enterpriseName: record.enterprise_name,
                outletId: record.outlet_id,
                outletName: record.outlet_name,
                indicatorCode: record.indicator_code,
                indicatorName: record.indicator_name,
                startTime: record.monitor_time,
                endTime: record.monitor_time,
                stepCount: 0,
                maxValue: record.monitor_value,
                limitValue: record.limit_value,
                unit: record.unit,
                continuousHours: 0,
                status: faker.helpers.arrayElement(['待核查', '已交办', '核查中']),
              };
              events.push(activeEvent);
            }
            activeEvent.stepCount += 1;
            activeEvent.endTime = record.monitor_time;
            activeEvent.maxValue = Math.max(activeEvent.maxValue, record.monitor_value);
            record.exceed_event_id = activeEvent.eventId;
            record.continuous_seq = streak;
          } else {
            activeEvent = null;
            streak = 0;
          }
        });

        records.push(...streamRecords);
      });
    }
  });

  // 4. 输出前按时间排序并统一回填记录主键与事件信息
  records.sort((a, b) => (
    a.monitor_time.localeCompare(b.monitor_time)
    || a.enterprise_id.localeCompare(b.enterprise_id)
    || a.outlet_id.localeCompare(b.outlet_id)
    || a.indicator_code.localeCompare(b.indicator_code)
  ));
  records.forEach((record, index) => {
    record.id = index + 1;
  });

  events.sort((a, b) => a.startTime.localeCompare(b.startTime)
    || a.enterpriseId.localeCompare(b.enterpriseId)
    || a.outletId.localeCompare(b.outletId));
  events.forEach((event) => {
    event.continuousHours = round((event.stepCount * intervalMinutes) / 60, 2);
    event.remark = `${event.outletName} ${event.indicatorName}连续 ${event.stepCount} 个采样周期超标，`
      + `峰值 ${event.maxValue} ${event.unit}，限值 ${event.limitValue} ${event.unit}`;
  });

  const exceededRecords = records.filter((record) => record.is_exceeded === 1);
  const maxStreak = records.reduce((max, record) => Math.max(max, record.continuous_seq || 0), 0);
  const enterpriseIds = new Set(records.map((record) => record.enterprise_id));
  const outletIds = new Set(records.map((record) => `${record.enterprise_id}/${record.outlet_id}`));

  return {
    config,
    records,
    events,
    stats: {
      recordCount: records.length,
      exceededCount: exceededRecords.length,
      exceedRate: records.length ? round((exceededRecords.length / records.length) * 100, 2) : 0,
      eventCount: events.length,
      maxStreak,
      enterpriseCount: enterpriseIds.size,
      outletCount: outletIds.size,
      stepCount: steps,
    },
  };
}

const RECORD_COLUMNS = [
  'id', 'enterprise_id', 'enterprise_name', 'outlet_id', 'outlet_name',
  'indicator_code', 'indicator_name', 'monitor_time', 'monitor_value',
  'limit_value', 'unit', 'is_exceeded', 'exceed_event_id', 'continuous_seq',
];

const EVENT_COLUMNS = [
  'event_id', 'enterprise_id', 'enterprise_name', 'outlet_id', 'outlet_name',
  'indicator_code', 'indicator_name', 'start_time', 'end_time', 'step_count',
  'continuous_hours', 'max_value', 'limit_value', 'unit', 'event_status', 'remark',
];

function buildMultiRowInsert(table, columns, rows, chunkSize = 100) {
  if (rows.length === 0) return '';
  const columnList = columns.map((column) => `\`${column}\``).join(', ');
  const statements = [];
  for (let start = 0; start < rows.length; start += chunkSize) {
    const chunk = rows.slice(start, start + chunkSize);
    const values = chunk.map((row) => (
      `  (${row.map((value) => sqlLiteral(value)).join(', ')})`
    ));
    statements.push(
      `INSERT INTO \`${table}\` (${columnList}) VALUES\n${values.join(',\n')};`,
    );
  }
  return statements.join('\n\n');
}

/**
 * 生成可直接在 MariaDB 中执行的 INSERT 语句。
 */
export function buildMariaDbSql(result) {
  const { records, events, stats, config } = result;

  const eventRows = events.map((event) => [
    event.eventId, event.enterpriseId, event.enterpriseName, event.outletId, event.outletName,
    event.indicatorCode, event.indicatorName, event.startTime, event.endTime, event.stepCount,
    event.continuousHours, event.maxValue, event.limitValue, event.unit, event.status, event.remark,
  ]);

  const recordRows = records.map((record) => [
    record.id, record.enterprise_id, record.enterprise_name, record.outlet_id, record.outlet_name,
    record.indicator_code, record.indicator_name, record.monitor_time, record.monitor_value,
    record.limit_value, record.unit, record.is_exceeded, record.exceed_event_id, record.continuous_seq,
  ]);

  const eventSql = buildMultiRowInsert('env_exceed_event', EVENT_COLUMNS, eventRows);
  const recordSql = buildMultiRowInsert('env_monitor_record', RECORD_COLUMNS, recordRows);

  const header = [
    '-- ============================================================',
    '-- 环境监测 · 连续超标模拟数据（MariaDB Insert 脚本）',
    `-- 随机种子: ${config.seed} | 企业 ${stats.enterpriseCount} 家 | 排口 ${stats.outletCount} 个`,
    `-- 采样步长: ${config.intervalMinutes} 分钟 | 监测记录 ${stats.recordCount} 条 | 超标 ${stats.exceededCount} 条`,
    `-- 连续超标事件 ${stats.eventCount} 起 | 最长连续超标 ${stats.maxStreak} 个采样周期`,
    '-- ============================================================',
  ].join('\n');

  const parts = [header];
  if (eventSql) parts.push(eventSql);
  if (recordSql) parts.push(recordSql);
  return parts.join('\n\n');
}

export function buildSqlFileName(config) {
  const stamp = formatDateTime(new Date()).replace(/[-: ]/g, '');
  return `env-monitor-exceed-seed${config.seed}-${stamp}.sql`;
}
