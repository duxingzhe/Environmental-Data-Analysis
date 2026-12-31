import { Button, Card, Form, InputNumber, Select, Space } from 'antd';
import { ReloadOutlined, ThunderboltOutlined } from '@ant-design/icons';

/**
 * 参数配置卡片：统一标题、说明、参数摘要标签（meta）、表单网格与底部操作区。
 * 内部字段请配合 NumberField / SelectField 或自定义 Form.Item 使用。
 */
export function GeneratorFormCard({
  form,
  title,
  description,
  meta,
  initialValues,
  onFinish,
  onReset,
  submitText = '生成模拟数据',
  resetText = '重置默认参数',
  hint,
  children,
}) {
  const metaItems = (Array.isArray(meta) ? meta : [meta]).filter(Boolean);

  return (
    <Card className="gen-card gen-config" variant="outlined">
      <div className="gen-section-head">
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {metaItems.length > 0 && (
          <div className="gen-meta-pills">
            {metaItems.map((item, index) => (
              <span key={index}>{item}</span>
            ))}
          </div>
        )}
      </div>

      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        requiredMark={false}
        onFinish={onFinish}
      >
        <div className="gen-form-grid">{children}</div>

        <div className="gen-form-actions">
          <Space size={10}>
            <Button type="primary" htmlType="submit" icon={<ThunderboltOutlined />}>
              {submitText}
            </Button>
            {onReset && (
              <Button icon={<ReloadOutlined />} onClick={onReset}>
                {resetText}
              </Button>
            )}
          </Space>
          {hint && <span className="gen-form-hint">{hint}</span>}
        </div>
      </Form>
    </Card>
  );
}

/**
 * 数字输入字段：带统一的标签、必填校验与全宽样式。
 */
export function NumberField({
  label,
  name,
  min,
  max,
  precision = 0,
  requiredMessage,
  rules,
  wide = false,
  ...rest
}) {
  const mergedRules = rules ?? [{ required: true, message: requiredMessage || `请输入${label}` }];
  return (
    <Form.Item
      label={label}
      name={name}
      rules={mergedRules}
      className={wide ? 'gen-form-item--wide' : undefined}
    >
      <InputNumber min={min} max={max} precision={precision} style={{ width: '100%' }} {...rest} />
    </Form.Item>
  );
}

/**
 * 下拉选择字段：支持单选与多选（mode="multiple"），多选时自动开启响应式标签折叠。
 */
export function SelectField({
  label,
  name,
  options,
  mode,
  placeholder,
  requiredMessage,
  rules,
  wide = false,
  allowClear = false,
  ...rest
}) {
  const mergedRules = rules ?? [{ required: true, message: requiredMessage || `请选择${label}` }];
  return (
    <Form.Item
      label={label}
      name={name}
      rules={mergedRules}
      className={wide ? 'gen-form-item--wide' : undefined}
    >
      <Select
        mode={mode}
        allowClear={allowClear}
        maxTagCount={mode === 'multiple' ? 'responsive' : undefined}
        placeholder={placeholder}
        options={options}
        {...rest}
      />
    </Form.Item>
  );
}
