# Independent helper review and lead disposition

Independent DeepRelay Codex CLI sessions were used, not nested automatic delegation. Approved source disclosure excluded credentials and private saved findings.

- deeprelay/deepseek-v4.1-flash-1214: contract/privacy review. Could not access official docs through its browser bridge, so its conditional compatibility report is not documentation verification. Lead checked current official docs and installed SDK 0.1.27 declarations, compiled TypeScript and executed the official conversation loop in a simulated-session test.
- deeprelay/glm-5.4: independent source review of the initial Android adapter, evidence ToolSource and chat controller. No tools, edits or recursive delegation.

Initial worker attempts hit an inherited duplicate tool-name error for js. Two MCP servers were disabled only by command-line overrides in worker sessions; persistent Codex configuration, default provider and credentials were not changed. Later sessions completed. No higher-cost model substitution or paid search was used. Base preflight reported both exact IDs included; receipt/usage records remain private.

Accepted improvements:
- Project Android assessment/citation fields explicitly instead of subtracting from row.json().
- Expose explicit unassessed targets; differentiate assessment-only tool output from evidence output.
- Provide a browser clear-clipboard action.
- Clear page references on pagehide and protect against late writes after cancellation/reset.
- Keep finite SDK step/tool-call limits and a two-minute abort timeout.

Recommendations assessed without adopting unsafe behavior:
- Exact quote/id mismatches are intentionally excluded, matching the existing findings renderer and integrity filter. Falling back to a stale assessment would misrepresent the selected proposition. The UI says no current exact-match assessment rather than claiming it was never assessed.
- Hypothetical duplicate targets are rejected before export. Existing AssessmentCandidate.targets creates a unique whole-assertion target.
- Typed FactualAssessment.json() always supplies supporting/contradicting arrays; a legacy missing-field JSON row cannot reach this typed exporter through the existing deserializer. No permissive reconstruction was added.
- Browser extension/keyboard/clipboard retention cannot be prevented by JavaScript memory cleanup. Disclosures describe that limit.
- No private repository/history publication is authorized by a passing secret-pattern scan.
