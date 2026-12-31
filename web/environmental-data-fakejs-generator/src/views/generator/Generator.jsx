import { useMemo, useState } from 'react';
import { App as AntApp, Form, Segmented, Tag } from 'antd';
import { FireOutlined } from '@ant-design/icons';
import { siteConfig } from '../../config/siteConfig.js';
import {
  DataTable,
  GeneratorFormCard,
  GeneratorHero,
  GeneratorPanel,
  GeneratorShell,
  GeneratorWorkspace,
  NumberField,
  SelectField,
  SqlOutputPanel,
  StatCard,
  StatGrid,
} from '../../components/generator/index.js';
import {
  DEFAULT_CONFIG,
  INDICATORS,
  INTERVAL_OPTIONS,
  buildMariaDbSql,
  buildSqlFileName,
  generateMonitorData,
} from '../../utils/monitorGenerator.js';
import {
  MONITOR_EVENT_COLUMNS,
  MONITOR_RECORD_COLUMNS,
} from './monitorColumns.jsx';

const MAX_RECORDS = 3000;

const INDICATOR_OPTIONS = INDICATORS.map((item) => ({
  label: `${item.name}（限值 ${item.limit} ${item.unit}）`,
  value: item.code,
}));

function GeneratorContent() {
  const { message } = AntApp.useApp();
  const [form] = Form.useForm();
  const [result, setResult] = useState(() => generateMonitorData(DEFAULT_CONFIG));
  const [recordFilter, setRecordFilter] = useState('all');

  const sql = useMemo(() => buildMariaDbSql(result), [result]);
  const { records, events, stats, config } = result;

  const filteredRecords = useMemo(() => (
    recordFilter === 'exceeded'
      ? records.filter((record) => record.is_exceeded === 1)
      : records
  ), [records, recordFilter]);

  const handleGenerate = (values) => {
    if (!values.indicators || values.indicators.length === 0) {
      message.warning('请至少选择一项监测指标');
      return;
    }
    if (values.minDuration > values.maxDuration) {
      message.warning('持续步长下限不能大于上限');
      return;
    }
    const steps = Math.max(1, Math.round((values.hours * 60) / values.intervalMinutes));
    const total = values.enterpriseCount * values.outletsPerEnterprise * values.indicators.length * steps;
    if (total > MAX_RECORDS) {
      message.warning(`预计生成 ${total} 条记录，超过单次 ${MAX_RECORDS} 条上限，请缩短监测时长或减少指标`);
      return;
    }
    const nextResult = generateMonitorData(values);
    setResult(nextResult);
    setRecordFilter('all');
    message.success(
      `已生成 ${nextResult.stats.recordCount} 条记录，识别出 ${nextResult.stats.eventCount} 起连续超标事件`,
    );
  };

  const handleReset = () => {
    form.setFieldsValue(DEFAULT_CONFIG);
    handleGenerate(DEFAULT_CONFIG);
  };

  return (
    <GeneratorShell
      subtitle="方向二 · 监测指标数值与异常事件"
      seed={config.seed}
      footer={`${siteConfig.systemName} · 方向二「监测指标数值与异常事件」演示页 · 生成结果可直接导入 MariaDB`}
    >
      <GeneratorHero
        badge="连续超标模拟"
        title="用 Faker 生成浓度值，用业务规则识别连续超标事件"
        description={(
          <>
            Faker 只负责生成看似真实的浓度数值与基础档案；是否超标由
            <code className="gen-inline-code">value &gt; limit</code>
            实时判定，同一排口、同一指标在连续多个采样步长内超标后自动归并为一起事件，最终输出可直接导入 MariaDB 的 INSERT 语句。
          </>
        )}
      />

      <GeneratorFormCard
        form={form}
        title="模拟参数"
        description="调整参数后重新生成，监测值、超标判定、事件归并及 SQL 会同步刷新。"
        meta={[
          `起始时间 ${config.startTime}`,
          `步长 ${config.intervalMinutes} 分钟`,
          `共 ${stats.stepCount} 个采样步长`,
        ]}
        initialValues={DEFAULT_CONFIG}
        onFinish={handleGenerate}
        onReset={handleReset}
        hint={(
          <>
            <FireOutlined /> 相同随机种子可复现完全一致的浓度序列与超标事件
          </>
        )}
      >
        <NumberField label="企业数量" name="enterpriseCount" min={1} max={5} />
        <NumberField label="每企业排口数" name="outletsPerEnterprise" min={1} max={2} />
        <NumberField label="监测时长（小时）" name="hours" min={6} max={48} />
        <SelectField label="采样频次" name="intervalMinutes" options={INTERVAL_OPTIONS} />
        <SelectField
          label="监测指标"
          name="indicators"
          mode="multiple"
          allowClear
          wide
          placeholder="选择要模拟的监测指标"
          requiredMessage="请至少选择一项监测指标"
          options={INDICATOR_OPTIONS}
        />
        <NumberField label="每排口连续超标事件" name="eventsPerOutlet" min={0} max={4} />
        <NumberField label="持续步长下限" name="minDuration" min={1} max={6} />
        <NumberField label="持续步长上限" name="maxDuration" min={1} max={8} />
        <NumberField label="随机种子" name="seed" min={1} max={2147483647} />
      </GeneratorFormCard>

      <StatGrid>
        <StatCard
          label="监测记录总数"
          value={stats.recordCount}
          unit="条"
          sub={`${stats.enterpriseCount} 家企业 · ${stats.outletCount} 个排口`}
        />
        <StatCard
          label="超标记录"
          value={stats.exceededCount}
          unit="条"
          sub={`超标率 ${stats.exceedRate}%`}
          tone="danger"
        />
        <StatCard
          label="连续超标事件"
          value={stats.eventCount}
          unit="起"
          sub="由连续超标记录自动归并"
          tone="warn"
        />
        <StatCard
          label="最长连续超标"
          value={stats.maxStreak}
          unit="步"
          sub={`单步 ${config.intervalMinutes} 分钟`}
        />
      </StatGrid>

      <GeneratorWorkspace>
        <GeneratorPanel
          className="gen-panel--records"
          title="监测记录预览"
          description="超标标记与连续事件序号均由业务规则计算得出"
          extra={(
            <Segmented
              size="small"
              value={recordFilter}
              onChange={setRecordFilter}
              options={[
                { label: `全部 ${records.length}`, value: 'all' },
                { label: `仅超标 ${stats.exceededCount}`, value: 'exceeded' },
              ]}
            />
          )}
        >
          <DataTable
            className="gen-table gen-table--records"
            columns={MONITOR_RECORD_COLUMNS}
            dataSource={filteredRecords}
            rowKey="id"
            scrollX={736}
            pageSize={8}
            totalText={(total) => `共 ${total} 条`}
            emptyText="暂无监测记录"
            rowClassName={(record) => (record.is_exceeded ? 'gen-row--exceeded' : undefined)}
          />
        </GeneratorPanel>

        <SqlOutputPanel
          sql={sql}
          fileName="env_monitor_exceed.sql"
          downloadFileName={buildSqlFileName(config)}
          meta={`${events.length} 条事件 INSERT · ${records.length} 条明细 INSERT`}
          description="先写入超标事件，再写入带事件标记的明细记录"
          downloadSuccessText="SQL 文件已开始下载"
        />
      </GeneratorWorkspace>

      <GeneratorPanel
        className="gen-panel--events"
        title="连续超标事件汇总"
        description="每起事件对应同一排口、同一指标在连续采样步长内的超标记录集合"
        extra={(
          <Tag color="error" variant="filled" className="gen-tag">
            共 {stats.eventCount} 起事件
          </Tag>
        )}
      >
        <DataTable
          columns={MONITOR_EVENT_COLUMNS}
          dataSource={events}
          rowKey="eventId"
          scrollX={1480}
          pageSize={5}
          totalText={(total) => `共 ${total} 起事件`}
          emptyText="当前参数未生成连续超标事件"
        />
      </GeneratorPanel>
    </GeneratorShell>
  );
}

export default function Generator() {
  return (
    <AntApp>
      <GeneratorContent />
    </AntApp>
  );
}
