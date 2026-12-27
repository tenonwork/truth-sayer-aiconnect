// Runs optional follow-up chat; private evidence and history are never persisted by this page.
import { AiConnect, finalAnswer, isToolError, runConversation } from '@tensorpass/aiconnect';
import type { ChatMessage } from '@tensorpass/aiconnect';
import { evidenceTools, parseFinding, SYSTEM } from './evidence.ts';
import type { Finding } from './evidence.ts';
import sample from './sample.json';
import './style.css';

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const status = el('status');
const bundle = el<HTMLTextAreaElement>('bundle');
const consent = el<HTMLInputElement>('consent');
const question = el<HTMLTextAreaElement>('question');
let selected: Finding | null = null;
let finding: Finding | null = null;
let history: ChatMessage[] = [{ role: 'system', content: SYSTEM }];
let controller: AbortController | null = null;
let generation = 0;
const siteKey = import.meta.env.VITE_TENSORPASS_SITE_KEY || '';
const client = new AiConnect({ siteKey, freeAnswers: false });
const fail = (error: unknown) => {
  status.textContent = error instanceof Error ? error.message : 'Connection failed. Retry when online.';
};
function render() {
  const state = client.state;
  const descriptions: Record<string, string> = {
    checking: 'Looking for your AI wallet…',
    noWallet: 'No wallet connected. Use TensorPass on Android, install a supported wallet, or sign in below.',
    disconnected: 'Your wallet is available. Connect and approve this site.',
    connecting: 'Approve this site in the wallet. You can cancel there.',
    signingIn: 'Complete account sign-in in the opened window.',
  };
  status.textContent = state.status === 'connected'
    ? 'Connected to ' + state.providerName + ' · ' + state.model
    : state.status === 'error' ? state.message : descriptions[state.status] || state.status;
  if (!siteKey) status.textContent += ' Site key is not configured; account setup is pending.';
  el<HTMLButtonElement>('send').disabled = !finding || state.status !== 'connected' || !!controller;
  el('wallet').hidden = client.walletRoute.kind !== 'androidApp';
}
render(); client.subscribe(render);
client.onLocalAccessChange(() => {
  render();
  if (client.localAccess === 'denied') status.textContent =
    'Chrome blocked access to TensorPass. Allow local network access in this site’s Chrome settings, then retry.';
});
el('connect').onclick = () => { void client.connect().catch(fail); };
el('wallet').onclick = () => { void client.handOverToApp().catch(fail); };
el<HTMLAnchorElement>('install').href = client.installUrl;
for (const account of client.webAccounts) {
  const button = document.createElement('button');
  button.className = 'secondary';
  button.textContent = account === 'tensorpass' ? 'Sign in with TensorPass' : 'Sign in with OpenRouter';
  button.onclick = () => { void client.signIn(account).catch(fail); };
  el('accounts').append(button);
}
function clear() {
  generation++; controller?.abort(); controller = null; selected = null; finding = null;
  history = [{ role: 'system', content: SYSTEM }];
  bundle.value = ''; question.value = ''; consent.checked = false;
  el('original').textContent = ''; el('selection').textContent = 'No evidence loaded. Start with the public sample or import a supported bundle.';
  el<HTMLDetailsElement>('review').open = false;
  el('conversation').replaceChildren(); el('tools').replaceChildren();
  el<HTMLButtonElement>('stop').disabled = true; render();
}
el('clear').onclick = clear;
el('clipboard').onclick = () => {
  void navigator.clipboard.writeText('').then(() => {
    status.textContent = 'Clipboard cleared. Imported evidence stays in this tab until Clear investigation.';
  }).catch(() => { status.textContent = 'Browser could not clear clipboard. Clear it from your keyboard or Android settings.'; });
};
window.addEventListener('pagehide', clear);
el('disconnect').onclick = () => {
  clear();
  void Promise.allSettled([client.disconnect(), client.signOut()]).then(render).catch(fail);
};
function selectEvidence(raw: string, label: string) {
  const imported = parseFinding(raw);
  clear();
  selected = imported;
  el('original').textContent = JSON.stringify(selected, null, 2);
  el('selection').textContent = label + ' · ' + selected.finding_id + ' · ' + selected.topic.title +
    ' · ' + selected.claims.length + ' selected claim(s). Review and authorize below. No request sent.';
  el<HTMLDetailsElement>('review').open = true;
}
el('sample').onclick = () => {
  selectEvidence(JSON.stringify(sample), 'Synthetic demonstration sample — not a verified real-world fact-check');
};
el('import').onclick = () => {
  try { selectEvidence(bundle.value, 'Imported Truth Sayer evidence'); }
  catch (error) { fail(error); }
};
el('load').onclick = () => {
  if (controller) return;
  try {
    if (!selected) throw new Error('Load the public sample or import a supported evidence bundle first.');
    if (!consent.checked) throw new Error('Check the authorization box for this selected evidence first.');
    finding = selected;
    el('selection').textContent = 'Authorized · ' + finding.finding_id +
      ' · No request sent. Connect your AI account, then ask a question.';
    render();
  } catch (error) { fail(error); }
};
consent.onchange = () => {
  if (!consent.checked && finding) {
    generation++; controller?.abort(); controller = null; finding = null;
    history = [{ role: 'system', content: SYSTEM }];
    el('conversation').replaceChildren(); el('tools').replaceChildren();
    el<HTMLButtonElement>('stop').disabled = true;
    el('selection').textContent = 'Authorization withdrawn. Review and authorize the selected evidence to continue.';
    render();
  }
};
function message(label: string, value: string) {
  const node = document.createElement('article');
  const heading = document.createElement('strong'); heading.textContent = label;
  const body = document.createElement('div'); body.textContent = value;
  node.append(heading, body); el('conversation').append(node);
  return body;
}
el('stop').onclick = () => controller?.abort();
el<HTMLFormElement>('ask').onsubmit = async event => {
  event.preventDefault();
  if (controller || !finding) return;
  if (!navigator.onLine) { status.textContent = 'Offline. Original findings remain available in Truth Sayer.'; return; }
  const q = question.value.trim();
  if (!q) return;
  const requestGeneration = generation;
  const abort = new AbortController(); controller = abort;
  const timeout = setTimeout(() => abort.abort(), 120000);
  el<HTMLButtonElement>('stop').disabled = false;
  message('YOUR QUESTION', q);
  const answer = message('AI INTERPRETATION · NOT INDEPENDENT CONFIRMATION', '');
  const asked: ChatMessage = { role: 'user', content: q };
  question.value = ''; render();
  try {
    const state = await client.settledState(abort.signal);
    if (state.status !== 'connected') throw new Error('Connect your AI account first.');
    if (history.length > 80 || JSON.stringify(history).length > 512000) {
      history = [{ role: 'system', content: SYSTEM }];
      message('CONVERSATION RESET', 'Earlier turns were cleared at the conversation limit. Evidence is still selected.');
    }
    const toolRows = new Map<string, HTMLLIElement>();
    const added = await runConversation({
      session: state.session, tools: evidenceTools(finding), messages: [...history, asked],
      signal: abort.signal, maxSteps: 8, maxToolCalls: 24,
      onText: delta => { if (generation === requestGeneration) answer.textContent += delta; },
      onToolCall: call => {
        if (generation !== requestGeneration) return;
        const li = document.createElement('li');
        const name = ['list_claims', 'get_claim_evidence', 'get_assessment'].includes(call.name)
          ? call.name : 'Unknown tool';
        li.textContent = name + ' · reading selected evidence';
        toolRows.set(call.id, li);
        el('tools').append(li);
      },
      onToolResult: (call, result) => {
        if (generation !== requestGeneration) return;
        const row = toolRows.get(call.id);
        if (row) {
          const name = ['list_claims', 'get_claim_evidence', 'get_assessment'].includes(call.name)
            ? call.name : 'Unknown tool';
          row.textContent = name + (isToolError(result) ? ' · failed' : ' · completed');
        }
      },
    });
    if (generation !== requestGeneration) return;
    history = [...history, asked, ...added];
    answer.textContent = finalAnswer(added)?.content || 'No final answer returned. Review tool activity and retry.';
  } catch (error) {
    if (generation === requestGeneration) {
      answer.textContent = 'Investigation did not finish. Partial text is not a completed assessment.';
      if (abort.signal.aborted) status.textContent = 'Stopped or timed out. You can retry.';
      else fail(error);
    }
  } finally {
    clearTimeout(timeout);
    if (controller === abort) {
      controller = null; el<HTMLButtonElement>('stop').disabled = true;
      el<HTMLButtonElement>('send').disabled = !finding || client.state.status !== 'connected';
    }
  }
};
window.addEventListener('offline', () => { controller?.abort(); status.textContent = 'Offline. Saved findings remain in Truth Sayer.'; });
