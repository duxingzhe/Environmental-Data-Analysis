import { useMemo } from 'react';
import { App as AntApp, Button, Space } from 'antd';
import { CopyOutlined, DownloadOutlined } from '@ant-design/icons';
import { GeneratorPanel } from './GeneratorPanel.jsx';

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

function downloadTextFile(content, fileName, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * 带关键字与字符串高亮的 SQL 代码展示。
 */
export function SqlCode({ sql }) {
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

/**
 * SQL 输出面板：标题、说明、复制/下载按钮、文件信息条与高亮代码区。
 */
export function SqlOutputPanel({
  sql,
  fileName,
  downloadFileName,
  meta,
  title = 'MariaDB INSERT 脚本',
  description,
  copyText = '复制',
  downloadText = '下载 .sql',
  copySuccessText = '已复制 SQL 语句',
  copyErrorText = '复制失败，请手动选中代码块复制',
  downloadSuccessText = '文件已开始下载',
  downloadMimeType = 'application/sql;charset=utf-8',
}) {
  const { message } = AntApp.useApp();
  const effectiveDownloadName = downloadFileName || fileName || 'output.sql';

  const handleCopy = async () => {
    const success = await copyToClipboard(sql);
    if (success) {
      message.success(`${copySuccessText}（${sql.split('\n').length} 行）`);
    } else {
      message.error(copyErrorText);
    }
  };

  const handleDownload = () => {
    downloadTextFile(sql, effectiveDownloadName, downloadMimeType);
    message.success(downloadSuccessText);
  };

  return (
    <GeneratorPanel
      className="gen-panel--sql"
      title={title}
      description={description}
      extra={(
        <Space size={8}>
          <Button size="small" icon={<CopyOutlined />} onClick={handleCopy}>
            {copyText}
          </Button>
          <Button size="small" type="primary" icon={<DownloadOutlined />} onClick={handleDownload}>
            {downloadText}
          </Button>
        </Space>
      )}
    >
      <div className="gen-sql">
        <div className="gen-sql__bar">
          <span className="gen-sql__file">{fileName || effectiveDownloadName}</span>
          {meta && <span className="gen-sql__meta">{meta}</span>}
        </div>
        <pre className="gen-sql__pre"><SqlCode sql={sql} /></pre>
      </div>
    </GeneratorPanel>
  );
}
