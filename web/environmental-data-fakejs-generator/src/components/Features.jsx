import './Features.css';

export default function Features({ items = [] }) {
  return (
    <ul className="features-list">
      {items.map(({ icon: Icon, text }) => (
        <li className="features-item" key={text}>
          <span className="features-icon"><Icon /></span>
          {text}
        </li>
      ))}
    </ul>
  );
}
