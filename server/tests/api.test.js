const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.JWT_SECRET = 'test_jwt_secret_for_skillbridge_automated_suite_2026';
process.env.NODE_ENV = 'test';

const app = require('../app');
const User = require('../models/User');

let mongod;
let aaravToken;
let aaravId;
let priyaToken;
let priyaId;
let rohanToken;
let rohanId;
let adminToken;

let aaravPythonSkillId;
let aaravExcelLearnId;
let priyaExcelTeachId;
let priyaPythonLearnId;
let exchangeId;
let sessionId;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('SkillBridge Full-Stack REST API Tests', () => {
  it('GET /api/health confirms API and MongoDB are up', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('Registers users, hashes passwords, and rejects duplicates/invalid input', async () => {
    const aaravRes = await request(app).post('/api/auth/register').send({
      name: 'Aarav Sharma',
      email: 'aarav@test.dev',
      password: 'Password@123',
      location: 'Bengaluru',
      experienceLevel: 'Advanced',
    });
    assert.equal(aaravRes.status, 201);
    assert.ok(aaravRes.body.token);
    assert.equal(aaravRes.body.user.password, undefined);
    aaravToken = aaravRes.body.token;
    aaravId = aaravRes.body.user._id;

    // Duplicate email rejected
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Aarav Duplicate',
      email: 'aarav@test.dev',
      password: 'Password@123',
    });
    assert.equal(dupRes.status, 409);

    // Invalid password rejected
    const badRes = await request(app).post('/api/auth/register').send({
      name: 'Short Pass',
      email: 'short@test.dev',
      password: '123',
    });
    assert.equal(badRes.status, 400);

    // Register Priya and Rohan
    const priyaRes = await request(app).post('/api/auth/register').send({
      name: 'Priya Nair',
      email: 'priya@test.dev',
      password: 'Password@123',
      location: 'Kochi',
      experienceLevel: 'Expert',
    });
    assert.equal(priyaRes.status, 201);
    priyaToken = priyaRes.body.token;
    priyaId = priyaRes.body.user._id;

    const rohanRes = await request(app).post('/api/auth/register').send({
      name: 'Rohan Verma',
      email: 'rohan@test.dev',
      password: 'Password@123',
      location: 'Pune',
      experienceLevel: 'Intermediate',
    });
    assert.equal(rohanRes.status, 201);
    rohanToken = rohanRes.body.token;
    rohanId = rohanRes.body.user._id;

    // Create an admin directly in DB (self-registration must never create admin)
    await User.create({
      name: 'Admin User',
      email: 'admin@test.dev',
      password: 'AdminPassword@123',
      role: 'admin',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@test.dev',
      password: 'AdminPassword@123',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.token;
  });

  it('Handles login, wrong password rejection, and protected /api/auth/me', async () => {
    const unauth = await request(app).get('/api/auth/me');
    assert.equal(unauth.status, 401);

    const wrongPass = await request(app).post('/api/auth/login').send({
      email: 'aarav@test.dev',
      password: 'WrongPassword!',
    });
    assert.equal(wrongPass.status, 401);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${aaravToken}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, 'aarav@test.dev');
  });

  it('Updates user profiles and persists availability slots', async () => {
    const updAarav = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({
        bio: 'I love teaching Python and learning spreadsheets.',
        availability: ['Weekday Evenings', 'Weekend Mornings'],
      });
    assert.equal(updAarav.status, 200);
    assert.deepEqual(updAarav.body.user.availability, ['Weekday Evenings', 'Weekend Mornings']);

    const updPriya = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${priyaToken}`)
      .send({
        bio: 'Data analyst teaching Excel.',
        availability: ['Weekday Evenings', 'Weekend Mornings'],
      });
    assert.equal(updPriya.status, 200);
  });

  it('Supports full skill CRUD, duplicate prevention, filtering, and ownership rules', async () => {
    // Aarav teaches Python, wants Excel
    const s1 = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({ name: 'Python', category: 'Programming', type: 'teach', proficiency: 'Advanced' });
    assert.equal(s1.status, 201);
    aaravPythonSkillId = s1.body.skill._id;

    // Duplicate same skill & type blocked
    const dupSkill = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({ name: 'python', category: 'Programming', type: 'teach', proficiency: 'Expert' });
    assert.equal(dupSkill.status, 409);

    const s2 = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({ name: 'Excel', category: 'Data & Analytics', type: 'learn', proficiency: 'Beginner' });
    assert.equal(s2.status, 201);
    aaravExcelLearnId = s2.body.skill._id;

    // Priya teaches Excel, wants Python
    const p1 = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${priyaToken}`)
      .send({ name: 'Excel', category: 'Data & Analytics', type: 'teach', proficiency: 'Expert' });
    assert.equal(p1.status, 201);
    priyaExcelTeachId = p1.body.skill._id;

    const p2 = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${priyaToken}`)
      .send({ name: 'Python', category: 'Programming', type: 'learn', proficiency: 'Beginner' });
    assert.equal(p2.status, 201);
    priyaPythonLearnId = p2.body.skill._id;

    // Rohan only wants Python (partial match with Aarav)
    const r1 = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${rohanToken}`)
      .send({ name: 'Python Programming', category: 'Programming', type: 'learn', proficiency: 'Beginner' });
    assert.equal(r1.status, 201);

    // Search & filter
    const filtered = await request(app)
      .get('/api/skills?category=Programming&type=teach&search=python')
      .set('Authorization', `Bearer ${priyaToken}`);
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.count, 1);
    assert.equal(filtered.body.skills[0].name, 'Python');

    // Ownership protection: Priya cannot edit Aarav's skill
    const unauthEdit = await request(app)
      .put(`/api/skills/${aaravPythonSkillId}`)
      .set('Authorization', `Bearer ${priyaToken}`)
      .send({ proficiency: 'Beginner' });
    assert.equal(unauthEdit.status, 403);

    // Temporary skill creation + update + delete
    const temp = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({ name: 'Temp Skill', category: 'Other', type: 'learn', proficiency: 'Beginner' });
    assert.equal(temp.status, 201);

    const updated = await request(app)
      .put(`/api/skills/${temp.body.skill._id}`)
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({ proficiency: 'Intermediate' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.skill.proficiency, 'Intermediate');

    const deleted = await request(app)
      .delete(`/api/skills/${temp.body.skill._id}`)
      .set('Authorization', `Bearer ${aaravToken}`);
    assert.equal(deleted.status, 200);
  });

  it('Computes exact mutual and partial skill matches deterministically', async () => {
    const res = await request(app)
      .get('/api/matches')
      .set('Authorization', `Bearer ${aaravToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.summary.mutualCount, 1);
    assert.equal(res.body.summary.partialCount, 1);

    // Mutual match must be ranked first
    const top = res.body.matches[0];
    assert.equal(top.user._id, priyaId);
    assert.equal(top.matchType, 'mutual');
    assert.equal(top.compatibilityScore, 100); // exact mutual(40) + coverage(40) + prof(10) + 2 shared slots(10)
    assert.ok(top.explanation.length >= 3);
    assert.equal(res.body.matches[1].user._id, rohanId);
    assert.equal(res.body.matches[1].matchType, 'partial');
  });

  it('Handles full exchange request lifecycle with duplicate & auth safeguards', async () => {
    // Self-request blocked
    const selfReq = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({
        receiverId: aaravId,
        offeredSkillId: aaravPythonSkillId,
        requestedSkillId: aaravExcelLearnId,
      });
    assert.equal(selfReq.status, 400);

    // Aarav sends request to Priya
    const createRes = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({
        receiverId: priyaId,
        offeredSkillId: aaravPythonSkillId,
        requestedSkillId: priyaExcelTeachId,
        message: 'Let us swap Python for Excel!',
      });
    assert.equal(createRes.status, 201);
    exchangeId = createRes.body.request._id;

    // Duplicate request blocked
    const dupReq = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({
        receiverId: priyaId,
        offeredSkillId: aaravPythonSkillId,
        requestedSkillId: priyaExcelTeachId,
      });
    assert.equal(dupReq.status, 409);

    // Sender cannot accept their own sent request
    const badAccept = await request(app)
      .patch(`/api/requests/${exchangeId}/accept`)
      .set('Authorization', `Bearer ${aaravToken}`);
    assert.equal(badAccept.status, 403);

    // Third party cannot reject
    const thirdParty = await request(app)
      .patch(`/api/requests/${exchangeId}/reject`)
      .set('Authorization', `Bearer ${rohanToken}`);
    assert.equal(thirdParty.status, 403);

    // Priya accepts
    const acceptRes = await request(app)
      .patch(`/api/requests/${exchangeId}/accept`)
      .set('Authorization', `Bearer ${priyaToken}`);
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.request.status, 'accepted');

    // Also test cancel flow with another skill/user? Cancel check on accepted must fail (400)
    const cancelAccepted = await request(app)
      .patch(`/api/requests/${exchangeId}/cancel`)
      .set('Authorization', `Bearer ${aaravToken}`);
    assert.equal(cancelAccepted.status, 400);
  });

  it('Schedules learning sessions for accepted exchanges', async () => {
    const sessRes = await request(app)
      .post('/api/sessions')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({
        exchangeRequestId: exchangeId,
        title: 'Python & Excel Session #1',
        scheduledDate: new Date(Date.now() + 86400000).toISOString(),
        durationMinutes: 60,
        meetingLink: 'https://meet.google.com/test-session',
      });
    assert.equal(sessRes.status, 201);
    sessionId = sessRes.body.session._id;

    const listRes = await request(app)
      .get('/api/sessions')
      .set('Authorization', `Bearer ${priyaToken}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.count, 1);

    const completeSess = await request(app)
      .patch(`/api/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${priyaToken}`)
      .send({ status: 'completed' });
    assert.equal(completeSess.status, 200);
    assert.equal(completeSess.body.session.status, 'completed');
  });

  it('Marks exchange complete, accepts 1-5 review, blocks duplicate review, updates averageRating', async () => {
    // Reviewing before completion must fail
    const earlyRev = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({ exchangeRequestId: exchangeId, rating: 5, comment: 'Too early review!' });
    assert.equal(earlyRev.status, 400);

    // Mark exchange completed
    const compRes = await request(app)
      .patch(`/api/requests/${exchangeId}/complete`)
      .set('Authorization', `Bearer ${aaravToken}`);
    assert.equal(compRes.status, 200);
    assert.equal(compRes.body.request.isCompleted, true);

    // Submit valid review
    const revRes = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({
        exchangeRequestId: exchangeId,
        rating: 5,
        comment: 'Priya is an awesome Excel mentor!',
      });
    assert.equal(revRes.status, 201);
    assert.equal(revRes.body.revieweeStats.averageRating, 5);

    // Duplicate review blocked
    const dupRev = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${aaravToken}`)
      .send({
        exchangeRequestId: exchangeId,
        rating: 4,
        comment: 'Trying to submit twice.',
      });
    assert.equal(dupRev.status, 409);

    const priyaReviews = await request(app)
      .get(`/api/reviews/${priyaId}`)
      .set('Authorization', `Bearer ${aaravToken}`);
    assert.equal(priyaReviews.status, 200);
    assert.equal(priyaReviews.body.user.averageRating, 5);
    assert.equal(priyaReviews.body.reviews.length, 1);
  });

  it('Returns live MongoDB metrics in GET /api/dashboard', async () => {
    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${aaravToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.stats.teachingSkills, 1);
    assert.equal(res.body.stats.learningSkills, 1);
    assert.equal(res.body.stats.availableMatches, 2);
    assert.equal(res.body.stats.mutualMatches, 1);
    assert.equal(res.body.stats.acceptedExchanges, 1);
    assert.ok(res.body.recentActivities.length > 0);
  });

  it('Enforces admin role-based access and user account deactivation', async () => {
    // Non-admin blocked
    const forbidden = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${aaravToken}`);
    assert.equal(forbidden.status, 403);

    // Admin allowed
    const adminDash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminDash.status, 200);
    assert.equal(adminDash.body.stats.totalUsers, 4);

    // Deactivate Rohan
    const deactivate = await request(app)
      .patch(`/api/admin/users/${rohanId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    assert.equal(deactivate.status, 200);
    assert.equal(deactivate.body.user.isActive, false);

    // Deactivated user blocked from login and protected endpoints
    const blockedLogin = await request(app).post('/api/auth/login').send({
      email: 'rohan@test.dev',
      password: 'Password@123',
    });
    assert.equal(blockedLogin.status, 403);

    const blockedMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${rohanToken}`);
    assert.equal(blockedMe.status, 403);
  });
});
