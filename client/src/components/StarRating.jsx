import { Star } from 'lucide-react';

const StarRating = ({ value = 0, size = 16, interactive = false, onChange }) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="star-row" aria-label={`Rating: ${value} out of 5`}>
      {stars.map((num) => {
        const filled = num <= Math.round(value);
        if (interactive) {
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange?.(num)}
              style={{
                background: 'none',
                border: 'none',
                padding: 2,
                display: 'flex',
                color: num <= value ? '#f59e0b' : '#cbd5e1',
              }}
              aria-label={`Rate ${num} star${num > 1 ? 's' : ''}`}
            >
              <Star size={size} fill={num <= value ? '#f59e0b' : 'none'} />
            </button>
          );
        }
        return (
          <Star
            key={num}
            size={size}
            color={filled ? '#f59e0b' : '#cbd5e1'}
            fill={filled ? '#f59e0b' : 'none'}
          />
        );
      })}
    </div>
  );
};

export default StarRating;
