import { useMemo, useState } from 'react';
import {
  App as AntApp,
  Button,
  Card,
  Form,
  InputNumber,
  Segmented,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import {
  ArrowLeftOutlined,
  BulbOutlined,
  CopyOutlined,
  DatabaseOutlined,
  DownloadOutlined,
  ExperimentOutlined,
  FireOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { siteConfig } from '../../config/siteConfig.js';
import { useThemeStore } from '../../store/themeStore.js';
import {
  DEFAULT_CONFIG,
  INDICATORS,
  INTERVAL_OPTIONS,
  buildMariaDbSql,
  buildSqlFileName,
  generateMonitorData,
} from '../../utils/monitorGenerator.js';
import './Generator.css';

const MAX_RECORDS = 3000;

const STATUS_COLORS = {
  待核查: 'warning',
  已交办: 'processing',
  核查中: 'default',
};

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 继续使用降级复制方案
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let success = false;
  try {
    success = document.execCommand('copy');
  } catch {
    success = false;
  }
  document.body.removeChild(textarea);
  return success;
}

function SqlCode({ sql }) {
  const lines = useMemo(() => sql.split('\n'), [sql]);
  return (
    <code className="gen-sql__code">
      {lines.map((line, index) => {
        let lineClass = 'gen-sql__line';
        if (line.trimStart().startsWith('--')) lineClass += ' gen-sql__line--comment';
        else if (line.startsWith('INSERT INTO')) lineClass += ' gen-sql__line--keyword';

        if (lineClass !== 'gen-sql__line') {
          return (
            <span key={index} className={lineClass}>
              {line || ' '}
            </span>
          );
        }

        const parts = line.split(/('(?:[^']|'')*'|NULL|\b\d+(?:\.\d+)?\b)/g);
        return (
          <span key={index} className={lineClass}>
            {parts.map((part, partIndex) => {
              if (part === '') return null;
              let partClass = '';
              if (part.startsWith("'")) partClass = 'gen-sql__token--string';
              else if (part === 'NULL') partClass = 'gen-sql__token--null';
              else if (/^\d+(?:\.\d+)?$/.test(part)) partClass = 'gen-sql__token--number';
              return partClass
                ? <span key={partIndex} className={partClass}>{part}</span>
                : <span key={partIndex}>{part}</span>;
            })}
          </span>
        );
      })}
    </code>
  );
}

function GeneratorContent() {
  const navigate = useNavigate();
  const { message } = AntApp.useApp();
  const [form] = Form.useForm();
  const isDarkMode = useThemeStore((state) => state.isDarkMode);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const [result, setResult] = useState(() => generateMonitorData(DEFAULT_CONFIG));
  const [recordFilter, setRecordFilter] = useState('all');

  const sql = useMemo(() => buildMariaDbSql(result), [result]);

  const { records, events, stats, config } = result;

  const filteredRecords = useMemo(() => (
    recordFilter === 'exceeded'
      ? records.filter((record) => record.is_exceeded === 1)
      : records
  ), [records, recordFilter]);

  const recordColumns = useMemo(() => [
    {
      title: '监测时间',
      dataIndex: 'monitor_time',
      width: 112,
      render: (value) => (
        <Tooltip title={value}>
          <span className="gen-time">{value.slice(5, 16)}</span>
        </Tooltip>
      ),
    },
    {
      title: '企业 / 排口',
      dataIndex: 'enterprise_name',
      width: 168,
      render: (_, record) => (
        <div className="gen-cell-stack">
          <span className="gen-cell-primary" title={record.enterprise_name}>
            {record.enterprise_name}
          </span>
          <span className="gen-cell-sub">{record.outlet_name}</span>
        </div>
      ),
    },
    {
      title: '指标',
      dataIndex: 'indicator_code',
      width: 104,
      render: (_, record) => (
        <div className="gen-cell-stack">
          <span>{record.indicator_name}</span>
          <span className="gen-cell-sub">{record.indicator_code}</span>
        </div>
      ),
    },
    {
      title: '监测值 / 限值',
      dataIndex: 'monitor_value',
      width: 128,
      align: 'right',
      render: (value, record) => (
        <div className="gen-cell-stack gen-cell-stack--right">
          <span className={record.is_exceeded ? 'gen-value gen-value--exceeded' : 'gen-value'}>
            {value}
            <span className="gen-unit"> {record.unit}</span>
          </span>
          <span className="gen-cell-sub">限值 {record.limit_value}</span>
        </div>
      ),
    },
    {
      title: '判定',
      dataIndex: 'is_exceeded',
      width: 64,
      align: 'center',
      render: (isExceeded) => (
        <Tag
          color={isExceeded ? 'error' : 'success'}
          variant="filled"
          className="gen-tag"
        >
          {isExceeded ? '超标' : '达标'}
        </Tag>
      ),
    },
    {
      title: '连续超标标记',
      dataIndex: 'exceed_event_id',
      width: 160,
      render: (eventId, record) => (
        eventId
          ? (
            <span className="gen-event-chip">
              <WarningOutlined />
              {eventId}
              <span className="gen-event-chip__seq">连续第 {record.continuous_seq} 步</span>
            </span>
          )
          : <span className="gen-muted">—</span>
      ),
    },
  ], []);

  const eventColumns = useMemo(() => [
    {
      title: '事件编号',
      dataIndex: 'eventId',
      width: 108,
      render: (value) => <span className="gen-event-id">{value}</span>,
    },
    {
      title: '企业',
      dataIndex: 'enterpriseName',
      width: 190,
      ellipsis: true,
    },
    {
      title: '排口',
      dataIndex: 'outletName',
      width: 130,
    },
    {
      title: '指标',
      dataIndex: 'indicatorName',
      width: 140,
      render: (_, event) => (
        <span>
          {event.indicatorName}
          <span className="gen-code-text"> {event.indicatorCode}</span>
        </span>
      ),
    },
    {
      title: '连续超标时段',
      dataIndex: 'startTime',
      width: 296,
      render: (_, event) => (
        <span className="gen-range">
          {event.startTime}
          <span className="gen-range__sep">→</span>
          {event.endTime}
        </span>
      ),
    },
    {
      title: '持续周期',
      dataIndex: 'stepCount',
      width: 140,
      render: (_, event) => (
        <span>
          {event.stepCount} 步
          <span className="gen-code-text"> / {event.continuousHours} h</span>
        </span>
      ),
    },
    {
      title: '峰值 / 限值',
      dataIndex: 'maxValue',
      width: 150,
      render: (_, event) => (
        <span>
          <span className="gen-value gen-value--exceeded">{event.maxValue}</span>
          <span className="gen-code-text"> / {event.limitValue} {event.unit}</span>
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      render: (status) => (
        <Tag color={STATUS_COLORS[status] || 'default'} variant="filled" className="gen-tag">
          {status}
        </Tag>
      ),
    },
    {
      title: '事件摘要',
      dataIndex: 'remark',
      width: 320,
      ellipsis: true,
    },
  ], []);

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

  const handleCopy = async () => {
    const success = await copyToClipboard(sql);
    if (success) message.success(`已复制 ${sql.split('\n').length} 行 SQL 语句`);
    else message.error('复制失败，请手动选中代码块复制');
  };

  const handleDownload = () => {
    const blob = new Blob([sql], { type: 'application/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildSqlFileName(config);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    message.success('SQL 文件已开始下载');
  };

  return (
    <div className="gen-page">
      <header className="gen-header">
        <div className="gen-header__inner">
          <div className="gen-header__brand">
            <span className="gen-header__mark"><ExperimentOutlined /></span>
            <div>
              <strong>{siteConfig.systemName}</strong>
              <span>方向二 · 监测指标数值与异常事件</span>
            </div>
          </div>
          <div className="gen-header__actions">
            <Tooltip title="固定随机种子可复现同一批监测数据">
              <span className="gen-seed-chip">
                <DatabaseOutlined />
                Seed {config.seed}
              </span>
            </Tooltip>
            <Button
              ghost
              size="small"
              icon={<ArrowLeftOutlined />}
              className="gen-header__btn"
              onClick={() => navigate('/')}
            >
              返回首页
            </Button>
            <Tooltip title={isDarkMode ? '切回浅色' : '切换暗色'}>
              <Switch
                size="small"
                checked={isDarkMode}
                onChange={toggleTheme}
                checkedChildren={<BulbOutlined />}
                unCheckedChildren={<BulbOutlined />}
              />
            </Tooltip>
          </div>
        </div>
      </header>

      <main className="gen-main">
        <section className="gen-hero">
          <span className="gen-hero__badge">
            <span className="gen-hero__dot" />
            连续超标模拟
          </span>
          <h1>用 Faker 生成浓度值，用业务规则识别连续超标事件</h1>
          <p>
            Faker 只负责生成看似真实的浓度数值与基础档案；是否超标由
            <code className="gen-inline-code">value &gt; limit</code>
            实时判定，同一排口、同一指标在连续多个采样步长内超标后自动归并为一起事件，最终输出可直接导入 MariaDB 的 INSERT 语句。
          </p>
        </section>

        <Card className="gen-card gen-config" variant="outlined">
          <div className="gen-section-head">
            <div>
              <h2>模拟参数</h2>
              <p>调整参数后重新生成，监测值、超标判定、事件归并及 SQL 会同步刷新。</p>
            </div>
            <div className="gen-meta-pills">
              <span>起始时间 {config.startTime}</span>
              <span>步长 {config.intervalMinutes} 分钟</span>
              <span>共 {stats.stepCount} 个采样步长</span>
            </div>
          </div>

          <Form
            form={form}
            layout="vertical"
            initialValues={DEFAULT_CONFIG}
            requiredMark={false}
            onFinish={handleGenerate}
          >
            <div className="gen-form-grid">
              <Form.Item
                label="企业数量"
                name="enterpriseCount"
                rules={[{ required: true, message: '请输入企业数量' }]}
              >
                <InputNumber min={1} max={5} precision={0} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="每企业排口数"
                name="outletsPerEnterprise"
                rules={[{ required: true, message: '请输入排口数量' }]}
              >
                <InputNumber min={1} max={2} precision={0} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="监测时长（小时）"
                name="hours"
                rules={[{ required: true, message: '请输入监测时长' }]}
              >
                <InputNumber min={6} max={48} precision={0} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="采样频次"
                name="intervalMinutes"
                rules={[{ required: true, message: '请选择采样频次' }]}
              >
                <Select options={INTERVAL_OPTIONS} />
              </Form.Item>

              <Form.Item
                label="监测指标"
                name="indicators"
                className="gen-form-item--wide"
                rules={[{ required: true, message: '请至少选择一项监测指标' }]}
              >
                <Select
                  mode="multiple"
                  allowClear
                  maxTagCount="responsive"
                  placeholder="选择要模拟的监测指标"
                  options={INDICATORS.map((item) => ({
                    label: `${item.name}（限值 ${item.limit} ${item.unit}）`,
                    value: item.code,
                  }))}
                />
              </Form.Item>

              <Form.Item
                label="每排口连续超标事件"
                name="eventsPerOutlet"
                rules={[{ required: true, message: '请输入事件数量' }]}
              >
                <InputNumber min={0} max={4} precision={0} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="持续步长下限"
                name="minDuration"
                rules={[{ required: true, message: '请输入最短持续步长' }]}
              >
                <InputNumber min={1} max={6} precision={0} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="持续步长上限"
                name="maxDuration"
                rules={[{ required: true, message: '请输入最长持续步长' }]}
              >
                <InputNumber min={1} max={8} precision={0} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="随机种子"
                name="seed"
                rules={[{ required: true, message: '请输入随机种子' }]}
              >
                <InputNumber min={1} max={2147483647} precision={0} style={{ width: '100%' }} />
              </Form.Item>
            </div>

            <div className="gen-form-actions">
              <Space size={10}>
                <Button type="primary" htmlType="submit" icon={<ThunderboltOutlined />}>
                  生成模拟数据
                </Button>
                <Button icon={<ReloadOutlined />} onClick={handleReset}>
                  重置默认参数
                </Button>
              </Space>
              <span className="gen-form-hint">
                <FireOutlined /> 相同随机种子可复现完全一致的浓度序列与超标事件
              </span>
            </div>
          </Form>
        </Card>

        <section className="gen-stats">
          <div className="gen-stat">
            <span className="gen-stat__label">监测记录总数</span>
            <strong className="gen-stat__value">{stats.recordCount.toLocaleString()}<em>条</em></strong>
            <span className="gen-stat__sub">{stats.enterpriseCount} 家企业 · {stats.outletCount} 个排口</span>
          </div>
          <div className="gen-stat gen-stat--danger">
            <span className="gen-stat__label">超标记录</span>
            <strong className="gen-stat__value">{stats.exceededCount.toLocaleString()}<em>条</em></strong>
            <span className="gen-stat__sub">超标率 {stats.exceedRate}%</span>
          </div>
          <div className="gen-stat gen-stat--warn">
            <span className="gen-stat__label">连续超标事件</span>
            <strong className="gen-stat__value">{stats.eventCount}<em>起</em></strong>
            <span className="gen-stat__sub">由连续超标记录自动归并</span>
          </div>
          <div className="gen-stat">
            <span className="gen-stat__label">最长连续超标</span>
            <strong className="gen-stat__value">{stats.maxStreak}<em>步</em></strong>
            <span className="gen-stat__sub">单步 {config.intervalMinutes} 分钟</span>
          </div>
        </section>

        <section className="gen-workspace">
          <div className="gen-panel gen-panel--records">
            <div className="gen-panel__head">
              <div>
                <h3>监测记录预览</h3>
                <p>超标标记与连续事件序号均由业务规则计算得出</p>
              </div>
              <Segmented
                size="small"
                value={recordFilter}
                onChange={setRecordFilter}
                options={[
                  { label: `全部 ${records.length}`, value: 'all' },
                  { label: `仅超标 ${stats.exceededCount}`, value: 'exceeded' },
                ]}
              />
            </div>
            <Table
              className="gen-table gen-table--records"
              columns={recordColumns}
              dataSource={filteredRecords}
              rowKey="id"
              size="small"
              scroll={{ x: 736 }}
              rowClassName={(record) => (record.is_exceeded ? 'gen-row--exceeded' : '')}
              pagination={{
                pageSize: 8,
                showSizeChanger: false,
                showTotal: (total) => `共 ${total} 条`,
              }}
              locale={{ emptyText: '暂无监测记录' }}
            />
          </div>

          <div className="gen-panel gen-panel--sql">
            <div className="gen-panel__head">
              <div>
                <h3>MariaDB INSERT 脚本</h3>
                <p>先写入超标事件，再写入带事件标记的明细记录</p>
              </div>
              <Space size={8}>
                <Button size="small" icon={<CopyOutlined />} onClick={handleCopy}>
                  复制
                </Button>
                <Button size="small" type="primary" icon={<DownloadOutlined />} onClick={handleDownload}>
                  下载 .sql
                </Button>
              </Space>
            </div>
            <div className="gen-sql">
              <div className="gen-sql__bar">
                <span className="gen-sql__file">env_monitor_exceed.sql</span>
                <span className="gen-sql__meta">
                  {events.length} 条事件 INSERT · {records.length} 条明细 INSERT
                </span>
              </div>
              <pre className="gen-sql__pre"><SqlCode sql={sql} /></pre>
            </div>
          </div>
        </section>

        <section className="gen-panel gen-panel--events">
          <div className="gen-panel__head">
            <div>
              <h3>连续超标事件汇总</h3>
              <p>每起事件对应同一排口、同一指标在连续采样步长内的超标记录集合</p>
            </div>
            <Tag color="error" variant="filled" className="gen-tag">
              共 {stats.eventCount} 起事件
            </Tag>
          </div>
          <Table
            className="gen-table"
            columns={eventColumns}
            dataSource={events}
            rowKey="eventId"
            size="small"
            scroll={{ x: 1480 }}
            pagination={{
              pageSize: 5,
              showSizeChanger: false,
              showTotal: (total) => `共 ${total} 起事件`,
            }}
            locale={{ emptyText: '当前参数未生成连续超标事件' }}
          />
        </section>
      </main>

      <footer className="gen-footer">
        {siteConfig.systemName} · 方向二「监测指标数值与异常事件」演示页 · 生成结果可直接导入 MariaDB
      </footer>
    </div>
  );
}

export default function Generator() {
  return (
    <AntApp>
      <GeneratorContent />
    </AntApp>
  );
}
