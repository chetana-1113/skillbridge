import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useMeta } from '../hooks/useMeta';
import { skillAPI } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const SkillModal = ({ open, onClose, initialSkill = null, defaultType = 'teach', onSaved }) => {
  const { categories, proficiencyLevels } = useMeta();
  const toast = useToast();

  const [form, setForm] = useState({
    name: '',
    category: 'Programming',
    type: defaultType,
    proficiency: 'Intermediate',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialSkill) {
      setForm({
        name: initialSkill.name || '',
        category: initialSkill.category || categories[0],
        type: initialSkill.type || 'teach',
        proficiency: initialSkill.proficiency || 'Intermediate',
        description: initialSkill.description || '',
      });
    } else {
      setForm({
        name: '',
        category: categories[0] || 'Programming',
        type: defaultType,
        proficiency: defaultType === 'teach' ? 'Intermediate' : 'Beginner',
        description: '',
      });
    }
    setError('');
  }, [open, initialSkill, defaultType, categories]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Skill name must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
      };

      const { data } = initialSkill
        ? await skillAPI.updateSkill(initialSkill._id, payload)
        : await skillAPI.createSkill(payload);

      toast.success(data.message || 'Skill saved successfully.');
      onSaved?.(data.skill);
      onClose();
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="card-header" style={{ marginBottom: '1rem' }}>
          <h3 className="card-title">{initialSkill ? 'Edit Skill' : 'Add a New Skill'}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Skill Name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Python, Excel, Figma UI Design"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Skill Type *</label>
              <select
                className="form-select"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="teach">I Can Teach</option>
                <option value="learn">I Want to Learn</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Proficiency Level *</label>
              <select
                className="form-select"
                value={form.proficiency}
                onChange={(e) => setForm({ ...form, proficiency: e.target.value })}
              >
                {proficiencyLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              className="form-select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Description (optional)</label>
            <textarea
              className="form-textarea"
              placeholder="Share topics you cover or specific goals you want to achieve..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={400}
            />
          </div>

          <div className="flex justify-between gap-3 mt-4">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : initialSkill ? 'Update Skill' : 'Add Skill'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SkillModal;
