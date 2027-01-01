const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="empty-state">
    {Icon && (
      <div
        className="feature-icon-box"
        style={{ margin: '0 auto 1rem', width: 54, height: 54 }}
      >
        <Icon size={24} />
      </div>
    )}
    <h3>{title}</h3>
    {description && <p>{description}</p>}
    {action}
  </div>
);

export default EmptyState;
