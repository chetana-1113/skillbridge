const express = require('express');
const { body } = require('express-validator');
const {
  getSkillMeta,
  createSkill,
  getSkills,
  updateSkill,
  deleteSkill,
} = require('../controllers/skillController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { SKILL_CATEGORIES, PROFICIENCY_LEVELS } = require('../utils/constants');

const router = express.Router();

// Public metadata endpoint so UI dropdowns stay in sync with backend constants
router.get('/meta', getSkillMeta);

router.use(protect);

router.post(
  '/',
  [
    body('name')
      .trim()
      .isLength({ min: 2, max: 60 })
      .withMessage('Skill name must be between 2 and 60 characters.'),
    body('category').isIn(SKILL_CATEGORIES).withMessage('Please select a valid skill category.'),
    body('type').isIn(['teach', 'learn']).withMessage('Skill type must be either "teach" or "learn".'),
    body('proficiency')
      .optional()
      .isIn(PROFICIENCY_LEVELS)
      .withMessage('Please select a valid proficiency level.'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 400 })
      .withMessage('Description cannot exceed 400 characters.'),
  ],
  validate,
  createSkill
);

router.get('/', getSkills);

router.put(
  '/:id',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 60 })
      .withMessage('Skill name must be between 2 and 60 characters.'),
    body('category')
      .optional()
      .isIn(SKILL_CATEGORIES)
      .withMessage('Please select a valid skill category.'),
    body('type')
      .optional()
      .isIn(['teach', 'learn'])
      .withMessage('Skill type must be either "teach" or "learn".'),
    body('proficiency')
      .optional()
      .isIn(PROFICIENCY_LEVELS)
      .withMessage('Please select a valid proficiency level.'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 400 })
      .withMessage('Description cannot exceed 400 characters.'),
  ],
  validate,
  updateSkill
);

router.delete('/:id', deleteSkill);

module.exports = router;
