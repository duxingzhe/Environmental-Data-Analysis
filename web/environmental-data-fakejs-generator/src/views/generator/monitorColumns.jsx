import { Tag, Tooltip } from 'antd';
import { WarningOutlined } from '@ant-design/icons';
import { CellStack } from '../../components/generator/index.js';

const STATUS_COLORS = {
  待核查: 'warning',
  已交办: 'processing',
  核查中: 'default',
};

export const MONITOR_RECORD_COLUMNS = [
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
      <CellStack>
        <span className="gen-cell-primary" title={record.enterprise_name}>
          {record.enterprise_name}
        </span>
        <span className="gen-cell-sub">{record.outlet_name}</span>
      </CellStack>
    ),
  },
  {
    title: '指标',
    dataIndex: 'indicator_code',
    width: 104,
    render: (_, record) => (
      <CellStack>
        <span>{record.indicator_name}</span>
        <span className="gen-cell-sub">{record.indicator_code}</span>
      </CellStack>
    ),
  },
  {
    title: '监测值 / 限值',
    dataIndex: 'monitor_value',
    width: 128,
    align: 'right',
    render: (value, record) => (
      <CellStack align="right">
        <span className={record.is_exceeded ? 'gen-value gen-value--exceeded' : 'gen-value'}>
          {value}
          <span className="gen-unit"> {record.unit}</span>
        </span>
        <span className="gen-cell-sub">限值 {record.limit_value}</span>
      </CellStack>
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
];

export const MONITOR_EVENT_COLUMNS = [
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
];
