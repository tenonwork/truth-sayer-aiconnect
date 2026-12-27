// Browser-test-only SDK substitute, served solely by the test route.
export class AiConnect {
  state = (window as any).__connected
    ? { status: 'connected', providerName: 'Simulated account', model: 'test', session: {} }
    : { status: 'noWallet' };
  walletRoute = { kind: 'none' };
  installUrl = 'https://tensorpass.app/wallet';
  webAccounts = [];
  localAccess = 'unknown';
  subscribe() {}
  onLocalAccessChange() {}
  async connect() {}
  async disconnect() { this.state = { status: 'noWallet' }; }
  async signOut() {}
  async settledState() { return this.state; }
}
export const finalAnswer = (messages: any[]) => messages.at(-1);
export const isToolError = () => false;
export async function runConversation(options: any) {
  (window as any).__calls = ((window as any).__calls || 0) + 1;
  if (options.messages.at(-1).content === 'wait') {
    await new Promise((_, reject) => options.signal.addEventListener('abort',
      () => reject(new Error('Aborted')), { once: true }));
  }
  for (const name of ['list_claims', 'get_claim_evidence', 'get_assessment']) {
    const call = { id: name, name };
    options.onToolCall(call);
    const result = await options.tools.callTool(name, name === 'list_claims' ? {} : { claim_id: 'C1' });
    options.onToolResult(call, result);
  }
  return [{ role: 'assistant', content: 'Synthetic interpretation; no independent confirmation.' }];
}
