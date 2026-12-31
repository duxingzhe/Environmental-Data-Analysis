import { Table } from 'antd';

/**
 * 统一风格的表格：小尺寸、关闭每页条数切换、内置空状态与总数文案。
 */
export function DataTable({
  columns,
  dataSource,
  rowKey,
  className = 'gen-table',
  scrollX,
  pageSize = 8,
  totalText,
  emptyText = '暂无数据',
  rowClassName,
  pagination,
  ...rest
}) {
  return (
    <Table
      className={className}
      columns={columns}
      dataSource={dataSource}
      rowKey={rowKey}
      size="small"
      scroll={scrollX ? { x: scrollX } : undefined}
      rowClassName={rowClassName}
      pagination={pagination === false ? false : {
        pageSize,
        showSizeChanger: false,
        showTotal: totalText ? (total) => totalText(total) : undefined,
        ...(pagination || {}),
      }}
      locale={{ emptyText }}
      {...rest}
    />
  );
}

/**
 * 双行单元格：主信息 + 次要说明，可选右对齐，常用于排口/指标/数值等紧凑列。
 */
export function CellStack({ children, align = 'left' }) {
  return (
    <div className={`gen-cell-stack${align === 'right' ? ' gen-cell-stack--right' : ''}`}>
      {children}
    </div>
  );
}
