import { useEffect, useState } from 'react';
import { skillAPI } from '../services/endpoints';

const DEFAULT_META = {
  categories: [
    'Programming',
    'Web Development',
    'Data & Analytics',
    'AI & Machine Learning',
    'Design & UI/UX',
    'Business & Finance',
    'Marketing',
    'Languages',
    'Music & Arts',
    'Productivity',
    'Cloud & DevOps',
    'Communication',
    'Other',
  ],
  proficiencyLevels: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
  availabilitySlots: [
    'Weekday Mornings',
    'Weekday Afternoons',
    'Weekday Evenings',
    'Weekend Mornings',
    'Weekend Afternoons',
    'Weekend Evenings',
  ],
};

let cachedMeta = null;

export const useMeta = () => {
  const [meta, setMeta] = useState(cachedMeta || DEFAULT_META);

  useEffect(() => {
    if (cachedMeta) return;
    let active = true;
    skillAPI
      .getMeta()
      .then(({ data }) => {
        if (active && data?.categories) {
          cachedMeta = {
            categories: data.categories,
            proficiencyLevels: data.proficiencyLevels,
            availabilitySlots: data.availabilitySlots,
          };
          setMeta(cachedMeta);
        }
      })
      .catch(() => {
        // Keep safe defaults if API is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  return meta;
};
