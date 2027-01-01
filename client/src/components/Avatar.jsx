import { getInitials } from '../utils/formatters';

const Avatar = ({ user, size = 'md', className = '' }) => {
  const name = user?.name || 'User';
  const src = user?.avatar;

  return (
    <div className={`avatar avatar-${size} ${className}`} title={name}>
      {src ? <img src={src} alt={name} /> : <span>{getInitials(name)}</span>}
    </div>
  );
};

export default Avatar;
