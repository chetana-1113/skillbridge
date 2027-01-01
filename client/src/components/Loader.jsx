const Loader = ({ message = 'Loading...' }) => (
  <div className="loading-wrap" role="status">
    <div className="spinner" />
    <span className="text-sm">{message}</span>
  </div>
);

export default Loader;
