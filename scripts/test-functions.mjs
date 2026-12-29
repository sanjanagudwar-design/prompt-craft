import assert from 'node:assert/strict';
import healthHandler from '../netlify/functions/health.mjs';
import understandHandler from '../netlify/functions/understand.mjs';
import craftHandler from '../netlify/functions/craft.mjs';

async function runTests() {
  console.log('Testing Netlify Functions (sample mode fallback)...\n');

  // 1. GET /api/health
  const healthRes = await healthHandler(new Request('http://localhost:8888/api/health'));
  assert.equal(healthRes.status, 200);
  const healthData = await healthRes.json();
  assert.equal(healthData.ok, true);
  assert.ok(['live', 'sample'].includes(healthData.mode));
  console.log('PASS  GET /api/health ->', healthData.mode);

  // 2. POST /api/understand validation
  const badRes = await understandHandler(
    new Request('http://localhost:8888/api/understand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idea: '   ', language: 'mr' }),
    })
  );
  assert.equal(badRes.status, 400);
  console.log('PASS  POST /api/understand rejects empty idea (400)');

  // 3. POST /api/understand (Marathi)
  const mrRes = await understandHandler(
    new Request('http://localhost:8888/api/understand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idea: 'माझ्या दुकानासाठी इंस्टाग्राम पोस्ट लिही',
        language: 'mr',
      }),
    })
  );
  assert.equal(mrRes.status, 200);
  const mrData = await mrRes.json();
  assert.equal(mrData.language, 'mr');
  assert.ok(mrData.understood.length > 0);
  assert.equal(mrData.questions.length, 3);
  console.log('PASS  POST /api/understand (mr) -> 3 questions returned');

  // 4. POST /api/understand (Hindi)
  const hiRes = await understandHandler(
    new Request('http://localhost:8888/api/understand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idea: 'छोटे बिज़नेस के लिए WhatsApp मैसेज लिखो',
        language: 'hi',
      }),
    })
  );
  assert.equal(hiRes.status, 200);
  const hiData = await hiRes.json();
  assert.equal(hiData.language, 'hi');
  assert.equal(hiData.questions.length, 3);
  console.log('PASS  POST /api/understand (hi) -> 3 questions returned');

  // 5. POST /api/craft (English + regenerate)
  const craftRes = await craftHandler(
    new Request('http://localhost:8888/api/craft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idea: 'Write a cold email for my freelance web design service',
        understood: 'You want a persuasive outreach email for small businesses.',
        answers: {
          goal: 'Book a 15-minute discovery call',
          audience: 'Local bakery owners',
          format: 'Short email under 120 words',
        },
        language: 'en',
        regenerate: true,
      }),
    })
  );
  assert.equal(craftRes.status, 200);
  const craftData = await craftRes.json();
  assert.ok(craftData.promptEn.includes('Role:'));
  assert.ok(craftData.improvements.length >= 3);
  console.log('PASS  POST /api/craft (en, regenerate) ->', craftData.improvements.length, 'improvements');

  // 6. POST /api/craft (Marathi dual-language output)
  const craftMrRes = await craftHandler(
    new Request('http://localhost:8888/api/craft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idea: 'माझ्या दुकानासाठी ऑफर पोस्ट',
        understood: mrData.understood,
        answers: { goal: 'जास्त ग्राहक आणणे' },
        language: 'mr',
      }),
    })
  );
  assert.equal(craftMrRes.status, 200);
  const craftMrData = await craftMrRes.json();
  assert.ok(craftMrData.promptEn.length > 0);
  assert.ok(craftMrData.promptLocal.includes('भूमिका:'));
  console.log('PASS  POST /api/craft (mr) -> both English & Marathi prompts returned');

  console.log('\nAll API tests passed!');
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
