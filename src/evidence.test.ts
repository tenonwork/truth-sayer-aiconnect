// Contract and actual SDK-loop tests; the simulated session is not a live-account acceptance test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runConversation, finalAnswer } from '@tensorpass/aiconnect';
import { parseFinding, evidenceTools, SYSTEM } from './evidence.ts';
const raw = readFileSync(new URL('./sample.json', import.meta.url), 'utf8');
const fixture = () => JSON.parse(raw);
test('compound claims retain separate propositions and absent verdicts', async () => {
  const data = parseFinding(raw);
  const tools = evidenceTools(data);
  const result = JSON.parse(await tools.callTool('get_assessment', { claim_id: 'C1' }) as string);
  assert.equal(result.claim.targets.length, 3);
  assert.deepEqual(result.claim.assessments.map((a: any) => a.proposition_id), ['P1']);
  assert.equal(result.claim.assessments[0].outcome, 'insufficient_evidence');
  assert.match(SYSTEM, /whole-assertion verdict never transfers/);
});
test('reject mismatched, stale, duplicate or collective assessment transfer', () => {
  for (const mutate of [
    (f: any) => f.claims[0].assessments[0].proposition_id = 'P2',
    (f: any) => f.claims[0].assessments[0].assessed_quote = 'changed',
    (f: any) => f.claims[0].assessments[0].original_quote = 'stale',
    (f: any) => f.claims[0].assessments.push(f.claims[0].assessments[0]),
    (f: any) => f.claims.push(f.claims[0]),
  ]) {
    const data = fixture(); mutate(data); assert.throws(() => parseFinding(JSON.stringify(data)));
  }
});
test('reject malformed, oversized and unexpected transcript payloads', () => {
  for (const data of ['bad json', '{}', JSON.stringify({ ...fixture(), transcript: 'private' }), 'x'.repeat(262145)]) {
    assert.throws(() => parseFinding(data));
  }
});
test('tools reject writes, unselected IDs and unexpected arguments', async () => {
  const tools = evidenceTools(parseFinding(raw));
  for (const [name, args] of [['save_verdict', {}], ['get_claim_evidence', { claim_id: 'private' }],
    ['list_claims', { transcript: true }], ['get_assessment', { claim_id: 'C1', url: 'https://example.com' }]] as const) {
    await assert.rejects(() => tools.callTool(name, args));
  }
  assert.ok((await tools.listTools()).every(t => t.annotations?.readOnlyHint));
});
test('citations preserve direction, attribution and uncertainty; unsafe URLs fail', async () => {
  const data = fixture();
  const row = data.claims[0].assessments[0];
  row.supporting.push({ url: 'https://science.nasa.gov/uranus/facts/', excerpt: 'Synthetic test excerpt.',
    provider: 'synthetic', document_id: 'D1', publisher: 'NASA', title: 'Test citation', secret: 'drop' });
  row.contradicting = [{ ...row.supporting[0], document_id: 'D2' }];
  const parsed = parseFinding(JSON.stringify(data));
  assert.equal(parsed.claims[0].assessments[0].supporting[0].publisher, 'NASA');
  assert.ok(!JSON.stringify(parsed).includes('secret'));
  assert.equal(parsed.claims[0].assessments[0].contradicting[0].document_id, 'D2');
  row.supporting[0].url = 'javascript:alert(1)';
  assert.throws(() => parseFinding(JSON.stringify(data)));
});
test('official SDK runs read-only tools and returns final answer using simulated session', async () => {
  let calls = 0;
  const session = {
    async chat(request: any) {
      calls++;
      const message = calls === 1
        ? { role: 'assistant' as const, content: '', toolCalls: [{ id: 'one', name: 'get_claim_evidence', arguments: { claim_id: 'C1' } }] }
        : { role: 'assistant' as const, content: 'P1 lacks sufficient evidence; P2 is unassessed. This is interpretation.' };
      if (calls === 2) {
        assert.ok(request.messages.some((m: any) => m.role === 'tool' && m.content.includes('insufficient_evidence')));
      }
      return { message, finishReason: calls === 1 ? 'tool_calls' : 'stop' };
    },
  };
  const completed: string[] = [];
  const added = await runConversation({ session: session as any, tools: evidenceTools(parseFinding(raw)),
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: 'Separate the propositions.' }],
    onToolResult: (call, result) => {
      assert.equal(call.id, 'one');
      assert.equal(JSON.parse(result).claim.id, 'C1');
      completed.push(call.name);
    },
  });
  assert.equal(calls, 2);
  assert.deepEqual(completed, ['get_claim_evidence']);
  assert.match(finalAnswer(added)?.content || '', /P2 is unassessed/);
});
