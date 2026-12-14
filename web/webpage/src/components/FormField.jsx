import { Form, Input } from 'antd';

export default function FormField({
  label,
  name,
  rules = [],
  prefix,
  password = false,
  ...inputProps
}) {
  const Control = password ? Input.Password : Input;

  return (
    <Form.Item label={label} name={name} rules={rules}>
      <Control size="large" prefix={prefix} {...inputProps} />
    </Form.Item>
  );
}
