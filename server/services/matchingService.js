const { PROFICIENCY_RANK } = require('../utils/constants');

/**
 * Normalize a skill string for reliable case-insensitive comparisons.
 */
const normalize = (value = '') =>
  String(value).trim().toLowerCase().replace(/\s+/g, ' ');

/**
 * Break a skill name into meaningful words (ignoring tiny connectors).
 */
const tokenize = (value = '') =>
  normalize(value)
    .split(/[^a-z0-9+#.]+/)
    .filter((token) => token.length >= 2 && !['to', 'of', 'in', 'for', 'and', 'the', 'with'].includes(token));

/**
 * Compare two skill objects (teacherSkill vs learnerSkill) and determine match quality.
 * Returns: { kind: 'exact' | 'partial' | 'category' | null, weight: number }
 */
const compareSkills = (teacherSkill, learnerSkill) => {
  const tName = normalize(teacherSkill.nameNormalized || teacherSkill.name);
  const lName = normalize(learnerSkill.nameNormalized || learnerSkill.name);

  if (!tName || !lName) return { kind: null, weight: 0 };

  // 1. Exact skill match (e.g. "python" === "python")
  if (tName === lName) {
    return { kind: 'exact', weight: 1.0 };
  }

  // 2. Substring or shared-keyword partial match (e.g. "python programming" vs "python")
  const tTokens = tokenize(tName);
  const lTokens = tokenize(lName);
  const sharedTokens = tTokens.filter((token) => lTokens.includes(token));

  if (tName.includes(lName) || lName.includes(tName) || sharedTokens.length > 0) {
    return { kind: 'partial', weight: 0.7 };
  }

  // 3. Same category fallback match (e.g. "Excel" and "Power BI" both in Data & Analytics)
  if (teacherSkill.category && teacherSkill.category === learnerSkill.category) {
    return { kind: 'category', weight: 0.35 };
  }

  return { kind: null, weight: 0 };
};

/**
 * Find directional matches where providerTeachSkills can satisfy seekerLearnSkills.
 * Each seeker skill keeps its strongest match to avoid double-counting.
 */
const findDirectionalMatches = (providerTeachSkills, seekerLearnSkills) => {
  const matches = [];

  for (const learnSkill of seekerLearnSkills) {
    let bestMatch = null;

    for (const teachSkill of providerTeachSkills) {
      const result = compareSkills(teachSkill, learnSkill);
      if (result.kind && (!bestMatch || result.weight > bestMatch.weight)) {
        bestMatch = {
          teacherSkill: teachSkill,
          learnerSkill: learnSkill,
          kind: result.kind,
          weight: result.weight,
        };
      }
    }

    if (bestMatch) {
      matches.push(bestMatch);
    }
  }

  // Sort strongest matches first (exact -> partial -> category)
  return matches.sort((a, b) => b.weight - a.weight);
};

/**
 * Compute proficiency bonus (0–10 points) based on whether teachers are at least
 * as proficient as the learner's target level.
 */
const computeProficiencyScore = (theyTeachMe, iTeachThem) => {
  const allPairs = [...theyTeachMe, ...iTeachThem];
  if (allPairs.length === 0) return 0;

  let total = 0;
  for (const pair of allPairs) {
    const teacherRank = PROFICIENCY_RANK[pair.teacherSkill.proficiency] || 2;
    const learnerRank = PROFICIENCY_RANK[pair.learnerSkill.proficiency] || 1;
    if (teacherRank >= learnerRank) {
      total += 1.0;
    } else if (teacherRank === learnerRank - 1) {
      total += 0.6;
    } else {
      total += 0.3;
    }
  }

  return Math.round((total / allPairs.length) * 10);
};

/**
 * Compute deterministic compatibility score (0–100) for one candidate peer against
 * the current user. Zero randomness — every point maps directly to database records.
 */
const calculateMatchForCandidate = ({
  currentUser,
  currentTeach,
  currentLearn,
  candidateUser,
  candidateTeach,
  candidateLearn,
}) => {
  const theyCanTeachMe = findDirectionalMatches(candidateTeach, currentLearn);
  const iCanTeachThem = findDirectionalMatches(currentTeach, candidateLearn);

  // Only include category-only matches when no stronger match exists? Keep them
  // visible with lower weight so users can discover related skills too.
  const hasTheyTeachMe = theyCanTeachMe.length > 0;
  const hasITeachThem = iCanTeachThem.length > 0;

  if (!hasTheyTeachMe && !hasITeachThem) {
    return null;
  }

  // Determine exact/partial skill-name matches (excluding pure category fallbacks)
  const strongTheyTeach = theyCanTeachMe.some((m) => m.kind === 'exact' || m.kind === 'partial');
  const strongITeach = iCanTeachThem.some((m) => m.kind === 'exact' || m.kind === 'partial');
  const exactMutual =
    theyCanTeachMe.some((m) => m.kind === 'exact') &&
    iCanTeachThem.some((m) => m.kind === 'exact');

  const isMutual = hasTheyTeachMe && hasITeachThem;
  const matchType = isMutual ? 'mutual' : 'partial';

  // --- Deterministic Score Breakdown (Max 100 pts) ---
  // 1. Mutual bonus (up to 40 pts)
  let mutualPoints = 0;
  if (exactMutual) {
    mutualPoints = 40;
  } else if (isMutual && strongTheyTeach && strongITeach) {
    mutualPoints = 32;
  } else if (isMutual) {
    mutualPoints = 22;
  } else if (strongTheyTeach || strongITeach) {
    mutualPoints = 10;
  } else {
    mutualPoints = 5;
  }

  // 2. Learning goal coverage (up to 40 pts: 20 pts each direction)
  const myGoalCoverage =
    currentLearn.length > 0
      ? Math.min(
          1,
          theyCanTeachMe.reduce((sum, m) => sum + m.weight, 0) / currentLearn.length
        )
      : 0;
  const theirGoalCoverage =
    candidateLearn.length > 0
      ? Math.min(
          1,
          iCanTeachThem.reduce((sum, m) => sum + m.weight, 0) / candidateLearn.length
        )
      : 0;

  const coveragePoints = Math.round(myGoalCoverage * 20 + theirGoalCoverage * 20);

  // 3. Proficiency alignment (up to 10 pts)
  const proficiencyPoints = computeProficiencyScore(theyCanTeachMe, iCanTeachThem);

  // 4. Shared availability overlap (up to 10 pts)
  const myAvailability = new Set(currentUser.availability || []);
  const sharedAvailability = (candidateUser.availability || []).filter((slot) =>
    myAvailability.has(slot)
  );
  let availabilityPoints = 0;
  if (sharedAvailability.length >= 2) {
    availabilityPoints = 10;
  } else if (sharedAvailability.length === 1) {
    availabilityPoints = 6;
  }

  const compatibilityScore = Math.min(
    100,
    Math.max(10, mutualPoints + coveragePoints + proficiencyPoints + availabilityPoints)
  );

  // Build plain-English matching explanation for transparency and UI display
  const explanation = [];
  const firstName = (candidateUser.name || 'This user').split(' ')[0];

  if (exactMutual) {
    explanation.push(
      `Direct mutual skill match! ${firstName} can teach what you want to learn and wants to learn what you teach.`
    );
  } else if (isMutual) {
    explanation.push(
      `Mutual skill overlap between your teaching and learning goals and ${firstName}'s.`
    );
  } else if (hasTheyTeachMe) {
    explanation.push(
      `Partial match: ${firstName} can teach skill(s) you want to learn.`
    );
  } else {
    explanation.push(
      `Partial match: You can teach skill(s) ${firstName} wants to learn.`
    );
  }

  if (theyCanTeachMe.length > 0) {
    const names = theyCanTeachMe.map((m) => m.teacherSkill.name).join(', ');
    explanation.push(`${firstName} can teach you: ${names}.`);
  }

  if (iCanTeachThem.length > 0) {
    const names = iCanTeachThem.map((m) => m.teacherSkill.name).join(', ');
    explanation.push(`You can teach ${firstName}: ${names}.`);
  }

  if (sharedAvailability.length > 0) {
    explanation.push(`Shared availability: ${sharedAvailability.join(', ')}.`);
  }

  const simplify = (match) => ({
    teacherSkillId: match.teacherSkill._id,
    teacherSkillName: match.teacherSkill.name,
    teacherSkillCategory: match.teacherSkill.category,
    teacherProficiency: match.teacherSkill.proficiency,
    learnerSkillId: match.learnerSkill._id,
    learnerSkillName: match.learnerSkill.name,
    learnerProficiency: match.learnerSkill.proficiency,
    matchKind: match.kind,
  });

  const allCategories = [
    ...new Set([
      ...theyCanTeachMe.map((m) => m.teacherSkill.category),
      ...iCanTeachThem.map((m) => m.teacherSkill.category),
    ]),
  ];

  return {
    user: candidateUser,
    matchType,
    compatibilityScore,
    scoreBreakdown: {
      mutualPoints,
      coveragePoints,
      proficiencyPoints,
      availabilityPoints,
    },
    theyCanTeachMe: theyCanTeachMe.map(simplify),
    iCanTeachThem: iCanTeachThem.map(simplify),
    sharedAvailability,
    categories: allCategories,
    explanation,
    summary: explanation[0],
  };
};

/**
 * Compute ranked matches for currentUser across all provided active candidate users and skills.
 */
const computeMatches = ({
  currentUser,
  currentUserSkills,
  candidateUsers,
  candidateSkills,
  filters = {},
}) => {
  const currentTeach = currentUserSkills.filter((s) => s.type === 'teach');
  const currentLearn = currentUserSkills.filter((s) => s.type === 'learn');

  if (currentTeach.length === 0 && currentLearn.length === 0) {
    return [];
  }

  // Group candidate skills by userId for O(N) lookup instead of repeated filtering
  const skillsByUser = new Map();
  for (const skill of candidateSkills) {
    const uid = skill.user.toString();
    if (!skillsByUser.has(uid)) {
      skillsByUser.set(uid, { teach: [], learn: [] });
    }
    skillsByUser.get(uid)[skill.type].push(skill);
  }

  let results = [];
  for (const candidateUser of candidateUsers) {
    const uid = candidateUser._id.toString();
    if (uid === currentUser._id.toString()) continue;

    const bucket = skillsByUser.get(uid);
    if (!bucket) continue;

    const match = calculateMatchForCandidate({
      currentUser,
      currentTeach,
      currentLearn,
      candidateUser,
      candidateTeach: bucket.teach,
      candidateLearn: bucket.learn,
    });

    if (match) {
      results.push(match);
    }
  }

  // Apply optional filters
  const { type, category, search, minScore } = filters;

  if (type && ['mutual', 'partial'].includes(type)) {
    results = results.filter((m) => m.matchType === type);
  }

  if (category && category !== 'All') {
    results = results.filter((m) => m.categories.includes(category));
  }

  if (minScore !== undefined && minScore !== '' && !Number.isNaN(Number(minScore))) {
    results = results.filter((m) => m.compatibilityScore >= Number(minScore));
  }

  if (search && search.trim()) {
    const q = normalize(search);
    results = results.filter((m) => {
      const userText = normalize(
        `${m.user.name} ${m.user.location || ''} ${m.user.bio || ''}`
      );
      const skillText = normalize(
        [
          ...m.theyCanTeachMe.map((s) => `${s.teacherSkillName} ${s.learnerSkillName}`),
          ...m.iCanTeachThem.map((s) => `${s.teacherSkillName} ${s.learnerSkillName}`),
        ].join(' ')
      );
      return userText.includes(q) || skillText.includes(q);
    });
  }

  // Rank mutual matches first, then highest compatibility score, then rating
  results.sort((a, b) => {
    if (a.matchType !== b.matchType) {
      return a.matchType === 'mutual' ? -1 : 1;
    }
    if (b.compatibilityScore !== a.compatibilityScore) {
      return b.compatibilityScore - a.compatibilityScore;
    }
    return (b.user.averageRating || 0) - (a.user.averageRating || 0);
  });

  return results;
};

module.exports = {
  compareSkills,
  findDirectionalMatches,
  calculateMatchForCandidate,
  computeMatches,
};
